import { Coordinates } from "../types/domain";

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function distancePointToSegmentKm(
  p: Coordinates,
  a: Coordinates,
  b: Coordinates
): number {
  const ab = haversineKm(a, b);
  if (ab === 0) return haversineKm(p, a);

  const ap = haversineKm(a, p);
  const bp = haversineKm(b, p);

  const dAB_lat = b.lat - a.lat;
  const dAB_lng = b.lng - a.lng;
  const dAP_lat = p.lat - a.lat;
  const dAP_lng = p.lng - a.lng;

  const dot = dAP_lat * dAB_lat + dAP_lng * dAB_lng;
  const lenSq = dAB_lat * dAB_lat + dAB_lng * dAB_lng;
  let t = lenSq === 0 ? 0 : dot / lenSq;
  t = Math.max(0, Math.min(1, t));

  const proj: Coordinates = {
    lat: a.lat + t * dAB_lat,
    lng: a.lng + t * dAB_lng,
  };

  return haversineKm(p, proj);
}

export function minDistancePointToPolylineKm(
  point: Coordinates,
  polyline: Coordinates[]
): number {
  if (polyline.length === 0) return Infinity;
  if (polyline.length === 1) return haversineKm(point, polyline[0]);

  let minDist = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const dist = distancePointToSegmentKm(point, polyline[i], polyline[i + 1]);
    if (dist < minDist) minDist = dist;
  }
  return minDist;
}

export function boundsFromPoints(points: Coordinates[]): {
  north: number;
  south: number;
  east: number;
  west: number;
} {
  let north = -Infinity;
  let south = Infinity;
  let east = -Infinity;
  let west = Infinity;

  for (const p of points) {
    if (p.lat > north) north = p.lat;
    if (p.lat < south) south = p.lat;
    if (p.lng > east) east = p.lng;
    if (p.lng < west) west = p.lng;
  }

  return { north, south, east, west };
}

export function expandBounds(
  bounds: { north: number; south: number; east: number; west: number },
  km: number
): { north: number; south: number; east: number; west: number } {
  const latDelta = km / 111.32;
  const midLat = (bounds.north + bounds.south) / 2;
  const lngDelta = km / (111.32 * Math.cos(toRad(midLat)));

  return {
    north: bounds.north + latDelta,
    south: bounds.south - latDelta,
    east: bounds.east + lngDelta,
    west: bounds.west - lngDelta,
  };
}

export function pointInExpandedBounds(
  point: Coordinates,
  bounds: { north: number; south: number; east: number; west: number }
): boolean {
  return (
    point.lat >= bounds.south &&
    point.lat <= bounds.north &&
    point.lng >= bounds.west &&
    point.lng <= bounds.east
  );
}
