import { config } from "../config/env";
import { RoutingProvider } from "../providers/routing/RoutingProvider";
import { GoogleRoutesProvider } from "../providers/routing/GoogleRoutesProvider";
import { Place, RouteSummary } from "../types/domain";
import { TTLCache } from "../utils/cache";

const cache = new TTLCache<RouteSummary>(config.cacheTtlSeconds);

function createProvider(): RoutingProvider {
  return new GoogleRoutesProvider(config.googleMapsApiKey);
}

const provider = createProvider();

export async function computeRoute(
  origin: Place,
  destination: Place
): Promise<RouteSummary> {
  const cacheKey = `route:${origin.lat},${origin.lng}->${destination.lat},${destination.lng}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const route = await provider.computeRoute(origin, destination);
  cache.set(cacheKey, route);
  return route;
}
