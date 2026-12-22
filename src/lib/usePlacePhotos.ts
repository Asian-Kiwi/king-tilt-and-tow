import { useEffect, useState } from "react";

export interface PlacePhotoAttribution {
  displayName: string;
  uri: string;
}

export interface PlacePhotoItem {
  index: number;
  name: string;
  widthPx: number;
  heightPx: number;
  orientation: "landscape" | "portrait";
  authorAttributions: PlacePhotoAttribution[];
  googleMapsUri: string;
}

export interface PlacePhotosResponse {
  placeId: string;
  displayName: string;
  formattedAddress: string;
  googleMapsUri: string;
  rating: number | null;
  userRatingCount: number | null;
  photos: PlacePhotoItem[];
}

const DEFAULT_MAPS_URL = "https://maps.app.goo.gl/a6AZasqbLVLcBF8y8?g_st=ic";
const CLOUD_RUN_API_BASE =
  "https://king-tilt-and-tow-595885017815.asia-southeast1.run.app";

/**
 * Resolves the API base URL.
 * - On Cloud Run or localhost, calls same-origin relative `/api/...`.
 * - On static hosts like GitHub Pages, calls the live Cloud Run backend API.
 */
export function getPlacesApiBase(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === "string" && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.endsWith("github.io")) {
      return CLOUD_RUN_API_BASE;
    }
  }
  return "";
}

export function buildPlacePhotoUrl(
  photoName: string,
  maxWidthPx = 1400
): string {
  const base = getPlacesApiBase();
  const params = new URLSearchParams({
    name: photoName,
    maxWidthPx: String(maxWidthPx),
  });
  return `${base}/api/place-photo?${params.toString()}`;
}

// Module-level deduplication so multiple components or StrictMode remounts only fetch once per page visit
let inflightRequest: Promise<PlacePhotosResponse> | null = null;
let lastResult: PlacePhotosResponse | null = null;
let lastError: string | null = null;

async function fetchLivePlacePhotos(): Promise<PlacePhotosResponse> {
  if (lastResult) return lastResult;
  if (lastError) throw new Error(lastError);
  if (inflightRequest) return inflightRequest;

  const base = getPlacesApiBase();
  inflightRequest = fetch(`${base}/api/place-photos`, {
    method: "GET",
    headers: { Accept: "application/json" },
  })
    .then(async (resp) => {
      const payload = await resp.json().catch(() => null);
      if (!resp.ok) {
        const msg =
          payload?.error ||
          `Unable to load live Google Maps photos (HTTP ${resp.status}).`;
        // Halt without automatic retry on 400 / 403 / 429 per Google Places API safety guidelines
        lastError = msg;
        throw new Error(msg);
      }
      lastResult = payload as PlacePhotosResponse;
      return lastResult;
    })
    .catch((err: unknown) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to load live Google Maps photos.";
      lastError = msg;
      throw new Error(msg);
    })
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export function usePlacePhotos() {
  const [data, setData] = useState<PlacePhotosResponse | null>(lastResult);
  const [loading, setLoading] = useState<boolean>(!lastResult && !lastError);
  const [error, setError] = useState<string | null>(lastError);

  useEffect(() => {
    let active = true;
    if (lastResult) {
      setData(lastResult);
      setLoading(false);
      return;
    }
    if (lastError) {
      setError(lastError);
      setLoading(false);
      return;
    }

    fetchLivePlacePhotos()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load live Google Maps photos."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const photos = data?.photos ?? [];
  const landscapePhotos = photos.filter((p) => p.orientation === "landscape");
  const featuredPool = landscapePhotos.length >= 3 ? landscapePhotos : photos;

  return {
    data,
    photos,
    heroPhoto: featuredPool[0] ?? null,
    servicePhotos: [
      featuredPool[1] ?? featuredPool[0] ?? null,
      featuredPool[2] ?? featuredPool[0] ?? null,
      featuredPool[3] ?? featuredPool[1] ?? featuredPool[0] ?? null,
    ] as [PlacePhotoItem | null, PlacePhotoItem | null, PlacePhotoItem | null],
    googleMapsUri: data?.googleMapsUri || DEFAULT_MAPS_URL,
    loading,
    error,
  };
}
