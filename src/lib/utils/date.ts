const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function parseIsoDate(value: string) {
  if (!ISO_DATE.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addDays(isoDate: string, days: number) {
  const date = parseIsoDate(isoDate);
  if (!date) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }

  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export function currentReleaseWeek(today = new Date()) {
  const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const day = date.getUTCDay();
  const daysSinceWednesday = (day - 3 + 7) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceWednesday);
  return toIsoDate(date);
}

export function normalizeReleaseWeek(isoDate: string) {
  const date = parseIsoDate(isoDate);
  if (!date) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }

  const day = date.getUTCDay();
  const daysSinceWednesday = (day - 3 + 7) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceWednesday);
  return toIsoDate(date);
}

export function formatDisplayDate(isoDate: string) {
  const date = parseIsoDate(isoDate);
  if (!date) {
    return isoDate;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

export function weekLabel(isoDate: string) {
  const date = parseIsoDate(isoDate);
  if (!date) {
    return isoDate;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  }).format(date);
}
