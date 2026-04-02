import { config } from "../config/env";
import { GeocodingProvider } from "../providers/geocoding/GeocodingProvider";
import { GoogleGeocodingProvider } from "../providers/geocoding/GoogleGeocodingProvider";
import { NominatimProvider } from "../providers/geocoding/NominatimProvider";
import { Place } from "../types/domain";
import { TTLCache } from "../utils/cache";

const cache = new TTLCache<Place>(config.cacheTtlSeconds);

function createProvider(): GeocodingProvider {
  switch (config.geocodingProvider) {
    case "nominatim":
      return new NominatimProvider();
    case "google":
    default:
      return new GoogleGeocodingProvider(config.googleMapsApiKey);
  }
}

const provider = createProvider();

export async function geocodePlace(query: string): Promise<Place> {
  const cacheKey = `geocode:${query.trim().toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const place = await provider.geocode(query);
  cache.set(cacheKey, place);
  return place;
}
