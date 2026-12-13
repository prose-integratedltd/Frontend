const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const toDate = (value: string): Date | null => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** "12 Nov". Falls back to the raw string when it is not a parseable date. */
export const formatShortDate = (
  value?: string | null,
  fallback = "",
): string => {
  if (!value) return fallback;
  const d = toDate(value);
  if (!d) return value;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    ...(DATE_ONLY.test(value) ? { timeZone: "UTC" } : {}),
  }).format(d);
};

/** "12 Nov, 14:30" (or "12 Nov 2026" for date-only values). */
export const formatDateTime = (value?: string | null, fallback = ""): string => {
  if (!value) return fallback;
  const d = toDate(value);
  if (!d) return value;
  if (DATE_ONLY.test(value)) {
    return new Intl.DateTimeFormat(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(d);
  }
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export const formatNumber = (value: number): string =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

export const formatCompact = (value: number): string =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

export const formatCurrency = (value: number, currency: string): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${formatNumber(value)}`;
  }
};

/** SEA_CLEARING -> "Sea clearing" */
export const humanize = (value: string): string => {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
