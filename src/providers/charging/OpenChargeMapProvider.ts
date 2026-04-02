import axios from "axios";
import { ChargingProvider } from "./ChargingProvider";
import { Charger, Coordinates, RouteSummary, SearchFilters } from "../../types/domain";
import { ExternalServiceError } from "../../utils/errors";
import {
  expandBounds,
  haversineKm,
  minDistancePointToPolylineKm,
  pointInExpandedBounds,
} from "../../utils/geo";
import { looksLikeTesla, mapChargerType } from "../../utils/normalize";

export class OpenChargeMapProvider implements ChargingProvider {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async findChargersNearRoute(
    route: RouteSummary,
    corridorKm: number,
    filters: SearchFilters
  ): Promise<Charger[]> {
    const expandedBounds = expandBounds(route.bounds, corridorKm);

    const pois = await this.fetchPOIs(expandedBounds);

    const origin: Coordinates = { lat: route.origin.lat, lng: route.origin.lng };
    const chargers: Charger[] = [];

    for (const poi of pois) {
      const point = this.extractCoordinates(poi);
      if (!point) continue;

      if (!pointInExpandedBounds(point, expandedBounds)) continue;

      const distanceToRoute = minDistancePointToPolylineKm(point, route.points);
      if (distanceToRoute > corridorKm) continue;

      const charger = this.mapToCharger(poi, point, distanceToRoute, origin, route.points);

      if (filters.teslaOnly && charger.network !== "tesla") continue;
      if (filters.openToNonTeslaOnly && charger.openToNonTesla !== true) continue;
      if (filters.minPowerKw > 0 && (charger.powerKw === null || charger.powerKw < filters.minPowerKw)) continue;

      chargers.push(charger);
    }

    return chargers;
  }

  private async fetchPOIs(
    bounds: { north: number; south: number; east: number; west: number }
  ): Promise<any[]> {
    const url = "https://api.openchargemap.io/v3/poi";

    const boundingbox = `(${bounds.south},${bounds.west}),(${bounds.north},${bounds.east})`;

    let response;
    try {
      response = await axios.get(url, {
        params: {
          key: this.apiKey,
          boundingbox,
          maxresults: 500,
          compact: true,
          verbose: false,
          output: "json",
        },
        headers: {
          "User-Agent": "TeslaChargerFinder/1.0",
        },
      });
    } catch (err: any) {
      throw new ExternalServiceError(
        "OpenChargeMap",
        `HTTP error: ${err.message}`
      );
    }

    if (!Array.isArray(response.data)) {
      return [];
    }

    return response.data;
  }

  private extractCoordinates(poi: any): Coordinates | null {
    const ai = poi.AddressInfo;
    if (!ai || typeof ai.Latitude !== "number" || typeof ai.Longitude !== "number") {
      return null;
    }
    return { lat: ai.Latitude, lng: ai.Longitude };
  }

  private mapToCharger(
    poi: any,
    point: Coordinates,
    distanceToRoute: number,
    origin: Coordinates,
    polyline: Coordinates[]
  ): Charger {
    const ai = poi.AddressInfo || {};
    const operatorInfo = poi.OperatorInfo || {};
    const dataProvider = poi.DataProvider || {};
    const connections: any[] = poi.Connections || [];
    const statusType = poi.StatusType || {};

    const operatorTitle: string | null = operatorInfo.Title || null;
    const dataProviderTitle: string | null = dataProvider.Title || null;
    const addressTitle: string | null = ai.Title || null;
    const poiTitle: string | null = poi.Title || null;

    const isTesla = looksLikeTesla([
      operatorTitle,
      dataProviderTitle,
      addressTitle,
      poiTitle,
    ]);

    const connectionTypes: string[] = connections
      .map((c: any) => c.ConnectionType?.Title || "")
      .filter(Boolean);

    const maxPower = this.extractMaxPower(connections);

    const chargerType = mapChargerType(connectionTypes, maxPower, isTesla);

    const stallCount = this.extractStallCount(connections, poi);

    const openToNonTesla = this.extractOpenToNonTesla(operatorInfo, connections);

    const address = this.buildAddress(ai);

    const statusNote = statusType.Title || null;

    return {
      id: String(poi.ID),
      name: addressTitle || poiTitle || "Unknown Station",
      network: isTesla ? "tesla" : "other",
      type: chargerType,
      lat: point.lat,
      lng: point.lng,
      address,
      powerKw: maxPower,
      stallCount,
      openToNonTesla,
      distanceToRouteKm: parseFloat(distanceToRoute.toFixed(2)),
      distanceFromOriginKm: parseFloat(haversineKm(origin, point).toFixed(2)),
      nearHighway: null,
      amenities: [],
      statusNote,
      source: "openchargemap",
    };
  }

  private extractMaxPower(connections: any[]): number | null {
    let max: number | null = null;
    for (const c of connections) {
      const kw = c.PowerKW;
      if (typeof kw === "number" && kw > 0) {
        if (max === null || kw > max) max = kw;
      }
    }
    return max;
  }

  private extractStallCount(connections: any[], poi: any): number | null {
    const numPoints = poi.NumberOfPoints;
    if (typeof numPoints === "number" && numPoints > 0) return numPoints;

    let total = 0;
    for (const c of connections) {
      const qty = c.Quantity;
      if (typeof qty === "number" && qty > 0) total += qty;
    }
    return total > 0 ? total : null;
  }

  private extractOpenToNonTesla(operatorInfo: any, connections: any[]): boolean | null {
    const usageCost = operatorInfo.UsageCost;
    if (typeof usageCost === "string") {
      const lower = usageCost.toLowerCase();
      if (lower.includes("non-tesla") || lower.includes("non tesla") || lower.includes("all vehicles")) {
        return true;
      }
    }

    for (const c of connections) {
      const ctTitle = c.ConnectionType?.Title || "";
      const lower = ctTitle.toLowerCase();
      if (lower.includes("ccs") || lower.includes("combo") || lower.includes("type 2")) {
        return true;
      }
    }

    return null;
  }

  private buildAddress(addressInfo: any): string | null {
    const parts: string[] = [];
    if (addressInfo.AddressLine1) parts.push(addressInfo.AddressLine1);
    if (addressInfo.Town) parts.push(addressInfo.Town);
    if (addressInfo.StateOrProvince) parts.push(addressInfo.StateOrProvince);
    if (addressInfo.Postcode) parts.push(addressInfo.Postcode);
    if (addressInfo.Country?.Title) parts.push(addressInfo.Country.Title);
    return parts.length > 0 ? parts.join(", ") : null;
  }
}
