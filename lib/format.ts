const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "just now", "5 minutes ago", "yesterday", "Dec 3", "Dec 3, 2025". */
export function formatRelative(iso: string, now = Date.now()): string {
  const seconds = Math.round((Date.parse(iso) - now) / 1000); // negative = past
  const elapsed = Math.abs(seconds);

  if (elapsed < 45) return "just now";
  if (elapsed < HOUR) return relative.format(Math.round(seconds / MINUTE), "minute");
  if (elapsed < DAY) return relative.format(Math.round(seconds / HOUR), "hour");
  if (elapsed < 7 * DAY) return relative.format(Math.round(seconds / DAY), "day");

  const date = new Date(iso);
  return (date.getFullYear() === new Date(now).getFullYear() ? shortDate : longDate).format(date);
}
