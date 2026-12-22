export interface MapPoint {
  lat: number;
  lon: number;
  label: string;
}

export interface SearchSuggestion {
  lat: number;
  lon: number;
  label: string;
  sublabel?: string;
}

export interface LegResult {
  distanceKm: number;
  durationMin: number;
  coordinates: [number, number][];
  isFallback: boolean;
}

export const BRISBANE_CENTER: [number, number] = [-27.4698, 153.0251];
const AUSTRALIA_BBOX = "112.9,-43.7,153.7,-10.0"; // minLon,minLat,maxLon,maxLat

export const roundOneDecimal = (n: number) => Math.round(n * 10) / 10;

export function haversineKm(a: MapPoint, b: MapPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDuration(minutes: number): string {
  const total = Math.max(1, Math.round(minutes));
  if (total < 60) return `${total} min`;
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

export async function searchAustralianPlaces(
  query: string,
  signal?: AbortSignal
): Promise<SearchSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  // Primary: Photon by Komoot (biased to Brisbane / bounded to AU)
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&lat=${BRISBANE_CENTER[0]}&lon=${BRISBANE_CENTER[1]}&bbox=${AUSTRALIA_BBOX}&limit=6&lang=en`;
    const res = await fetch(photonUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.features) && data.features.length > 0) {
        return data.features.map((f: any) => {
          const p = f.properties || {};
          const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ");
          const primary =
            p.name || streetLine || p.city || p.locality || "Selected location";
          const secondaryParts = [
            p.name && streetLine && p.name !== streetLine ? streetLine : null,
            p.district || p.locality,
            p.city,
            p.state,
            p.postcode,
          ].filter(
            (part, idx, arr) =>
              part && part !== primary && arr.indexOf(part) === idx
          );
          const sublabel = secondaryParts.join(", ");
          return {
            lat: f.geometry.coordinates[1],
            lon: f.geometry.coordinates[0],
            label: sublabel ? `${primary}, ${sublabel}` : primary,
            sublabel,
          };
        });
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
  }

  // Fallback: OpenStreetMap Nominatim (AU filtered)
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=au&limit=5&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(nomUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        return data.map((item: any) => {
          const parts = String(item.display_name || "")
            .split(",")
            .map((s: string) => s.trim());
          return {
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            label: parts.slice(0, 3).join(", "),
            sublabel: parts.slice(3, 5).join(", "),
          };
        });
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
  }

  return [];
}

export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=17`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const street = [addr.house_number, addr.road].filter(Boolean).join(" ");
      const suburb =
        addr.suburb ||
        addr.town ||
        addr.city ||
        addr.village ||
        addr.municipality;
      const state = addr.state;
      const short = [street || data.name, suburb, state]
        .filter(Boolean)
        .join(", ");
      if (short) return short;
      if (data.display_name) {
        return String(data.display_name)
          .split(",")
          .slice(0, 3)
          .join(",")
          .trim();
      }
    }
  } catch {
    // Fall back to formatted coordinates
  }
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

export async function fetchDrivingLeg(
  from: MapPoint,
  to: MapPoint,
  signal?: AbortSignal
): Promise<LegResult> {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = await res.json();
      if (
        data.code === "Ok" &&
        Array.isArray(data.routes) &&
        data.routes.length > 0
      ) {
        const best = data.routes[0];
        const coords: [number, number][] = (
          best.geometry?.coordinates || []
        ).map(([lon, lat]: [number, number]) => [lat, lon]);
        return {
          distanceKm: roundOneDecimal(best.distance / 1000),
          durationMin: best.duration / 60,
          coordinates: coords,
          isFallback: false,
        };
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
  }

  const straightKm = haversineKm(from, to);
  const estRoadKm = roundOneDecimal(straightKm * 1.25);
  return {
    distanceKm: estRoadKm,
    durationMin: (estRoadKm / 55) * 60,
    coordinates: [
      [from.lat, from.lon],
      [to.lat, to.lon],
    ],
    isFallback: true,
  };
}
