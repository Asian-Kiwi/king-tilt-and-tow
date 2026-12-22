import { useState } from "react";
import { ExternalLink, ImageOff } from "lucide-react";
import { buildPlacePhotoUrl, type PlacePhotoItem } from "../lib/usePlacePhotos";

interface PlacePhotoFrameProps {
  photo: PlacePhotoItem | null;
  alt: string;
  maxWidthPx?: number;
  aspectClass?: string;
  priority?: boolean;
  loading?: boolean;
  googleMapsUri?: string;
  className?: string;
}

export function PlacePhotoFrame({
  photo,
  alt,
  maxWidthPx = 1400,
  aspectClass = "aspect-[16/9]",
  priority = false,
  loading = false,
  googleMapsUri,
  className = "",
}: PlacePhotoFrameProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (loading && !photo) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-nord-1 overflow-hidden ${className}`}
        aria-busy="true"
      >
        <div className="w-full h-full bg-gradient-to-r from-nord-1 via-nord-2/80 to-nord-1 animate-pulse" />
      </div>
    );
  }

  if (!photo || imgFailed) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-nord-1 text-nord-4 flex flex-col items-center justify-center p-6 text-center gap-2 ${className}`}
      >
        <ImageOff size={26} className="text-nord-8/70" aria-hidden="true" />
        <p className="text-xs font-semibold text-nord-4/85">
          Live Google Maps photo temporarily unavailable
        </p>
        {googleMapsUri && (
          <a
            href={googleMapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-nord-8 hover:underline"
          >
            <span>View photos on Google Maps</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>
    );
  }

  const src = buildPlacePhotoUrl(photo.name, maxWidthPx);
  const attribution = photo.authorAttributions[0];
  const isPortrait = photo.orientation === "portrait";

  return (
    <div
      className={`relative w-full ${aspectClass} bg-nord-0 overflow-hidden ${className}`}
    >
      {isPortrait ? (
        <>
          {/* Soft ambient fill for portrait images in wide frames so the subject is never cropped off */}
          <img
            src={src}
            alt=""
            aria-hidden="true"
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35"
          />
          <img
            src={src}
            alt={alt}
            width={photo.widthPx}
            height={photo.heightPx}
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? "eager" : "lazy"}
            onError={() => setImgFailed(true)}
            className="relative z-10 w-full h-full object-contain"
          />
        </>
      ) : (
        <img
          src={src}
          alt={alt}
          width={photo.widthPx}
          height={photo.heightPx}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      )}

      {/* Required Google Maps Places photo attribution */}
      {attribution && (
        <div className="absolute bottom-2.5 right-2.5 z-20 max-w-[85%]">
          {attribution.uri ? (
            <a
              href={attribution.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-nord-0/80 hover:bg-nord-0/95 backdrop-blur-xs border border-nord-2/70 text-[11px] font-medium text-nord-6 transition-colors truncate"
            >
              <span className="truncate">Photo: {attribution.displayName}</span>
            </a>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-nord-0/80 backdrop-blur-xs border border-nord-2/70 text-[11px] font-medium text-nord-6 truncate">
              Photo: {attribution.displayName}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
