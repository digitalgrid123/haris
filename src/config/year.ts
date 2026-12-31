/** The year in Pakistan. Servers run on UTC, where the new year starts five hours later. */
export const currentYear = (now = new Date()) => Number(new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Karachi" }).format(now));

/** Saved texts such as "© 2026 Haris" or "2023–2026" always show the current year: the last year in the text is moved forward. */
export function withCurrentYear(text: string, year = currentYear()) {
  return text.replace(/\b20\d{2}\b(?!.*\b20\d{2}\b)/, (found) => String(Math.max(Number(found), year)));
}
