const DAY_RATE_TYPES = new Set([
  "day",
  "day_rate",
  "day-rate",
  "day_stay",
  "day-stay",
  "daystay",
  "day_stay_rate",
]);

const NIGHT_RATE_TYPES = new Set([
  "night",
  "night_rate",
  "night-rate",
  "night_stay",
  "night-stay",
  "nightstay",
  "night_stay_rate",
]);

const HOURLY_RATE_TYPES = new Set([
  "hourly",
  "hourly_rate",
  "hourly-rate",
  "hour",
]);

// Hourly rate slots. Filled slots must be continuous up to 6 Hours:
// starting at slot N requires N ... 6 to all be filled, while slots
// before N stay optional.
export const HOUR_RATE_SLOTS = [1, 2, 3, 4, 5, 6];
export const LAST_HOUR_SLOT = HOUR_RATE_SLOTS[HOUR_RATE_SLOTS.length - 1];

export function isEmptyRate(value) {
  return value === undefined || value === null || value === "";
}

export const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hours = Math.floor(index / 2);
  const minutes = index % 2 === 0 ? "00" : "30";
  const value = `${String(hours).padStart(2, "0")}:${minutes}`;
  return { value, label: formatTimeLabel(value) };
});

export function formatTimeLabel(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return "";
  const [hourStr, minuteStr = "00"] = hhmm.split(":");
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return hhmm;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minuteStr.padStart(2, "0")} ${suffix}`;
}

export function formatMoney(amount, currency = "MMK") {
  if (amount == null || amount === "") return "";
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return `${currency} ${amount}`;
  return `${currency} ${numeric.toLocaleString()}`;
}

const toMinutes = (hhmm) => {
  const [hours, minutes] = String(hhmm || "00:00")
    .split(":")
    .map((part) => Number(part) || 0);
  return hours * 60 + minutes;
};

const toSegments = (start, end) => {
  const startMinutes = toMinutes(start);
  const endMinutes = toMinutes(end);
  if (endMinutes <= startMinutes) {
    return [
      [startMinutes, 24 * 60],
      [0, endMinutes],
    ];
  }
  return [[startMinutes, endMinutes]];
};

const segmentsOverlap = (left, right) => left[0] < right[1] && right[0] < left[1];

export function timesOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  const left = toSegments(startA, endA);
  const right = toSegments(startB, endB);
  return left.some((a) => right.some((b) => segmentsOverlap(a, b)));
}

const normalizeType = (rate) =>
  String(
    rate?.rate_type ||
      rate?.type ||
      rate?.kind ||
      rate?.stay_type ||
      rate?.category ||
      "",
  )
    .toLowerCase()
    .replace(/\s+/g, "_");

const pickNamedRate = (pkg, keys) => {
  for (const key of keys) {
    if (pkg?.[key] && typeof pkg[key] === "object" && !Array.isArray(pkg[key])) {
      return pkg[key];
    }
  }
  return null;
};

const findInRates = (pkg, typeSet) => {
  const rates = Array.isArray(pkg?.rates) ? pkg.rates : [];
  return rates.find((rate) => typeSet.has(normalizeType(rate))) || null;
};

export function getDayRate(pkg) {
  return (
    pickNamedRate(pkg, ["day_rate", "dayRate", "day_stay_rate"]) ||
    findInRates(pkg, DAY_RATE_TYPES)
  );
}

export function getNightRate(pkg) {
  return (
    pickNamedRate(pkg, ["night_rate", "nightRate", "night_stay_rate"]) ||
    findInRates(pkg, NIGHT_RATE_TYPES)
  );
}

export function getHourlyRate(pkg) {
  return (
    pickNamedRate(pkg, ["hourly_rate", "hourlyRate"]) ||
    findInRates(pkg, HOURLY_RATE_TYPES)
  );
}

// A package can hold several hourly rates, so always work with a list.
export function getHourlyRatesList(pkg) {
  if (Array.isArray(pkg?.hourly_rates)) return pkg.hourly_rates;

  const matched = (Array.isArray(pkg?.rates) ? pkg.rates : []).filter((rate) =>
    HOURLY_RATE_TYPES.has(normalizeType(rate)),
  );
  if (matched.length > 0) return matched;

  const single = getHourlyRate(pkg);
  return single ? [single] : [];
}

export function getRoomTypes(pkg) {
  const roomTypes = pkg?.room_types || pkg?.roomTypes || [];
  return Array.isArray(roomTypes) ? roomTypes : [];
}

// GET /hourly-rates/ can answer with an array, a paginated object or a
// single nested object - always normalize it to a list.
export function extractRateList(payload) {
  if (!payload) return [];
  const data = payload?.data ?? payload;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  if (data && typeof data === "object") return [data];
  return [];
}

export function extractRatePayload(payload) {
  if (!payload) return null;
  const data = payload?.data ?? payload;
  if (Array.isArray(data)) return data[0] || null;
  if (data?.data && !Array.isArray(data.data) && typeof data.data === "object") {
    return data.data;
  }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (
      data.start_time != null ||
      data.price != null ||
      data.id != null ||
      data.breakfast_included != null ||
      data.available_24_hours != null ||
      Array.isArray(data.prices)
    ) {
      return data;
    }
  }
  return null;
}

export function apiErrorMessage(payload, fallback = "Something went wrong") {
  if (!payload) return fallback;
  if (typeof payload === "string") return payload;
  if (Array.isArray(payload)) return payload.filter(Boolean).join(", ") || fallback;
  return (
    payload.detail ||
    payload.message ||
    payload.error ||
    (typeof payload.non_field_errors === "string"
      ? payload.non_field_errors
      : Array.isArray(payload.non_field_errors)
        ? payload.non_field_errors.join(", ")
        : null) ||
    fallback
  );
}
