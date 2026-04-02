import { Charger } from "../../types/domain";

export class TeslaFindUsEnrichmentProvider {
  /**
   * Enrich charger data with Tesla Find Us API data.
   *
   * V1: Returns chargers unchanged. This provider is a placeholder for future
   * integration with Tesla's public charger locator.
   *
   * Future implementation could:
   * - Fetch Tesla's own charger list from their Find Us page/API
   * - Match chargers by proximity (haversine < 0.2 km)
   * - Merge fields: stallCount, powerKw, amenities, openToNonTesla
   * - Set source to "merged" for enriched chargers
   * - Add amenities like "restrooms", "restaurants", "wifi"
   * - Confirm nearHighway status from Tesla's data
   */
  async enrich(chargers: Charger[]): Promise<Charger[]> {
    // V1: pass-through — no external call
    return chargers;
  }
}
