import axios from "axios";
import { RoutingProvider } from "./RoutingProvider";
import { Place, RouteSummary } from "../../types/domain";
import { ExternalServiceError } from "../../utils/errors";
import { decodePolyline } from "../../utils/polyline";
import { boundsFromPoints } from "../../utils/geo";

export class GoogleRoutesProvider implements RoutingProvider {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async computeRoute(origin: Place, destination: Place): Promise<RouteSummary> {
    const url = "https://routes.googleapis.com/directions/v2:computeRoutes";

    const body = {
      origin: {
        location: {
          latLng: {
            latitude: origin.lat,
            longitude: origin.lng,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: destination.lat,
            longitude: destination.lng,
          },
        },
      },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      computeAlternativeRoutes: false,
      polylineEncoding: "ENCODED_POLYLINE",
    };

    let response;
    try {
      response = await axios.post(url, body, {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": this.apiKey,
          "X-Goog-FieldMask":
            "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.viewport",
        },
      });
    } catch (err: any) {
      const detail = err.response?.data?.error?.message || err.message;
      throw new ExternalServiceError("GoogleRoutes", `HTTP error: ${detail}`);
    }

    const data = response.data;

    if (!data.routes || data.routes.length === 0) {
      throw new ExternalServiceError(
        "GoogleRoutes",
        "No routes returned by API"
      );
    }

    const route = data.routes[0];
    const distanceMeters: number = route.distanceMeters || 0;
    const durationStr: string = route.duration || "0s";
    const encodedPolyline: string = route.polyline?.encodedPolyline || "";
    const viewport = route.viewport;

    const durationSeconds = parseInt(durationStr.replace("s", ""), 10) || 0;
    const points = decodePolyline(encodedPolyline);

    let bounds: RouteSummary["bounds"];
    if (viewport && viewport.low && viewport.high) {
      bounds = {
        south: viewport.low.latitude,
        west: viewport.low.longitude,
        north: viewport.high.latitude,
        east: viewport.high.longitude,
      };
    } else {
      bounds = boundsFromPoints(points);
    }

    return {
      distanceKm: parseFloat((distanceMeters / 1000).toFixed(2)),
      durationMin: parseFloat((durationSeconds / 60).toFixed(1)),
      encodedPolyline,
      points,
      bounds,
      origin,
      destination,
    };
  }
}
