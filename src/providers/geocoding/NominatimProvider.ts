import axios from "axios";
import { GeocodingProvider } from "./GeocodingProvider";
import { Place } from "../../types/domain";
import { ExternalServiceError } from "../../utils/errors";

export class NominatimProvider implements GeocodingProvider {
  private readonly userAgent: string;

  constructor(userAgent: string = "TeslaChargerFinder/1.0") {
    this.userAgent = userAgent;
  }

  async geocode(query: string): Promise<Place> {
    const url = "https://nominatim.openstreetmap.org/search";

    let response;
    try {
      response = await axios.get(url, {
        params: {
          q: query,
          format: "json",
          limit: 1,
          addressdetails: 1,
        },
        headers: {
          "User-Agent": this.userAgent,
        },
      });
    } catch (err: any) {
      throw new ExternalServiceError(
        "Nominatim",
        `HTTP error: ${err.message}`
      );
    }

    const data = response.data;

    if (!Array.isArray(data) || data.length === 0) {
      throw new ExternalServiceError(
        "Nominatim",
        `No results found for query: "${query}"`
      );
    }

    const result = data[0];

    return {
      label: result.display_name || query,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      placeId: result.osm_id ? String(result.osm_id) : null,
    };
  }
}
