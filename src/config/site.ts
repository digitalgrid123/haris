const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com");

if (!["http:", "https:"].includes(url.protocol)) {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
}

export const site = {
  name: "Haris",
  brand: "haris.",
  role: "Software Engineer",
  experienceLabel: "5 Years Experience",
  description: "Haris — Software Engineer. A place for the things I build and what I learn along the way.",
  url: url.origin,
  isConfigured: !["example.com", "localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
  socialProfiles: {},
} as const;
