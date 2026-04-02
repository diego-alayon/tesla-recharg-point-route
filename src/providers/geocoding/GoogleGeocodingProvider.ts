import axios from "axios";
import { GeocodingProvider } from "./GeocodingProvider";
import { Place } from "../../types/domain";
import { ExternalServiceError } from "../../utils/errors";

export class GoogleGeocodingProvider implements GeocodingProvider {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async geocode(query: string): Promise<Place> {
    const url = "https://maps.googleapis.com/maps/api/geocode/json";

    let response;
    try {
      response = await axios.get(url, {
        params: {
          address: query,
          key: this.apiKey,
        },
      });
    } catch (err: any) {
      throw new ExternalServiceError(
        "GoogleGeocoding",
        `HTTP error: ${err.message}`
      );
    }

    const data = response.data;

    if (data.status === "ZERO_RESULTS" || !data.results || data.results.length === 0) {
      throw new ExternalServiceError(
        "GoogleGeocoding",
        `No results found for query: "${query}"`
      );
    }

    if (data.status !== "OK") {
      throw new ExternalServiceError(
        "GoogleGeocoding",
        `API returned status: ${data.status} — ${data.error_message || "unknown error"}`
      );
    }

    const result = data.results[0];
    const location = result.geometry.location;

    return {
      label: result.formatted_address || query,
      lat: location.lat,
      lng: location.lng,
      placeId: result.place_id || null,
    };
  }
}
