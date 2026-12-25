export const projectSlugs: Record<string, string> = {
  orbit: "orbit-productivity-dashboard",
  studio: "studio-creative-booking-website",
  careboard: "careboard-healthcare-portal",
  supply: "supply-ecommerce-storefront",
  canvas: "canvas-creative-agency-website",
  ledger: "ledger-personal-finance-app",
  table: "table-meal-ordering-website",
  launchpad: "launchpad-developer-tool-website",
};

export function projectSlug(id: string) {
  return Object.hasOwn(projectSlugs, id) ? projectSlugs[id] : id;
}
