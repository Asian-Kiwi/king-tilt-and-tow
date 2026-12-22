import {
  ArrowDownRight,
  ArrowRight,
  Calculator,
  Check,
  ExternalLink,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { BUSINESS_INFO, FREE_DEADHEAD_KM, INITIAL_RATES } from "../lib/pricing";
import { usePlacePhotos } from "../lib/usePlacePhotos";
import { CustomerEstimator } from "./CustomerEstimator";
import { PlacePhotoFrame } from "./PlacePhotoFrame";
import { PortfolioCarousel } from "./PortfolioCarousel";
import { SiteHeader } from "./SiteHeader";

interface HomePageProps {
  onNavigate: (route: "home" | "calculator", hash?: string) => void;
}

const RATE_SCHEDULE = [
  {
    item: "Base Hook-up Fee",
    detail: "Standard tilt-tray loading + first 10 km",
    rate: `$${INITIAL_RATES.BASE_HOOKUP.toFixed(2)}`,
  },
  {
    item: "Extra Loaded Distance",
    detail: "Applied beyond the 10 km base allowance",
    rate: `$${INITIAL_RATES.EXTRA_KM.toFixed(2)} / km`,
  },
  {
    item: "Travel to Pickup",
    detail: `First ${FREE_DEADHEAD_KM} km free radius from truck`,
    rate: `$${INITIAL_RATES.DEADHEAD_KM.toFixed(2)} / km`,
  },
  {
    item: "Long-Distance Discount",
    detail: "Automatic reduction on trips over 100 km",
    rate: `-$${INITIAL_RATES.LONG_DISTANCE_DISCOUNT.toFixed(2)} / km`,
    highlight: true,
  },
  {
    item: "Winch Pull (Non-Runner)",
    detail: "Controlled electric winch loading onto tray",
    rate: `$${INITIAL_RATES.WINCH_RECOVERY.toFixed(2)}`,
  },
  {
    item: "Specialized Dolly Wheels",
    detail: "For AWD, locked transmission, or seized brakes",
    rate: `$${INITIAL_RATES.SPECIAL_EQUIPMENT.toFixed(2)}`,
  },
  {
    item: "After-Hours / Weekend",
    detail: "Outside 8:00 AM – 5:00 PM Mon–Fri",
    rate: `$${INITIAL_RATES.AFTER_HOURS.toFixed(2)}`,
  },
  {
    item: "Gateway / Logan Tolls",
    detail: "Passed through at cost when required",
    rate: `$${INITIAL_RATES.TOLLS.toFixed(2)}`,
  },
];

const SERVICE_REGIONS = [
  {
    region: "Greater Brisbane",
    suburbs: "CBD, Rocklea, Archerfield, Moorooka, Northside, Southside, Bayside & Western Suburbs",
  },
  {
    region: "Logan & Redlands",
    suburbs: "Springwood, Slacks Creek, Beenleigh, Browns Plains, Yatala, Capalaba & Cleveland",
  },
  {
    region: "Gold Coast & Hinterland",
    suburbs: "Southport, Nerang, Burleigh, Robina, Coomera, Arundel & Tweed Border",
  },
  {
    region: "Ipswich & Corridor",
    suburbs: "Springfield, Goodna, Redbank, Bundamba, Ripley & Amberley",
  },
  {
    region: "Sunshine Coast",
    suburbs: "Caloundra, Kawana, Maroochydore, Nambour, Caboolture & Noosa",
  },
  {
    region: "Toowoomba & Regional",
    suburbs: "Toowoomba, Lockyer Valley, Darling Downs, Regional QLD & Interstate Point-to-Point",
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const {
    photos,
    heroPhoto,
    servicePhotos,
    googleMapsUri,
    loading,
    error,
  } = usePlacePhotos();

  return (
    <div id="top" className="min-h-dvh flex flex-col bg-nord-5 text-nord-0">
      <SiteHeader currentRoute="home" onNavigate={onNavigate} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="bg-nord-0 text-nord-6 border-b border-nord-1">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-12 items-center">
              {/* Left Editorial Copy */}
              <div className="space-y-6">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-nord-8">
                  Brisbane &amp; South East Queensland · Tilt-Tray Transport
                </p>

                <h1 className="display-hero font-extrabold text-nord-6">
                  Precision Tilt-Tray Transport for Vehicles &amp; Machinery.
                </h1>

                <p className="text-base sm:text-lg text-nord-4/85 leading-relaxed max-w-xl">
                  Dedicated single-vehicle and equipment haulage operated on a clean{" "}
                  <strong className="text-nord-6 font-semibold">Hino 500 FD 1124</strong>{" "}
                  hydraulic tilt-tray. Safe loading for lowered and prestige cars, non-runners,
                  forklifts, trade machinery, and long-distance SEQ moves — with upfront GST
                  pricing before we roll.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    id="hero-call-cta"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-nord-8 hover:bg-[#9FD0DD] text-nord-0 font-extrabold text-sm sm:text-[15px] transition-colors shadow-md whitespace-nowrap"
                  >
                    <Phone size={17} aria-hidden="true" />
                    <span className="font-mono">{BUSINESS_INFO.phoneDisplay}</span>
                  </a>

                  <a
                    href={BUSINESS_INFO.smsHref}
                    id="hero-sms-cta"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-nord-1 hover:bg-nord-2 border border-nord-2 text-nord-6 font-bold text-sm sm:text-[15px] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare size={16} className="text-nord-8" aria-hidden="true" />
                    <span>SMS for Quote</span>
                  </a>

                  <a
                    href="#estimate"
                    id="hero-estimate-cta"
                    className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-bold text-nord-8 hover:text-nord-6 transition-colors whitespace-nowrap"
                  >
                    <span>Instant Estimate</span>
                    <ArrowDownRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Hero Live Google Maps Photograph */}
              <div className="rounded-2xl overflow-hidden border border-nord-2 bg-nord-1 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.45)]">
                <PlacePhotoFrame
                  photo={heroPhoto}
                  alt="King Tilt and Tow Hino 500 tilt-tray transport photo from Google Maps"
                  maxWidthPx={1400}
                  aspectClass="aspect-[16/9]"
                  priority
                  loading={loading}
                  googleMapsUri={googleMapsUri}
                />
                <div className="px-5 py-3.5 bg-nord-1 border-t border-nord-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-nord-4">
                  <span className="text-nord-6 font-semibold">
                    {BUSINESS_INFO.fleetUnit}
                  </span>
                  <a
                    href="#portfolio"
                    className="text-nord-8 hover:text-nord-6 transition-colors"
                  >
                    View Live Portfolio ({photos.length || "Google Maps"}) →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KEY TRANSPARENCY METRICS STRIP */}
        <section className="bg-nord-6 border-b border-nord-4">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-nord-4">
              <div className="py-6 pr-4 lg:px-6 first:lg:pl-0">
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-nord-0 tabular-nums">
                  ${INITIAL_RATES.BASE_HOOKUP.toFixed(0)}
                </p>
                <p className="text-xs font-semibold text-nord-3 mt-1">
                  Base hook-up incl. first 10 km (+ GST)
                </p>
              </div>
              <div className="py-6 pl-4 lg:px-6">
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-nord-0 tabular-nums">
                  {FREE_DEADHEAD_KM} km
                </p>
                <p className="text-xs font-semibold text-nord-3 mt-1">
                  Free travel-to-pickup radius
                </p>
              </div>
              <div className="py-6 pr-4 lg:px-6">
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-nord-green-dark tabular-nums">
                  15% Off
                </p>
                <p className="text-xs font-semibold text-nord-3 mt-1">
                  Cash payment incentive on service
                </p>
              </div>
              <div className="py-6 pl-4 lg:px-6">
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-nord-10 tabular-nums">
                  &gt;100 km
                </p>
                <p className="text-xs font-semibold text-nord-3 mt-1">
                  Automatic long-distance rate reduction
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CORE SERVICES */}
        <section id="services" className="py-16 sm:py-22 bg-nord-5 surface-grain">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12 sm:mb-14">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-10 font-bold">
                What We Move
              </p>
              <h2 className="display-section font-extrabold text-nord-0 mt-2">
                Three Specialist Tilt-Tray Services, Handled Properly.
              </h2>
              <p className="text-base text-nord-3 mt-3 leading-relaxed">
                Every load is secured directly by the operator on Unit M144 — no subcontractors,
                no rushed hook-ups, and clear communication from pickup to drop-off.
              </p>
            </div>

            <div className="space-y-8">
              {/* Service 1: Lowered, Prestige & Non-Running Vehicles */}
              <article className="bg-white rounded-2xl border border-nord-4 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="p-6 sm:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-nord-10">
                      01 · Vehicle Transport
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-nord-0">
                      Lowered, Prestige &amp; Non-Running Vehicles
                    </h3>
                    <p className="text-sm sm:text-base text-nord-3 leading-relaxed">
                      Designed for low-clearance sports cars, classics, European sedans, auction
                      purchases, and workshop non-runners. Our shallow hydraulic slide-back tray,
                      soft wheel-net tie-downs, electric winch, and AWD dolly wheels protect front
                      splitters, sills, and drivetrains.
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm font-medium text-nord-1">
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Low-angle hydraulic tray loading</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Controlled winch pull for non-runners</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Dolly wheels for AWD &amp; locked gearboxes</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Dealer, mechanic &amp; private door-to-door</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-nord-5 flex flex-wrap items-center gap-4">
                    <a
                      href="#estimate"
                      className="inline-flex items-center gap-1.5 text-sm font-extrabold text-nord-10 hover:text-nord-0 transition-colors"
                    >
                      <span>Estimate this move</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="text-sm font-mono font-bold text-nord-3 hover:text-nord-0 transition-colors"
                    >
                      Call {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <PlacePhotoFrame
                  photo={servicePhotos[0]}
                  alt="King Tilt and Tow lowered and prestige vehicle tilt-tray transport"
                  maxWidthPx={1200}
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
                  loading={loading}
                  googleMapsUri={googleMapsUri}
                />
              </article>

              {/* Service 2: Machinery, Forklifts & Trade Equipment */}
              <article className="bg-white rounded-2xl border border-nord-4 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
                <PlacePhotoFrame
                  photo={servicePhotos[1]}
                  alt="King Tilt and Tow machinery and equipment tilt-tray haulage"
                  maxWidthPx={1200}
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
                  loading={loading}
                  googleMapsUri={googleMapsUri}
                  className="order-2 lg:order-1"
                />

                <div className="p-6 sm:p-10 flex flex-col justify-between gap-6 order-1 lg:order-2">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-nord-10">
                      02 · Trade &amp; Plant Haulage
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-nord-0">
                      Machinery, Forklifts &amp; Trade Equipment
                    </h3>
                    <p className="text-sm sm:text-base text-nord-3 leading-relaxed">
                      Reliable site-to-site and warehouse transport across Brisbane and SEQ. Our
                      heavy-duty steel deck handles compact plant, elevated work platforms, and
                      commercial gear with rated chains, load binders, and GST tax invoices ready
                      for trade accounts.
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm font-medium text-nord-1">
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Forklifts &amp; warehouse pallet movers</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Scissor lifts, booms &amp; access gear</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Mini excavators, bobcats &amp; compact plant</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-10 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Generators, compressors &amp; site sheds</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-nord-5 flex flex-wrap items-center gap-4">
                    <a
                      href="#estimate"
                      className="inline-flex items-center gap-1.5 text-sm font-extrabold text-nord-10 hover:text-nord-0 transition-colors"
                    >
                      <span>Estimate machinery transport</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                    <a
                      href={BUSINESS_INFO.smsHref}
                      className="text-sm font-semibold text-nord-3 hover:text-nord-0 transition-colors"
                    >
                      Text dimensions &amp; weight
                    </a>
                  </div>
                </div>
              </article>

              {/* Service 3: Long-Distance & Regional Transport */}
              <article className="bg-white rounded-2xl border border-nord-4 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="p-6 sm:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-nord-green-dark">
                      03 · Regional &amp; Highway Moves
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-nord-0">
                      Long-Distance Transport Across SEQ &amp; Beyond
                    </h3>
                    <p className="text-sm sm:text-base text-nord-3 leading-relaxed">
                      Direct point-to-point transport without depot double-handling or multi-week
                      carrier delays. We regularly run between Brisbane, Gold Coast, Sunshine
                      Coast, Ipswich, Toowoomba, and regional corridors — with an automatic{" "}
                      <strong className="text-nord-green-dark font-bold">
                        $0.50/km long-distance discount
                      </strong>{" "}
                      on every kilometre over 100 km.
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm font-medium text-nord-1">
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-green-dark shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Direct door-to-door — zero depot swaps</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-green-dark shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Automatic discount beyond 100 km</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-green-dark shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Scheduled pickups &amp; live ETA updates</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={16} className="text-nord-green-dark shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Regional QLD &amp; interstate quotes available</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-nord-5 flex flex-wrap items-center gap-4">
                    <a
                      href="#estimate"
                      className="inline-flex items-center gap-1.5 text-sm font-extrabold text-nord-10 hover:text-nord-0 transition-colors"
                    >
                      <span>Price a long-distance route</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="text-sm font-mono font-bold text-nord-3 hover:text-nord-0 transition-colors"
                    >
                      Call {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <PlacePhotoFrame
                  photo={servicePhotos[2]}
                  alt="King Tilt and Tow long-distance vehicle transport across South East Queensland"
                  maxWidthPx={1200}
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
                  loading={loading}
                  googleMapsUri={googleMapsUri}
                />
              </article>
            </div>
          </div>
        </section>

        {/* WORK HIGHLIGHTS / PORTFOLIO CAROUSEL (LIVE FROM GOOGLE MAPS) */}
        <PortfolioCarousel
          photos={photos}
          loading={loading}
          error={error}
          googleMapsUri={googleMapsUri}
        />

        {/* INSTANT ESTIMATE SECTION */}
        <section id="estimate" className="py-16 sm:py-22 bg-nord-6 border-y border-nord-4">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-10 font-bold">
                Transparent Pricing Tool
              </p>
              <h2 className="display-section font-extrabold text-nord-0 mt-2">
                Check Your Transport Estimate in Seconds.
              </h2>
              <p className="text-base text-nord-3 mt-3 leading-relaxed">
                Enter your pickup and drop-off suburbs or choose a distance to see an upfront
                guide including GST and our 15% cash payment option.
              </p>
            </div>

            <CustomerEstimator />
          </div>
        </section>

        {/* FLEET SPECS & STANDARD RATE SCHEDULE */}
        <section id="fleet" className="py-16 sm:py-22 bg-nord-5">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-start">
              {/* Left: Equipment & Operating Standards */}
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-10 font-bold">
                    Fleet &amp; Standards
                  </p>
                  <h2 className="display-section font-extrabold text-nord-0 mt-2">
                    Hino 500 FD 1124 · Unit M144
                  </h2>
                  <p className="text-base text-nord-3 mt-3 leading-relaxed">
                    Well-maintained commercial tilt-tray equipment built for smooth, damage-free
                    loading and dependable highway running across Queensland.
                  </p>
                </div>

                <div className="bg-nord-0 text-nord-6 rounded-2xl p-6 sm:p-7 space-y-5 border border-nord-1">
                  <div className="flex items-center gap-3 pb-4 border-b border-nord-1">
                    <div className="w-10 h-10 rounded-xl bg-nord-8/15 border border-nord-8/30 flex items-center justify-center shrink-0">
                      <ShieldCheck size={20} className="text-nord-8" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-nord-6">
                        On-Board Equipment &amp; Compliance
                      </p>
                      <p className="text-xs font-mono text-nord-4/75">
                        Standard Hours: {BUSINESS_INFO.standardHours} · After-Hours Available
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 text-sm text-nord-4">
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="text-nord-8 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-nord-6">Hydraulic Slide-Back Deck:</strong> Shallow
                        loading angle engineered for lowered cars, sports coupes, and low-clearance
                        forklifts.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="text-nord-8 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-nord-6">Winch &amp; AWD Dolly Kit:</strong> Ready
                        for non-running vehicles, flat batteries, locked transmissions, and tight
                        access pickups.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="text-nord-8 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-nord-6">GST Compliant Quoting:</strong> Clear
                        itemized quotes and formal PDF/PNG invoices available on request for
                        commercial, dealership, and private moves.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Right: Standard Rate Schedule Table */}
              <div className="bg-white rounded-2xl border border-nord-4 overflow-hidden shadow-xs">
                <div className="px-6 py-4 bg-nord-6 border-b border-nord-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-nord-0">Standard Rate Schedule</h3>
                    <p className="text-xs text-nord-3">
                      All listed rates are in AUD excluding 10% GST
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-nord-green/20 text-nord-green-dark">
                    15% Cash Incentive Available
                  </span>
                </div>

                <div className="divide-y divide-nord-4/70">
                  {RATE_SCHEDULE.map((row) => (
                    <div
                      key={row.item}
                      className={`px-6 py-3.5 flex items-baseline justify-between gap-4 ${
                        row.highlight ? "bg-nord-green/12" : "bg-white"
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold ${
                            row.highlight ? "text-nord-green-dark" : "text-nord-0"
                          }`}
                        >
                          {row.item}
                        </p>
                        <p className="text-xs text-nord-3">{row.detail}</p>
                      </div>
                      <span
                        className={`font-mono font-extrabold text-sm sm:text-base tabular-nums shrink-0 ${
                          row.highlight ? "text-nord-green-dark" : "text-nord-0"
                        }`}
                      >
                        {row.rate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICE AREAS & BOOKING PROCESS */}
        <section id="areas" className="py-16 sm:py-22 bg-white border-t border-nord-4">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-12 items-start">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-10 font-bold">
                  Coverage Area
                </p>
                <h2 className="display-section font-extrabold text-nord-0 mt-2">
                  Operating Across Brisbane &amp; South East Queensland.
                </h2>
                <p className="text-base text-nord-3 mt-3 leading-relaxed">
                  Based in Brisbane with fast motorway access via the Gateway and Logan Motorways.
                  Need a move further north, west, or interstate? Call or text for a direct
                  point-to-point quote.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SERVICE_REGIONS.map((area) => (
                  <div
                    key={area.region}
                    className="rounded-xl bg-nord-6/70 border border-nord-4 p-5"
                  >
                    <h3 className="text-sm font-extrabold text-nord-0 flex items-center gap-2">
                      <MapPin size={15} className="text-nord-10 shrink-0" aria-hidden="true" />
                      <span>{area.region}</span>
                    </h3>
                    <p className="text-xs text-nord-3 mt-1.5 leading-relaxed">{area.suburbs}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Booking Callout Band */}
            <div className="rounded-2xl bg-nord-0 text-nord-6 p-7 sm:p-10 lg:p-12 border border-nord-1 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="max-w-xl space-y-2.5">
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-nord-8">
                  Direct to the Operator — No Call Centres
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-nord-6">
                  Ready to Move Your Vehicle or Machinery?
                </h2>
                <p className="text-sm sm:text-base text-nord-4/85">
                  Call or text pickup suburb, drop-off suburb, and what we are moving for a fast
                  confirmed price and arrival window.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  id="footer-cta-call"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-nord-8 hover:bg-[#9FD0DD] text-nord-0 font-extrabold font-mono text-base transition-colors shadow-md"
                >
                  <Phone size={18} aria-hidden="true" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={BUSINESS_INFO.smsHref}
                  id="footer-cta-sms"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-nord-1 hover:bg-nord-2 border border-nord-2 text-nord-6 font-bold text-base transition-colors"
                >
                  <MessageSquare size={17} className="text-nord-8" aria-hidden="true" />
                  <span>Send SMS</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-nord-0 text-nord-4 border-t border-nord-1">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-nord-8/15 border border-nord-8/30 flex items-center justify-center shrink-0">
              <Truck size={19} className="text-nord-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-nord-6">
                {BUSINESS_INFO.name} ·{" "}
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="font-mono text-nord-8 hover:underline"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>
              <p className="text-xs text-nord-4/75 mt-0.5">
                {BUSINESS_INFO.locationFull} · {BUSINESS_INFO.fleetUnit}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
            <a href="#services" className="hover:text-nord-6 transition-colors">
              Services
            </a>
            <a href="#portfolio" className="hover:text-nord-6 transition-colors">
              Portfolio
            </a>
            <a href="#estimate" className="hover:text-nord-6 transition-colors">
              Estimate
            </a>
            <a href="#fleet" className="hover:text-nord-6 transition-colors">
              Rates
            </a>
            <a
              href={googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-nord-6 transition-colors"
            >
              <span>Google Maps</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
            <a
              href={`${import.meta.env.BASE_URL}calculator`}
              id="footer-operator-calc-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("calculator");
              }}
              className="inline-flex items-center gap-1.5 text-nord-8 hover:text-nord-6 transition-colors"
            >
              <Calculator size={13} aria-hidden="true" />
              <span>Operator Calculator</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
