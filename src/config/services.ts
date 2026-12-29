export type Service = {
  slug: string;
  name: string;
  heading: string;
  title: string;
  description: string;
  summary: string;
  intro: string;
  deliverables: string[];
  stack: string[];
  work: { href: string; name: string; note: string }[];
  faq: { question: string; answer: string }[];
};

const location = { question: "Where are you based, and do you work remotely?", answer: "I am based in Lahore, Pakistan, and work with clients in Pakistan and remotely." };
const start = { question: "How do we start a project?", answer: "Send a short message through the contact form with what you want to build, any designs or links you have and your ideal timeline. We agree the scope and price before work begins." };

export const services: Service[] = [
  {
    slug: "shopify-developer",
    name: "Shopify developer",
    heading: "Freelance Shopify developer in Lahore",
    title: "Freelance Shopify Developer in Lahore | Muhammad Haris",
    description: "Hire a freelance Shopify developer in Lahore for theme customisation, Liquid, bundle offers, gift cards and product pages. WooCommerce stores too.",
    summary: "Shopify theme customisation in Liquid, bundle offers, gift cards and product pages, plus WooCommerce stores.",
    intro: "I build and customise online stores that are easy to browse and easy for you to run, starting from a Shopify theme and shaping it around your brand and your main offer.",
    deliverables: ["Theme customisation in Liquid to match your brand", "Bundle offers, variant comparisons and gift cards", "Product, collection and landing pages", "WooCommerce stores when WordPress suits you better"],
    stack: ["Shopify", "Liquid", "Horizon theme", "WooCommerce", "WordPress"],
    work: [
      { href: "/work/lpgsundries", name: "LPG Sundries", note: "A customised Shopify Horizon store built around a hoodie and jogger bundle offer." },
      { href: "/work/cutecloset", name: "Cute Closet", note: "A WooCommerce baby store for Pakistan with rupee pricing and WhatsApp ordering." },
    ],
    faq: [{ question: "Can you work on my existing Shopify store?", answer: "Yes. I can change an existing theme, add sections or offers and tidy up product and collection pages." }, location, start],
  },
  {
    slug: "frontend-developer",
    name: "Frontend developer",
    heading: "Freelance frontend developer: React and Next.js",
    title: "Freelance React & Next.js Frontend Developer in Lahore",
    description: "Freelance frontend developer in Lahore building fast React and Next.js interfaces from Figma, with TypeScript, GSAP and Framer Motion animation.",
    summary: "Fast, responsive interfaces in React, Next.js and TypeScript, built accurately from Figma with GSAP and Framer Motion animation.",
    intro: "I turn designs into responsive, pixel-accurate interfaces with React and Next.js, and pay close attention to interactions, animation and loading speed.",
    deliverables: ["Figma to React or Next.js, matched closely across screen sizes", "Landing pages and company websites with CMS integration", "Dashboards and complex application interfaces", "Scroll and interaction animation with GSAP, Framer Motion and Lenis"],
    stack: ["React", "Next.js", "TypeScript", "Vue.js", "Tailwind CSS", "GSAP", "Framer Motion"],
    work: [
      { href: "/work/himont", name: "Himont", note: "A React website of 15+ pages for a pharmaceutical group, managed in Prismic CMS." },
      { href: "/work/creora", name: "Creora", note: "A Next.js gallery page built around GSAP scroll animation." },
      { href: "/work/harrive", name: "Harrive", note: "A Next.js studio site that leads visitors to book a call." },
    ],
    faq: [{ question: "Can you build from my Figma file?", answer: "Yes. Much of my work is turning Figma designs into pixel-accurate interfaces, including the interactions and animations." }, location, start],
  },
  {
    slug: "full-stack-developer",
    name: "Software developer",
    heading: "Freelance full-stack software developer",
    title: "Freelance Full-Stack Software Developer in Lahore",
    description: "Freelance software developer in Lahore for SaaS products, dashboards and APIs with Next.js, Node.js, NestJS, Django, MongoDB and SQL databases.",
    summary: "SaaS products and dashboards with Node.js, NestJS, Django and MongoDB or SQL databases, from the API to the interface.",
    intro: "I build web applications end to end: the interface people use, the API behind it and the database that holds it together.",
    deliverables: ["SaaS products with accounts, roles and multi-tenant workspaces", "Admin dashboards, reporting and charts", "REST APIs with authentication and documentation", "Server-side features inside Next.js"],
    stack: ["Next.js", "Node.js", "Express.js", "NestJS", "Django REST Framework", "MongoDB", "PostgreSQL", "MySQL"],
    work: [
      { href: "/work/cootle", name: "Cootle", note: "A multi-tenant platform that links design work to business objectives." },
      { href: "/work/cootle-api", name: "Cootle API", note: "The Django REST API behind Cootle, with JWT authentication and WebSocket invitations." },
      { href: "/work/assetilo-api", name: "Assetilo API", note: "A NestJS and TypeORM API for an asset management platform." },
    ],
    faq: [{ question: "Can you build both the frontend and the backend?", answer: "Yes. I work across React or Next.js interfaces and Node.js, NestJS or Django backends, so one person can take a feature from database to screen." }, location, start],
  },
  {
    slug: "ai-developer",
    name: "AI developer",
    heading: "Freelance AI web app developer",
    title: "Freelance AI Web App Developer in Lahore | OpenAI & Agents",
    description: "Freelance AI developer in Lahore adding OpenAI chat assistants, AI agents and automation to web apps and SaaS products built with Next.js and Node.js.",
    summary: "AI features inside web apps: AI agents, chat assistants built on OpenAI and tools that automate repetitive work.",
    intro: "I add practical AI features to web applications, where they answer questions about your data, flag what needs attention or remove repetitive work.",
    deliverables: ["Chat assistants built on the OpenAI API", "AI agents that monitor records and flag issues", "AI-assisted content and catalogue pipelines", "The web application around the AI feature"],
    stack: ["OpenAI API", "Next.js", "TypeScript", "Node.js", "NestJS"],
    work: [
      { href: "/work/assetilo", name: "Assetilo", note: "AI agents for asset health and compliance, plus an assistant that answers in plain language." },
      { href: "/work/heylie", name: "Heylie", note: "A Hebrew-first store whose product data comes from an AI-assisted pipeline." },
      { href: "/work/docuforge", name: "DocuForge", note: "A developer tool that reads source code and writes Markdown documentation." },
    ],
    faq: [{ question: "Do you train custom AI models?", answer: "My focus is building AI features into web products with existing models such as OpenAI's, not training models from scratch." }, location, start],
  },
  {
    slug: "chrome-extension-developer",
    name: "Chrome extension developer",
    heading: "Freelance Chrome extension developer",
    title: "Freelance Chrome Extension Developer (Manifest V3)",
    description: "Freelance Chrome extension developer: Manifest V3, side panels, content scripts and Chrome Web Store publishing, from a developer in Lahore.",
    summary: "Manifest V3 extensions with side panels and content scripts, taken through to Chrome Web Store publishing.",
    intro: "I build browser extensions that bring your tool into the pages people already work in, and prepare them for the Chrome Web Store.",
    deliverables: ["Manifest V3 extensions", "Side panel interfaces and keyboard shortcuts", "Content scripts that work with inputs and rich-text editors", "Chrome Web Store publishing"],
    stack: ["JavaScript", "Manifest V3", "Side Panel API", "Content Scripts", "Extension Messaging"],
    work: [{ href: "/work/swiftboard", name: "SwiftBoard", note: "A published side panel extension that inserts saved snippets, links and media into any page." }],
    faq: [{ question: "Have you published an extension?", answer: "Yes. SwiftBoard is published on the Chrome Web Store." }, location, start],
  },
];

export const servicePath = (slug: string) => `/services/${slug}`;
