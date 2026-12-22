import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Clock,
  Coins,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Route,
  SlidersHorizontal,
  TrendingDown,
  X,
} from "lucide-react";
import {
  BUSINESS_INFO,
  FREE_DEADHEAD_KM,
  LONG_DISTANCE_THRESHOLD_KM,
  buildSmsEstimateHref,
  calculateTowQuote,
  limitToOneDecimal,
} from "../lib/pricing";
import {
  fetchDrivingLeg,
  formatDuration,
  searchAustralianPlaces,
  type MapPoint,
  type SearchSuggestion,
} from "../lib/geocoding";

const POPULAR_CORRIDORS = [
  { label: "Brisbane Local", km: 10 },
  { label: "Brisbane → Logan", km: 25 },
  { label: "Brisbane → Ipswich", km: 42 },
  { label: "Brisbane → Gold Coast", km: 78 },
  { label: "Brisbane → Sunshine Coast", km: 105 },
  { label: "Brisbane → Toowoomba", km: 128 },
];

export function CustomerEstimator() {
  const [distanceMode, setDistanceMode] = useState<"route" | "distance">("route");

  // Route address state
  const [pickupQuery, setPickupQuery] = useState("");
  const [dropoffQuery, setDropoffQuery] = useState("");
  const [pickupPoint, setPickupPoint] = useState<MapPoint | null>(null);
  const [dropoffPoint, setDropoffPoint] = useState<MapPoint | null>(null);
  const [pickupSuggestions, setPickupSuggestions] = useState<SearchSuggestion[]>([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState<SearchSuggestion[]>([]);
  const [activeField, setActiveField] = useState<"pickup" | "dropoff" | null>(null);
  const [searchingField, setSearchingField] = useState<"pickup" | "dropoff" | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [routeDurationMin, setRouteDurationMin] = useState<number | null>(null);
  const [routeNotice, setRouteNotice] = useState<string | null>(null);

  // Pricing inputs
  const [distanceKm, setDistanceKm] = useState<number>(25);
  const [isRecovery, setIsRecovery] = useState(false);
  const [isSpecialEquipment, setIsSpecialEquipment] = useState(false);
  const [isAfterHours, setIsAfterHours] = useState(false);
  const [isTolls, setIsTolls] = useState(false);

  // Debounced autocomplete for pickup
  useEffect(() => {
    if (activeField !== "pickup") return;
    if (pickupQuery.trim().length < 3) {
      setPickupSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchingField("pickup");
      try {
        const res = await searchAustralianPlaces(pickupQuery, controller.signal);
        setPickupSuggestions(res);
      } catch (err: any) {
        if (err?.name !== "AbortError") setPickupSuggestions([]);
      } finally {
        setSearchingField(null);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [pickupQuery, activeField]);

  // Debounced autocomplete for dropoff
  useEffect(() => {
    if (activeField !== "dropoff") return;
    if (dropoffQuery.trim().length < 3) {
      setDropoffSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchingField("dropoff");
      try {
        const res = await searchAustralianPlaces(dropoffQuery, controller.signal);
        setDropoffSuggestions(res);
      } catch (err: any) {
        if (err?.name !== "AbortError") setDropoffSuggestions([]);
      } finally {
        setSearchingField(null);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [dropoffQuery, activeField]);

  // Calculate driving distance when both pickup and dropoff are selected
  useEffect(() => {
    if (!pickupPoint || !dropoffPoint) {
      setRouteDurationMin(null);
      return;
    }
    const controller = new AbortController();
    setIsRouting(true);
    setRouteNotice(null);

    fetchDrivingLeg(pickupPoint, dropoffPoint, controller.signal)
      .then((leg) => {
        setDistanceKm(leg.distanceKm);
        setRouteDurationMin(leg.durationMin);
        if (leg.isFallback) {
          setRouteNotice("Estimated road distance shown (live routing temporarily busy).");
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setRouteNotice("Could not calculate route automatically — enter distance manually below.");
        }
      })
      .finally(() => {
        setIsRouting(false);
      });

    return () => controller.abort();
  }, [pickupPoint?.lat, pickupPoint?.lon, dropoffPoint?.lat, dropoffPoint?.lon]);

  const handleDirectLookup = async (field: "pickup" | "dropoff") => {
    const query = field === "pickup" ? pickupQuery : dropoffQuery;
    if (query.trim().length < 2) return;
    setSearchingField(field);
    setRouteNotice(null);
    try {
      const results = await searchAustralianPlaces(query);
      if (results.length > 0) {
        const first = results[0];
        if (field === "pickup") {
          setPickupPoint({ lat: first.lat, lon: first.lon, label: first.label });
          setPickupQuery(first.label);
          setPickupSuggestions([]);
        } else {
          setDropoffPoint({ lat: first.lat, lon: first.lon, label: first.label });
          setDropoffQuery(first.label);
          setDropoffSuggestions([]);
        }
        setActiveField(null);
      } else {
        setRouteNotice(`No Queensland / Australian address matched "${query}". Try adding a suburb or postcode.`);
      }
    } finally {
      setSearchingField(null);
    }
  };

  const quote = useMemo(
    () =>
      calculateTowQuote({
        totalKm: distanceKm,
        isAfterHours,
        isRecovery,
        isSpecialEquipment,
        isTolls,
      }),
    [distanceKm, isAfterHours, isRecovery, isSpecialEquipment, isTolls]
  );

  const smsHref = useMemo(
    () =>
      buildSmsEstimateHref({
        pickupLabel: pickupPoint?.label,
        dropoffLabel: dropoffPoint?.label,
        distanceKm,
        standardTotal: quote.standardTotal,
        cashNetTotal: quote.cashNetTotal,
        activeServices: quote.activeServices,
      }),
    [pickupPoint?.label, dropoffPoint?.label, distanceKm, quote]
  );

  return (
    <div className="bg-nord-6 rounded-2xl border border-nord-4 shadow-[0_24px_60px_-18px_rgba(46,52,64,0.16)] overflow-hidden">
      {/* Top Bar */}
      <div className="px-5 sm:px-8 py-5 bg-nord-0 text-nord-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-nord-1">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-nord-8">
            Upfront Pricing · No Hidden Fees
          </p>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-nord-6 mt-0.5">
            Instant Transport Estimate
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Distance input method"
          className="inline-flex rounded-xl bg-nord-1 p-1 border border-nord-2 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            id="est-mode-route"
            aria-selected={distanceMode === "route"}
            onClick={() => setDistanceMode("route")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              distanceMode === "route"
                ? "bg-nord-8 text-nord-0"
                : "text-nord-4 hover:text-nord-6"
            }`}
          >
            <Route size={14} aria-hidden="true" />
            <span>Pickup &amp; Drop-off</span>
          </button>
          <button
            type="button"
            role="tab"
            id="est-mode-distance"
            aria-selected={distanceMode === "distance"}
            onClick={() => setDistanceMode("distance")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              distanceMode === "distance"
                ? "bg-nord-8 text-nord-0"
                : "text-nord-4 hover:text-nord-6"
            }`}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>Enter Distance</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left: Customer Inputs */}
        <div className="p-5 sm:p-8 bg-white space-y-6 border-b lg:border-b-0 lg:border-r border-nord-4">
          {distanceMode === "route" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Pickup */}
                <div className="relative">
                  <div className="rounded-xl border border-nord-4 bg-nord-6/50 focus-within:bg-white focus-within:border-nord-10 p-3.5 transition-colors">
                    <label
                      htmlFor="est-pickup-input"
                      className="text-[11px] font-bold uppercase tracking-wider text-nord-10 flex items-center gap-1.5 mb-1.5"
                    >
                      <MapPin size={13} aria-hidden="true" />
                      Pickup Suburb / Address
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="est-pickup-input"
                        type="text"
                        value={pickupQuery}
                        onFocus={() => setActiveField("pickup")}
                        onChange={(e) => {
                          setPickupQuery(e.target.value);
                          setActiveField("pickup");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleDirectLookup("pickup");
                          }
                        }}
                        placeholder="e.g. Rocklea QLD"
                        className="w-full text-sm font-semibold text-nord-0 bg-transparent outline-none placeholder:text-nord-3/50"
                      />
                      {searchingField === "pickup" && (
                        <Loader2 size={15} className="text-nord-10 animate-spin shrink-0" />
                      )}
                      {pickupQuery && searchingField !== "pickup" && (
                        <button
                          type="button"
                          aria-label="Clear pickup address"
                          onClick={() => {
                            setPickupQuery("");
                            setPickupPoint(null);
                            setPickupSuggestions([]);
                          }}
                          className="text-nord-3/60 hover:text-nord-0 cursor-pointer shrink-0"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {activeField === "pickup" && pickupSuggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-nord-4 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-nord-5">
                      {pickupSuggestions.map((s, idx) => (
                        <li key={`${s.lat}-${s.lon}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => {
                              setPickupPoint({ lat: s.lat, lon: s.lon, label: s.label });
                              setPickupQuery(s.label);
                              setPickupSuggestions([]);
                              setActiveField(null);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-nord-6 transition-colors cursor-pointer"
                          >
                            <p className="text-sm font-semibold text-nord-0 truncate">{s.label}</p>
                            {s.sublabel && (
                              <p className="text-[11px] text-nord-3 truncate">{s.sublabel}</p>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Dropoff */}
                <div className="relative">
                  <div className="rounded-xl border border-nord-4 bg-nord-6/50 focus-within:bg-white focus-within:border-nord-green-dark p-3.5 transition-colors">
                    <label
                      htmlFor="est-dropoff-input"
                      className="text-[11px] font-bold uppercase tracking-wider text-nord-green-dark flex items-center gap-1.5 mb-1.5"
                    >
                      <Navigation size={13} aria-hidden="true" />
                      Drop-off Suburb / Address
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="est-dropoff-input"
                        type="text"
                        value={dropoffQuery}
                        onFocus={() => setActiveField("dropoff")}
                        onChange={(e) => {
                          setDropoffQuery(e.target.value);
                          setActiveField("dropoff");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleDirectLookup("dropoff");
                          }
                        }}
                        placeholder="e.g. Southport QLD"
                        className="w-full text-sm font-semibold text-nord-0 bg-transparent outline-none placeholder:text-nord-3/50"
                      />
                      {searchingField === "dropoff" && (
                        <Loader2 size={15} className="text-nord-green-dark animate-spin shrink-0" />
                      )}
                      {dropoffQuery && searchingField !== "dropoff" && (
                        <button
                          type="button"
                          aria-label="Clear drop-off address"
                          onClick={() => {
                            setDropoffQuery("");
                            setDropoffPoint(null);
                            setDropoffSuggestions([]);
                          }}
                          className="text-nord-3/60 hover:text-nord-0 cursor-pointer shrink-0"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {activeField === "dropoff" && dropoffSuggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-nord-4 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-nord-5">
                      {dropoffSuggestions.map((s, idx) => (
                        <li key={`${s.lat}-${s.lon}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => {
                              setDropoffPoint({ lat: s.lat, lon: s.lon, label: s.label });
                              setDropoffQuery(s.label);
                              setDropoffSuggestions([]);
                              setActiveField(null);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-nord-6 transition-colors cursor-pointer"
                          >
                            <p className="text-sm font-semibold text-nord-0 truncate">{s.label}</p>
                            {s.sublabel && (
                              <p className="text-[11px] text-nord-3 truncate">{s.sublabel}</p>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Route feedback or Quick Corridors */}
              {isRouting ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-nord-10 bg-nord-6 rounded-xl px-4 py-3 border border-nord-4">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Calculating road distance between pickup and drop-off…</span>
                </div>
              ) : pickupPoint && dropoffPoint ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-nord-6 border border-nord-4 px-4 py-3">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-nord-3 block">
                        Calculated Distance
                      </span>
                      <span className="text-lg font-extrabold font-mono text-nord-0">
                        {distanceKm.toFixed(1)} km
                      </span>
                    </div>
                    {routeDurationMin !== null && (
                      <>
                        <div className="h-7 w-px bg-nord-4" />
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-nord-3 block">
                            Est. Drive Time
                          </span>
                          <span className="text-sm font-bold font-mono text-nord-1 inline-flex items-center gap-1">
                            <Clock size={13} className="text-nord-10" aria-hidden="true" />
                            {formatDuration(routeDurationMin)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDistanceMode("distance")}
                    className="text-xs font-bold text-nord-10 hover:text-nord-0 underline underline-offset-2 cursor-pointer"
                  >
                    Adjust km manually
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-nord-3 mb-2">
                    Or tap a common SEQ corridor to preview pricing:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_CORRIDORS.map((corridor) => (
                      <button
                        key={corridor.label}
                        type="button"
                        onClick={() => {
                          setDistanceKm(corridor.km);
                          setPickupPoint(null);
                          setDropoffPoint(null);
                          setPickupQuery("");
                          setDropoffQuery("");
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          distanceKm === corridor.km && !pickupPoint && !dropoffPoint
                            ? "bg-nord-0 text-nord-6 border-nord-0"
                            : "bg-nord-6 text-nord-1 border-nord-4 hover:border-nord-10"
                        }`}
                      >
                        {corridor.label}{" "}
                        <span className="font-mono opacity-75">({corridor.km} km)</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {routeNotice && (
                <p className="text-xs font-medium text-nord-terracotta-dark bg-nord-terracotta/10 border border-nord-terracotta/30 rounded-lg px-3 py-2">
                  {routeNotice}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-nord-4 bg-nord-6/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <label
                    htmlFor="est-manual-km"
                    className="text-xs font-bold uppercase tracking-wider text-nord-3"
                  >
                    Loaded Tow Distance (Pickup to Drop-off)
                  </label>
                  <div className="flex items-baseline gap-1.5 bg-white border border-nord-4 rounded-lg px-3 py-1.5">
                    <input
                      id="est-manual-km"
                      type="number"
                      min="0"
                      max="1500"
                      step="1"
                      inputMode="decimal"
                      value={distanceKm || ""}
                      onChange={(e) => {
                        const val = limitToOneDecimal(
                          Math.max(0, Math.min(2000, parseFloat(e.target.value) || 0))
                        );
                        setDistanceKm(val);
                      }}
                      className="w-20 text-right text-2xl font-extrabold font-mono text-nord-0 outline-none bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-nord-3 uppercase">km</span>
                  </div>
                </div>

                <input
                  type="range"
                  aria-label="Tow distance in kilometres"
                  min="5"
                  max="250"
                  step="1"
                  value={Math.min(250, Math.max(5, Math.round(distanceKm)))}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  className="w-full ktt-slider"
                />
                <div className="flex justify-between text-[11px] font-mono text-nord-3 mt-1.5">
                  <span>10 km (base)</span>
                  <span>100 km (long-dist. rate kicks in)</span>
                  <span>250+ km</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {POPULAR_CORRIDORS.map((corridor) => (
                  <button
                    key={corridor.label}
                    type="button"
                    onClick={() => setDistanceKm(corridor.km)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      distanceKm === corridor.km
                        ? "bg-nord-0 text-nord-6 border-nord-0"
                        : "bg-nord-6 text-nord-1 border-nord-4 hover:border-nord-10"
                    }`}
                  >
                    {corridor.label}{" "}
                    <span className="font-mono opacity-75">({corridor.km} km)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Job Options */}
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-nord-3 mb-2.5">
              Optional Job Requirements
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <OptionToggle
                id="est-opt-winch"
                label="Non-Running Vehicle"
                detail="Winch pull onto tray · +$20"
                active={isRecovery}
                onToggle={() => setIsRecovery((v) => !v)}
              />
              <OptionToggle
                id="est-opt-dollies"
                label="AWD / Locked Wheels"
                detail="Dolly wheel set · +$15"
                active={isSpecialEquipment}
                onToggle={() => setIsSpecialEquipment((v) => !v)}
              />
              <OptionToggle
                id="est-opt-afterhours"
                label="After-Hours / Weekend"
                detail="Outside 8AM–5PM Mon–Fri · +$90"
                active={isAfterHours}
                onToggle={() => setIsAfterHours((v) => !v)}
              />
              <OptionToggle
                id="est-opt-tolls"
                label="Motorway Tolls"
                detail="Gateway / Logan at cost · +$18.50"
                active={isTolls}
                onToggle={() => setIsTolls((v) => !v)}
              />
            </div>
          </div>

          {/* Transparent Line Items */}
          <div className="rounded-xl border border-nord-4 bg-nord-6/50 overflow-hidden">
            <div className="px-4 py-2.5 bg-nord-5/70 border-b border-nord-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-nord-3">
              <span>Estimate Breakdown ({distanceKm.toFixed(1)} km)</span>
              <span>Ex. GST</span>
            </div>
            <div className="divide-y divide-nord-4/60 px-4">
              {quote.pricingItems.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <span
                      className={`font-semibold ${
                        item.isDiscount ? "text-nord-green-dark" : "text-nord-0"
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="block text-xs text-nord-3">{item.description}</span>
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums shrink-0 ${
                      item.isDiscount ? "text-nord-green-dark" : "text-nord-0"
                    }`}
                  >
                    {item.total < 0 ? "- " : ""}${Math.abs(item.total).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="py-2.5 flex items-baseline justify-between text-xs font-mono text-nord-3">
                <span>Subtotal (${quote.subtotal.toFixed(2)}) + 10% GST</span>
                <span className="font-bold text-nord-0">+${quote.gst.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Price Summary & Direct Booking CTAs */}
        <div className="bg-nord-0 text-nord-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {distanceKm > LONG_DISTANCE_THRESHOLD_KM && (
              <div className="flex items-center gap-2 text-xs font-semibold text-nord-green bg-nord-green/12 border border-nord-green/25 rounded-lg px-3.5 py-2">
                <TrendingDown size={15} className="shrink-0" aria-hidden="true" />
                <span>
                  Long-distance discount applied (-$0.50/km beyond {LONG_DISTANCE_THRESHOLD_KM} km)
                </span>
              </div>
            )}

            {/* Standard GST Total */}
            <div>
              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-nord-8">
                Estimated Standard Total (Incl. GST)
              </p>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-xl font-mono text-nord-4/60">$</span>
                <span
                  id="est-standard-total"
                  className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight tabular-nums text-nord-6"
                >
                  {quote.standardTotal.toFixed(2)}
                </span>
                <span className="text-xs font-mono text-nord-4/70 ml-1">AUD</span>
              </div>
            </div>

            {/* Cash Incentive Card */}
            <div className="rounded-xl bg-gradient-to-br from-[#2B3B34] to-[#23302B] border border-nord-green/25 p-5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-nord-green">
                  <Coins size={14} aria-hidden="true" />
                  Cash Payment Option
                </span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/10 text-nord-green">
                  {quote.cashDiscountPercent}% OFF SERVICE
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-mono text-nord-green/80">$</span>
                <span
                  id="est-cash-total"
                  className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight tabular-nums text-nord-6"
                >
                  {quote.cashNetTotal.toFixed(2)}
                </span>
                <span className="text-xs font-mono text-nord-4/75 ml-1">AUD</span>
              </div>
              <p className="text-[11px] font-mono text-nord-4/80 mt-2 leading-relaxed">
                {quote.cashBreakdownNote}
              </p>
            </div>

            <p className="text-xs text-nord-4/75 leading-relaxed">
              Guide estimate based on loaded transport distance. First{" "}
              <strong className="text-nord-6">{FREE_DEADHEAD_KM} km</strong> of travel to pickup
              is free; final price is confirmed upfront when you call or text with exact pickup
              access details.
            </p>
          </div>

          {/* Direct Call & Pre-filled SMS Actions */}
          <div className="space-y-3 pt-4 border-t border-nord-1">
            <a
              href={BUSINESS_INFO.phoneHref}
              id="est-call-btn"
              className="w-full py-3.5 px-5 rounded-xl bg-nord-8 hover:bg-[#9FD0DD] text-nord-0 font-extrabold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-colors shadow-md"
            >
              <Phone size={17} aria-hidden="true" />
              <span>Call {BUSINESS_INFO.phoneDisplay} to Book</span>
            </a>

            <a
              href={smsHref}
              id="est-sms-btn"
              className="w-full py-3.5 px-5 rounded-xl bg-nord-1 hover:bg-nord-2 border border-nord-2 text-nord-6 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare size={16} className="text-nord-8" aria-hidden="true" />
              <span>Text This Estimate via SMS</span>
              <ArrowRight size={15} className="text-nord-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionToggle({
  id,
  label,
  detail,
  active,
  onToggle,
}: {
  id: string;
  label: string;
  detail: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      id={id}
      aria-pressed={active}
      onClick={onToggle}
      className={`rounded-xl p-3.5 border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
        active
          ? "bg-nord-1 text-nord-6 border-nord-2 shadow-sm"
          : "bg-nord-6/50 text-nord-0 border-nord-4 hover:border-nord-9 hover:bg-white"
      }`}
    >
      <div className="min-w-0">
        <span className="block text-sm font-bold leading-snug">{label}</span>
        <span
          className={`block text-[11px] font-mono mt-0.5 ${
            active ? "text-nord-8" : "text-nord-3"
          }`}
        >
          {detail}
        </span>
      </div>
      <div
        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
          active ? "bg-nord-8 justify-end" : "bg-nord-4 justify-start"
        }`}
        aria-hidden="true"
      >
        <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
      </div>
    </button>
  );
}
