const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com");

if (!["http:", "https:"].includes(url.protocol)) {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
}

export const site = {
  name: "Haris",
  brand: "haris.",
  role: "Software Engineer",
  experienceLabel: "4+ Years Experience",
  description: "Freelance software developer in Lahore for frontend (React, Next.js), full-stack, Shopify and AI web apps. Hire Muhammad Haris for your next project.",
  url: url.origin,
  isConfigured: !["example.com", "localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
} as const;

/** Facts used for search-engine structured data and social cards. Keep in step with the resume. */
export const person = {
  fullName: "Muhammad Haris",
  alternateName: "Haris",
  jobTitle: "Software Engineer",
  worksFor: "BJS Soft Solutions",
  locality: "Lahore",
  region: "Punjab",
  country: "PK",
  countryName: "Pakistan",
  alumniOf: "University of the Punjab",
  image: "/images/haris-editorial-color-v2.webp",
  knowsAbout: ["React", "Next.js", "TypeScript", "Node.js", "Shopify", "NestJS", "Django", "GSAP", "Framer Motion", "MongoDB", "Chrome Extensions", "Frontend Development", "Software Development", "Shopify Development", "AI Application Development", "OpenAI API"],
} as const;
