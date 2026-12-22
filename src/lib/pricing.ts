export const BUSINESS_INFO = {
  name: "King Tilt and Tow",
  shortName: "King Tilt & Tow",
  phoneDisplay: "0401 888 869",
  phoneHref: "tel:0401888869",
  smsHref: "sms:0401888869",
  location: "Brisbane & South East Queensland",
  locationFull: "553 Fig Tree Pocket Rd, Fig Tree Pocket QLD 4069",
  googleMapsUrl: "https://maps.app.goo.gl/a6AZasqbLVLcBF8y8?g_st=ic",
  fleetUnit: "Hino 500 FD 1124 · Unit M144",
  standardHours: "8:00 AM – 5:00 PM Mon–Fri",
} as const;

export const FREE_DEADHEAD_KM = 15;
export const BASE_INCLUDED_KM = 10;
export const LONG_DISTANCE_THRESHOLD_KM = 100;
export const DEFAULT_CASH_DISCOUNT_PERCENT = 15;

export const INITIAL_RATES = {
  BASE_HOOKUP: 195.0,
  EXTRA_KM: 5.0,
  DEADHEAD_KM: 2.5,
  LONG_DISTANCE_DISCOUNT: 0.5,
  AFTER_HOURS: 90.0,
  WINCH_RECOVERY: 20.0,
  TOLLS: 18.5,
  SPECIAL_EQUIPMENT: 15.0,
} as const;

export type RateKey = keyof typeof INITIAL_RATES;
export type RatesMap = Record<RateKey, number>;

export interface PricingLineItem {
  id: string;
  rateKey: RateKey;
  name: string;
  quantity: number;
  allowDecimals: boolean;
  unit: string;
  unitRate: number;
  isDiscount?: boolean;
  description: string;
  total: number;
}

export interface QuoteCalculationInput {
  totalKm: number;
  deadheadKm?: number;
  isAfterHours: boolean;
  isRecovery: boolean;
  isSpecialEquipment: boolean;
  isTolls: boolean;
  cashDiscountPercent?: number;
  rates?: RatesMap;
  itemQuantities?: Record<string, number>;
  itemDescriptions?: Record<string, string>;
}

export interface QuoteCalculationResult {
  pricingItems: PricingLineItem[];
  tollsTotal: number;
  longDistanceDiscountAbs: number;
  grossServiceTotal: number;
  subtotal: number;
  gst: number;
  standardTotal: number;
  cashDiscountPercent: number;
  cashReplacesLongDistance: boolean;
  effectiveCashDiscount: number;
  cashSubtotal: number;
  cashGst: number;
  cashNetTotal: number;
  cashBreakdownNote: string;
  activeServices: string[];
}

export const roundToCents = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const limitToOneDecimal = (value: number) =>
  Math.trunc(value * 10 + 1e-9) / 10;

export function calculateTowQuote(input: QuoteCalculationInput): QuoteCalculationResult {
  const rates: RatesMap = input.rates ?? { ...INITIAL_RATES };
  const itemQuantities = input.itemQuantities ?? {};
  const itemDescriptions = input.itemDescriptions ?? {};
  const totalKm = Math.max(0, input.totalKm);
  const deadheadKm = Math.max(0, input.deadheadKm ?? 0);
  const cashDiscountPercent = input.cashDiscountPercent ?? DEFAULT_CASH_DISCOUNT_PERCENT;

  const pricingItems: PricingLineItem[] = [];

  // 1. Base Hook-up
  const baseQty = itemQuantities["base"] ?? 1;
  pricingItems.push({
    id: "base",
    rateKey: "BASE_HOOKUP",
    name: "Base Hook-up Fee",
    quantity: baseQty,
    allowDecimals: false,
    unit: "per job",
    unitRate: rates.BASE_HOOKUP,
    description: itemDescriptions["base"] ?? "Standard loading and first 10km travel",
    total: roundToCents(baseQty * rates.BASE_HOOKUP),
  });

  // 2. Extra Distance
  const extraKmDefault = roundToCents(Math.max(0, totalKm - BASE_INCLUDED_KM));
  const extraKmValue = itemQuantities["extra-km"] ?? extraKmDefault;
  if (extraKmValue > 0 || totalKm > BASE_INCLUDED_KM) {
    pricingItems.push({
      id: "extra-km",
      rateKey: "EXTRA_KM",
      name: "Extra Distance",
      quantity: extraKmValue,
      allowDecimals: true,
      unit: "per km",
      unitRate: rates.EXTRA_KM,
      description:
        itemDescriptions["extra-km"] ?? "Distance exceeding 10km base allowance",
      total: roundToCents(extraKmValue * rates.EXTRA_KM),
    });
  }

  // 2b. Travel to Pickup (Deadhead) — first 15km free
  const deadheadDefault = roundToCents(Math.max(0, deadheadKm - FREE_DEADHEAD_KM));
  const deadheadValue = itemQuantities["deadhead"] ?? deadheadDefault;
  if (deadheadValue > 0 || deadheadKm > FREE_DEADHEAD_KM) {
    pricingItems.push({
      id: "deadhead",
      rateKey: "DEADHEAD_KM",
      name: "Travel to Pickup",
      quantity: deadheadValue,
      allowDecimals: true,
      unit: "per km",
      unitRate: rates.DEADHEAD_KM,
      description:
        itemDescriptions["deadhead"] ??
        `Travel to pickup exceeding ${FREE_DEADHEAD_KM}km free radius`,
      total: roundToCents(deadheadValue * rates.DEADHEAD_KM),
    });
  }

  // 3. Long Distance Discount
  const discountKmDefault = roundToCents(
    Math.max(0, totalKm - LONG_DISTANCE_THRESHOLD_KM)
  );
  const discountKmValue = itemQuantities["long-distance"] ?? discountKmDefault;
  if (discountKmValue > 0 || totalKm > LONG_DISTANCE_THRESHOLD_KM) {
    pricingItems.push({
      id: "long-distance",
      rateKey: "LONG_DISTANCE_DISCOUNT",
      name: "Long Distance Discount",
      quantity: discountKmValue,
      allowDecimals: true,
      unit: "per km",
      unitRate: rates.LONG_DISTANCE_DISCOUNT,
      isDiscount: true,
      description:
        itemDescriptions["long-distance"] ?? "Applied to trips exceeding 100km",
      total: -roundToCents(
        discountKmValue * Math.abs(rates.LONG_DISTANCE_DISCOUNT)
      ),
    });
  }

  // 4. After Hours
  if (input.isAfterHours) {
    const q = itemQuantities["after-hours"] ?? 1;
    pricingItems.push({
      id: "after-hours",
      rateKey: "AFTER_HOURS",
      name: "After-Hours Support",
      quantity: q,
      allowDecimals: false,
      unit: "flat fee",
      unitRate: rates.AFTER_HOURS,
      description:
        itemDescriptions["after-hours"] ?? "Service outside 8AM-5PM or weekends",
      total: roundToCents(q * rates.AFTER_HOURS),
    });
  }

  // 5. Winch / Recovery
  if (input.isRecovery) {
    const q = itemQuantities["recovery"] ?? 1;
    pricingItems.push({
      id: "recovery",
      rateKey: "WINCH_RECOVERY",
      name: "Winch / Recovery",
      quantity: q,
      allowDecimals: false,
      unit: "per pull",
      unitRate: rates.WINCH_RECOVERY,
      description:
        itemDescriptions["recovery"] ??
        "Winch pull onto tray (non-running vehicle)",
      total: roundToCents(q * rates.WINCH_RECOVERY),
    });
  }

  // 6. Tolls
  if (input.isTolls) {
    const q = itemQuantities["tolls"] ?? 1;
    pricingItems.push({
      id: "tolls",
      rateKey: "TOLLS",
      name: "Tolls & Levies",
      quantity: q,
      allowDecimals: false,
      unit: "per trip",
      unitRate: rates.TOLLS,
      description:
        itemDescriptions["tolls"] ??
        "Gateway / Logan Motorway tolls (at cost)",
      total: roundToCents(q * rates.TOLLS),
    });
  }

  // 7. Special Equipment
  if (input.isSpecialEquipment) {
    const q = itemQuantities["special-equip"] ?? 1;
    pricingItems.push({
      id: "special-equip",
      rateKey: "SPECIAL_EQUIPMENT",
      name: "Specialized Equipment",
      quantity: q,
      allowDecimals: false,
      unit: "per set",
      unitRate: rates.SPECIAL_EQUIPMENT,
      description:
        itemDescriptions["special-equip"] ??
        "Dolly wheels for AWD/locked vehicle",
      total: roundToCents(q * rates.SPECIAL_EQUIPMENT),
    });
  }

  const tollsTotal = roundToCents(
    pricingItems
      .filter((item) => item.id === "tolls")
      .reduce((acc, item) => acc + item.total, 0)
  );
  const longDistanceDiscountAbs = roundToCents(
    Math.abs(
      pricingItems
        .filter((item) => item.id === "long-distance")
        .reduce((acc, item) => acc + item.total, 0)
    )
  );
  const grossServiceTotal = roundToCents(
    pricingItems
      .filter((item) => item.id !== "tolls" && item.id !== "long-distance")
      .reduce((acc, item) => acc + item.total, 0)
  );

  // Standard Calculation (Includes GST)
  const subtotal = Math.max(
    0,
    roundToCents(grossServiceTotal - longDistanceDiscountAbs + tollsTotal)
  );
  const gst = roundToCents(subtotal * 0.1);
  const standardTotal = roundToCents(subtotal + gst);

  // Cash Calculation (Includes GST): discount applies to gross service only (replaces long-distance discount rather than stacking; tolls passed through at cost)
  const rawCashDiscount = roundToCents(
    grossServiceTotal * (cashDiscountPercent / 100)
  );
  const cashReplacesLongDistance =
    longDistanceDiscountAbs > 0 && rawCashDiscount >= longDistanceDiscountAbs;
  const effectiveCashDiscount = Math.max(
    rawCashDiscount,
    longDistanceDiscountAbs
  );
  const cashSubtotal = Math.max(
    0,
    roundToCents(grossServiceTotal - effectiveCashDiscount + tollsTotal)
  );
  const cashGst = roundToCents(cashSubtotal * 0.1);
  const cashNetTotal = roundToCents(cashSubtotal + cashGst);

  const cashBreakdownNote = [
    longDistanceDiscountAbs > 0 && rawCashDiscount < longDistanceDiscountAbs
      ? `Long-dist. disc. (-$${longDistanceDiscountAbs.toFixed(2)}) applied`
      : cashReplacesLongDistance
        ? `${cashDiscountPercent}% off $${grossServiceTotal.toFixed(2)} (replaces long-dist. disc.)`
        : `${cashDiscountPercent}% off $${grossServiceTotal.toFixed(2)} service`,
    tollsTotal > 0 ? `+$${tollsTotal.toFixed(2)} tolls at cost` : null,
    `incl. $${cashGst.toFixed(2)} GST`,
  ]
    .filter(Boolean)
    .join(" · ");

  const activeServices = [
    input.isAfterHours ? "After Hours" : null,
    input.isRecovery ? "Winch Required" : null,
    input.isSpecialEquipment ? "Special Equipment" : null,
    input.isTolls ? "Tolls Included" : null,
  ].filter(Boolean) as string[];

  return {
    pricingItems,
    tollsTotal,
    longDistanceDiscountAbs,
    grossServiceTotal,
    subtotal,
    gst,
    standardTotal,
    cashDiscountPercent,
    cashReplacesLongDistance,
    effectiveCashDiscount,
    cashSubtotal,
    cashGst,
    cashNetTotal,
    cashBreakdownNote,
    activeServices,
  };
}

export function buildSmsEstimateHref(params: {
  pickupLabel?: string;
  dropoffLabel?: string;
  distanceKm: number;
  standardTotal: number;
  cashNetTotal: number;
  activeServices: string[];
}): string {
  const lines = [
    "Hi King Tilt and Tow, I'd like to book a tilt-tray transport.",
    params.pickupLabel ? `Pickup: ${params.pickupLabel}` : null,
    params.dropoffLabel ? `Drop-off: ${params.dropoffLabel}` : null,
    `Est. Distance: ${params.distanceKm.toFixed(1)} km`,
    params.activeServices.length > 0
      ? `Options: ${params.activeServices.join(", ")}`
      : "Options: Standard Tilt-Tray Load",
    `Website Estimate: $${params.standardTotal.toFixed(2)} incl. GST (Cash option: $${params.cashNetTotal.toFixed(2)})`,
    "Vehicle / Equipment:",
  ].filter(Boolean);

  return `sms:0401888869?&body=${encodeURIComponent(lines.join("\n"))}`;
}
