/** Saved texts such as "© 2026 Haris" or "2023–2026" always show the current year: the last year in the text is moved forward. */
export function withCurrentYear(text: string, year = new Date().getFullYear()) {
  return text.replace(/\b20\d{2}\b(?!.*\b20\d{2}\b)/, (found) => String(Math.max(Number(found), year)));
}
