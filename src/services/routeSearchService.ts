import { RouteSearchRequest, RouteSearchResponse, SortBy, Charger } from "../types/domain";
import { geocodePlace } from "./geocodingService";
import { computeRoute } from "./routingService";
import { findChargersNearRoute } from "./chargerSearchService";

export async function executeRouteSearch(
  request: RouteSearchRequest
): Promise<RouteSearchResponse> {
  const [origin, destination] = await Promise.all([
    geocodePlace(request.origin),
    geocodePlace(request.destination),
  ]);

  const route = await computeRoute(origin, destination);

  const chargers = await findChargersNearRoute(
    route,
    request.corridorKm,
    request.filters
  );

  const sorted = sortChargers(chargers, request.sortBy);

  return {
    route,
    chargers: sorted,
  };
}

function sortChargers(chargers: Charger[], sortBy: SortBy): Charger[] {
  const copy = [...chargers];

  switch (sortBy) {
    case "distanceToRoute":
      return copy.sort((a, b) => a.distanceToRouteKm - b.distanceToRouteKm);
    case "distanceFromOrigin":
      return copy.sort((a, b) => a.distanceFromOriginKm - b.distanceFromOriginKm);
    case "powerKw":
      return copy.sort((a, b) => (b.powerKw ?? 0) - (a.powerKw ?? 0));
    default:
      return copy;
  }
}
