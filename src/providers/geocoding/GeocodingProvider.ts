import { Place } from "../../types/domain";

export interface GeocodingProvider {
  geocode(query: string): Promise<Place>;
}
