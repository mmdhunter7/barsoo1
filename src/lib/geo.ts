export type LatLng = { lat: number; lng: number };

/** Straight-line distance in meters. */
export function haversine(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function isValidLatLng(lat: unknown, lng: unknown): boolean {
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/** Opens the whole route in Google Maps (works in the phone app too). */
export function googleMapsRouteUrl(points: LatLng[]): string {
  if (points.length < 2) return "";
  const f = (p: LatLng) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
  const origin = f(points[0]!);
  const destination = f(points[points.length - 1]!);
  const way = points.slice(1, -1).map(f).join("|");
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${origin}&destination=${destination}${way ? `&waypoints=${encodeURIComponent(way)}` : ""}`;
}

/** Cities the fleet serves; a vehicle only carries people of its driver's city. */
export const CITIES = {
  kerman: { label: "کرمان", lat: 30.2839, lng: 57.0834 },
  bardsir: { label: "بردسیر", lat: 29.9275, lng: 56.5722 },
} as const;
export type CityId = keyof typeof CITIES;
export const CITY_IDS = Object.keys(CITIES) as CityId[];
export const DEFAULT_MAP_CENTER: LatLng = { lat: CITIES.kerman.lat, lng: CITIES.kerman.lng };

export function isCityId(v: unknown): v is CityId {
  return typeof v === "string" && v in CITIES;
}

/** Nearest city centre to a point. */
export function detectCity(lat: number, lng: number): CityId {
  let best: CityId = "kerman";
  let bestD = Infinity;
  for (const id of CITY_IDS) {
    const d = haversine({ lat, lng }, CITIES[id]);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  }
  return best;
}

/** The admin's manual choice wins; otherwise the city is detected from the location. */
export function resolveCity(manual: string | null | undefined, lat: number | null | undefined, lng: number | null | undefined): CityId | null {
  if (isCityId(manual)) return manual;
  return isValidLatLng(lat, lng) ? detectCity(lat as number, lng as number) : null;
}
