export type Coordinates = {
  lat: number;
  lng: number;
};

export type Place = {
  label: string;
  lat: number;
  lng: number;
  placeId?: string | null;
};

export type RouteSummary = {
  distanceKm: number;
  durationMin: number;
  encodedPolyline: string;
  points: Coordinates[];
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  origin: Place;
  destination: Place;
};

export type Charger = {
  id: string;
  name: string;
  network: "tesla" | "other";
  type: "supercharger" | "destination" | "unknown";
  lat: number;
  lng: number;
  address: string | null;
  powerKw: number | null;
  stallCount: number | null;
  openToNonTesla: boolean | null;
  distanceToRouteKm: number;
  distanceFromOriginKm: number;
  nearHighway: boolean | null;
  amenities: string[];
  statusNote: string | null;
  source: "openchargemap" | "tesla_findus" | "merged";
};

export type SearchFilters = {
  teslaOnly: boolean;
  openToNonTeslaOnly: boolean;
  minPowerKw: number;
};

export type SortBy = "distanceToRoute" | "distanceFromOrigin" | "powerKw";

export type RouteSearchRequest = {
  origin: string;
  destination: string;
  corridorKm: number;
  sortBy: SortBy;
  filters: SearchFilters;
};

export type RouteSearchResponse = {
  route: RouteSummary;
  chargers: Charger[];
};
