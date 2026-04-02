import { Place, RouteSummary } from "../../types/domain";

export interface RoutingProvider {
  computeRoute(origin: Place, destination: Place): Promise<RouteSummary>;
}
