import { config } from "../config/env";
import { ChargingProvider } from "../providers/charging/ChargingProvider";
import { OpenChargeMapProvider } from "../providers/charging/OpenChargeMapProvider";
import { TeslaFindUsEnrichmentProvider } from "../providers/charging/TeslaFindUsEnrichmentProvider";
import { Charger, RouteSummary, SearchFilters } from "../types/domain";
import { TTLCache } from "../utils/cache";

const cache = new TTLCache<Charger[]>(config.cacheTtlSeconds);
const chargerCache = new TTLCache<Charger>(config.cacheTtlSeconds);

function createProvider(): ChargingProvider {
  return new OpenChargeMapProvider(config.ocmApiKey);
}

const provider = createProvider();
const enrichment = new TeslaFindUsEnrichmentProvider();

export async function findChargersNearRoute(
  route: RouteSummary,
  corridorKm: number,
  filters: SearchFilters
): Promise<Charger[]> {
  const cacheKey = `chargers:${route.encodedPolyline.slice(0, 50)}:${corridorKm}:${JSON.stringify(filters)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  let chargers = await provider.findChargersNearRoute(route, corridorKm, filters);
  chargers = await enrichment.enrich(chargers);

  for (const charger of chargers) {
    chargerCache.set(`charger:${charger.id}`, charger);
  }

  cache.set(cacheKey, chargers);
  return chargers;
}

export function getChargerById(id: string): Charger | undefined {
  return chargerCache.get(`charger:${id}`);
}
