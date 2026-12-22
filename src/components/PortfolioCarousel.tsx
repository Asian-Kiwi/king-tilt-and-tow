import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  X,
} from "lucide-react";
import { buildPlacePhotoUrl, type PlacePhotoItem } from "../lib/usePlacePhotos";

interface PortfolioCarouselProps {
  photos: PlacePhotoItem[];
  loading: boolean;
  error: string | null;
  googleMapsUri: string;
}

export function PortfolioCarousel({
  photos,
  loading,
  error,
  googleMapsUri,
}: PortfolioCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lastSettledIndexRef = useRef<number>(0);
  const pendingTargetRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const count = photos.length;

  // Reset index cleanly if photo count changes dynamically
  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
      lastSettledIndexRef.current = 0;
    }
  }, [count, activeIndex]);

  const getNearestSlideIndex = useCallback((): number => {
    const track = trackRef.current;
    if (!track || count === 0) return 0;
    const slides = Array.from(track.children) as HTMLElement[];
    if (slides.length === 0) return 0;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;

    slides.forEach((slide, idx) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    return bestIdx;
  }, [count]);

  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const wrappedIdx = ((targetIdx % count) + count) % count;
      const slide = track.children[wrappedIdx] as HTMLElement | undefined;
      if (!slide) return;

      pendingTargetRef.current = wrappedIdx;
      setActiveIndex(wrappedIdx);

      const targetLeft =
        slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: "auto" });
    },
    [count]
  );

  const handlePrev = () => {
    const baseIdx = pendingTargetRef.current ?? getNearestSlideIndex();
    scrollToSlide(baseIdx - 1);
  };

  const handleNext = () => {
    const baseIdx = pendingTargetRef.current ?? getNearestSlideIndex();
    scrollToSlide(baseIdx + 1);
  };

  // Live scroll marker sync (RAF-throttled) + settled-scroll announcements (scrollend + fallback)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count === 0) return;

    const handleSettled = () => {
      const settled = getNearestSlideIndex();
      pendingTargetRef.current = null;
      setActiveIndex(settled);
      if (settled !== lastSettledIndexRef.current) {
        lastSettledIndexRef.current = settled;
        setStatusAnnouncement(`Slide ${settled + 1} of ${count}`);
      }
    };

    const supportsScrollEnd = "onscrollend" in window;

    const handleScroll = () => {
      if (pendingTargetRef.current === null) {
        if (scrollRafRef.current === null) {
          scrollRafRef.current = requestAnimationFrame(() => {
            scrollRafRef.current = null;
            const nearest = getNearestSlideIndex();
            setActiveIndex((prev) => (prev === nearest ? prev : nearest));
          });
        }
      }

      if (!supportsScrollEnd) {
        if (settleTimerRef.current !== null) {
          window.clearTimeout(settleTimerRef.current);
        }
        settleTimerRef.current = window.setTimeout(handleSettled, 140);
      }
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettled);
    }

    return () => {
      track.removeEventListener("scroll", handleScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", handleSettled);
      }
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, [count, getNearestSlideIndex]);

  // Lightbox native <dialog> management
  const openLightbox = (idx: number) => {
    setLightboxIndex(idx);
    const dialog = lightboxRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeLightbox = () => {
    const dialog = lightboxRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
    setLightboxIndex(null);
  };

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    const onClose = () => setLightboxIndex(null);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const currentLightboxPhoto =
    lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  return (
    <section
      id="portfolio"
      aria-roledescription="carousel"
      aria-label="King Tilt and Tow work highlights and portfolio"
      className="py-16 sm:py-22 bg-nord-0 text-nord-6 border-y border-nord-1"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-8 font-bold flex items-center gap-2">
              <Camera size={14} aria-hidden="true" />
              <span>Work Highlights &amp; Portfolio · Live from Google Maps</span>
            </p>
            <h2 className="display-section font-extrabold text-nord-6 mt-2">
              Recent Moves on Unit M144.
            </h2>
            <p className="text-sm sm:text-base text-nord-4/85 mt-2.5 leading-relaxed">
              Real tilt-tray jobs across Brisbane and South East Queensland, synced automatically
              from our Google Maps business profile whenever new photos are added.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {count > 0 && (
              <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg bg-nord-1 border border-nord-2 text-nord-8 tabular-nums">
                {activeIndex + 1} / {count} Photos
              </span>
            )}
            <a
              href={googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              id="portfolio-google-maps-link"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-nord-1 hover:bg-nord-2 border border-nord-2 text-xs font-bold text-nord-6 transition-colors"
            >
              <span>View on Google Maps</span>
              <ExternalLink size={13} className="text-nord-8" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Visible Error Banner if Live Maps API Unavailable */}
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-nord-1 border border-nord-terracotta/50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-start gap-2.5 text-nord-6">
              <AlertCircle
                size={18}
                className="text-nord-terracotta shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">Live Google Maps portfolio could not load right now.</p>
                <p className="text-xs text-nord-4/80 mt-0.5">{error}</p>
              </div>
            </div>
            <a
              href={googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-nord-8 hover:underline shrink-0"
            >
              <span>Open Google Maps Gallery</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && count === 0 && !error && (
          <div
            className="rounded-2xl border border-nord-2 bg-nord-1 aspect-[16/9] max-h-[540px] w-full animate-pulse"
            aria-busy="true"
            aria-label="Loading work highlights from Google Maps"
          />
        )}

        {/* Carousel Stage */}
        {count > 0 && (
          <div className="space-y-4">
            <div className="relative">
              {/* Previous & Next Controls (before track in DOM order per accessibility guidelines) */}
              {count > 1 && (
                <div className="pointer-events-none absolute inset-y-0 left-2 right-2 sm:left-4 sm:right-4 z-20 flex items-center justify-between">
                  <button
                    type="button"
                    id="portfolio-prev-btn"
                    onClick={handlePrev}
                    aria-label="Previous portfolio photo"
                    className="pointer-events-auto w-11 h-11 rounded-full bg-nord-0/85 hover:bg-nord-0 border border-nord-4/35 text-nord-6 flex items-center justify-center shadow-lg transition-colors cursor-pointer touch-manipulation"
                  >
                    <ChevronLeft size={22} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    id="portfolio-next-btn"
                    onClick={handleNext}
                    aria-label="Next portfolio photo"
                    className="pointer-events-auto w-11 h-11 rounded-full bg-nord-0/85 hover:bg-nord-0 border border-nord-4/35 text-nord-6 flex items-center justify-center shadow-lg transition-colors cursor-pointer touch-manipulation"
                  >
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Native Scroll-Snap Track */}
              <div
                ref={trackRef}
                tabIndex={0}
                role="group"
                aria-label="Work highlight photos"
                className="ktt-carousel-track rounded-2xl border border-nord-2 bg-nord-1 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
              >
                {photos.map((photo, idx) => {
                  const src = buildPlacePhotoUrl(photo.name, 1400);
                  const attribution = photo.authorAttributions[0];
                  const isPortrait = photo.orientation === "portrait";
                  // Load active slide and adjacent slides eagerly; lazy-load distant slides to respect Places API concurrency limits
                  const isNearActive =
                    Math.abs(idx - activeIndex) <= 1 ||
                    (activeIndex === 0 && idx === count - 1) ||
                    (activeIndex === count - 1 && idx === 0);

                  return (
                    <div
                      key={photo.name}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${idx + 1} of ${count}`}
                      className="ktt-carousel-slide relative aspect-[16/10] sm:aspect-[16/9] max-h-[560px] bg-nord-0 overflow-hidden select-none"
                    >
                      {isPortrait ? (
                        <>
                          <img
                            src={src}
                            alt=""
                            aria-hidden="true"
                            loading={isNearActive ? "eager" : "lazy"}
                            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35"
                          />
                          <img
                            src={src}
                            alt={`King Tilt and Tow work highlight ${idx + 1} of ${count}`}
                            width={photo.widthPx}
                            height={photo.heightPx}
                            loading={isNearActive ? "eager" : "lazy"}
                            className="relative z-10 w-full h-full object-contain"
                          />
                        </>
                      ) : (
                        <img
                          src={src}
                          alt={`King Tilt and Tow work highlight ${idx + 1} of ${count}`}
                          width={photo.widthPx}
                          height={photo.heightPx}
                          loading={isNearActive ? "eager" : "lazy"}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* Bottom Bar: Required Attribution + Expand Lightbox */}
                      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-nord-0/90 via-nord-0/45 to-transparent px-4 sm:px-6 pb-3.5 pt-10 flex items-end justify-between gap-3">
                        <div className="min-w-0 text-xs text-nord-4">
                          <span className="font-mono font-bold text-nord-8 mr-2">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                          {attribution ? (
                            attribution.uri ? (
                              <a
                                href={attribution.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-nord-6 underline underline-offset-2"
                              >
                                Photo by {attribution.displayName}
                              </a>
                            ) : (
                              <span>Photo by {attribution.displayName}</span>
                            )
                          ) : (
                            <span>King Tilt and Tow · Google Maps</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openLightbox(idx)}
                          aria-label={`View photo ${idx + 1} full screen`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-nord-0/85 hover:bg-nord-1 border border-nord-4/30 text-xs font-bold text-nord-6 transition-colors cursor-pointer shrink-0"
                        >
                          <Maximize2 size={13} className="text-nord-8" aria-hidden="true" />
                          <span className="hidden sm:inline">Full View</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Polite Status Region for Assistive Technology */}
            <p className="sr-only" role="status" aria-live="polite">
              {statusAnnouncement}
            </p>

            {/* Accessible Slide Markers (WCAG 2.5.8 >=24px targets + WCAG 1.4.1 non-color active indicator) */}
            {count > 1 && (
              <nav
                aria-label="Choose a portfolio photo"
                className="flex items-center justify-center flex-wrap gap-1"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={photo.name}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`Go to photo ${idx + 1} of ${count}`}
                      aria-current={isActive ? "true" : undefined}
                      className="min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer rounded-full group"
                    >
                      <span
                        className={`block h-2.5 rounded-full transition-all ${
                          isActive
                            ? "w-7 bg-nord-8 ring-2 ring-nord-8/35"
                            : "w-2.5 bg-nord-3 group-hover:bg-nord-4"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Quick Thumbnail Filmstrip */}
            {count > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 pt-1 ktt-thumb-strip">
                {photos.map((photo, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`thumb-${photo.name}`}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`Select thumbnail ${idx + 1}`}
                      className={`relative shrink-0 w-24 sm:w-28 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        isActive
                          ? "border-nord-8 opacity-100 ring-2 ring-nord-8/30"
                          : "border-nord-2 opacity-60 hover:opacity-95"
                      }`}
                    >
                      <img
                        src={buildPlacePhotoUrl(photo.name, 360)}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Native <dialog> Fullscreen Lightbox */}
      <dialog
        ref={lightboxRef}
        aria-label="Full screen portfolio photo"
        className="ktt-lightbox"
        onClick={(e) => {
          if (e.target === lightboxRef.current) {
            closeLightbox();
          }
        }}
      >
        {currentLightboxPhoto && lightboxIndex !== null && (
          <div className="w-[min(94dvw,1120px)] max-h-[92dvh] bg-nord-0 border border-nord-2 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="px-4 sm:px-5 py-3.5 border-b border-nord-1 flex items-center justify-between gap-3">
              <div className="text-xs font-mono text-nord-4 truncate">
                <span className="text-nord-8 font-bold mr-2">
                  Photo {lightboxIndex + 1} of {count}
                </span>
                {currentLightboxPhoto.authorAttributions[0] && (
                  <span>
                    · {currentLightboxPhoto.authorAttributions[0].displayName}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {currentLightboxPhoto.googleMapsUri && (
                  <a
                    href={currentLightboxPhoto.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-nord-1 hover:bg-nord-2 text-xs font-semibold text-nord-8"
                  >
                    <span>Google Maps</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close full screen photo"
                  autoFocus
                  className="w-9 h-9 rounded-lg bg-nord-1 hover:bg-nord-2 text-nord-6 flex items-center justify-center cursor-pointer"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative bg-black/50 flex items-center justify-center overflow-hidden min-h-[260px] max-h-[76dvh]">
              <img
                src={buildPlacePhotoUrl(currentLightboxPhoto.name, 1800)}
                alt={`King Tilt and Tow work highlight ${lightboxIndex + 1} of ${count}`}
                className="max-w-full max-h-[76dvh] w-auto h-auto object-contain"
              />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(((lightboxIndex - 1) % count + count) % count)
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 w-11 h-11 rounded-full bg-nord-0/85 hover:bg-nord-0 border border-nord-4/30 text-nord-6 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft size={22} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % count)}
                    aria-label="Next photo"
                    className="absolute right-3 w-11 h-11 rounded-full bg-nord-0/85 hover:bg-nord-0 border border-nord-4/30 text-nord-6 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
