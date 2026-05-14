/**
 * dateHelpers.js — Utility functions for date formatting and calendar math.
 */

export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export const DAYS_SHORT = ["SUN","MON","TUE","WED","THU","FRI","SAT"];

/**
 * Returns the number of days in a given month (1-indexed).
 */
export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * Returns the weekday index (0=Sun) of the first day of a month.
 */
export function firstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay();
}

/**
 * Returns an array of Date objects for a full calendar month grid
 * (including leading/trailing days from adjacent months).
 */
export function buildMonthGrid(year, month) {
  const first = firstDayOfMonth(year, month);
  const total = daysInMonth(year, month);
  const cells = [];

  // Leading days from previous month
  const prevTotal = daysInMonth(year, month - 1 === 0 ? 12 : month - 1);
  for (let i = first - 1; i >= 0; i--) {
    cells.push({ day: prevTotal - i, currentMonth: false, date: null });
  }

  // Current month days
  for (let d = 1; d <= total; d++) {
    cells.push({
      day: d,
      currentMonth: true,
      date: new Date(year, month - 1, d),
    });
  }

  // Trailing days to fill the grid (6 rows × 7 cols = 42 cells max)
  let trailing = 1;
  while (cells.length % 7 !== 0 || cells.length < 35) {
    cells.push({ day: trailing++, currentMonth: false, date: null });
  }

  return cells;
}

/**
 * Returns the 7 dates for a week containing a given date.
 * weekStart = 0 (Sunday).
 */
export function buildWeekDays(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay()); // go to Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    return day;
  });
}

/**
 * Formats a Date as "YYYY-MM-DD" for comparison with API date strings.
 */
export function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns true if two dates are the same calendar day.
 */
export function isSameDay(a, b) {
  return toISODate(a) === toISODate(b);
}

/**
 * Formats a Date for display, e.g. "March 9, 2026".
 */
export function formatDisplay(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/**
 * Returns "X days ago" / "X years ago" relative label.
 */
export function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s} seconds ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m !== 1 ? "s" : ""} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h !== 1 ? "s" : ""} ago`;
  const day = Math.floor(h / 24);
  if (day < 365) return `${day} day${day !== 1 ? "s" : ""} ago`;
  const yr = Math.floor(day / 365);
  return `${yr} year${yr !== 1 ? "s" : ""} ago`;
}

/**
 * Formats a full ISO datetime to "DayName, DD Month YYYY, h:mm AM/PM (X ago)"
 */
export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  const date = d.toLocaleDateString("en-US", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${date}, ${time} (${timeAgo(isoString)})`;
}
