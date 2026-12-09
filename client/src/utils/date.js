const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Turns a stored date such as "2026-12-09T00:00:00.000Z" into "9 Dec 2026".
// The first 10 characters are read as text, so no timezone shift can occur.
export function formatDate(value) {
  if (!value) {
    return "";
  }

  const [year, month, day] = value.slice(0, 10).split("-");
  const monthName = MONTHS[Number(month) - 1];

  if (!year || !monthName || !day) {
    return "";
  }

  return `${Number(day)} ${monthName} ${year}`;
}

// Today's date from the browser's local clock, as YYYY-MM-DD.
// toISOString() is not used because it returns the UTC date.
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}