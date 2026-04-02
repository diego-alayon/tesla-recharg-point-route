import { Charger, RouteSummary, SearchFilters } from "../../types/domain";

export interface ChargingProvider {
  findChargersNearRoute(
    route: RouteSummary,
    corridorKm: number,
    filters: SearchFilters
  ): Promise<Charger[]>;
}
