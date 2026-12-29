type Shot = { src: string; alt: string };

export type Service = {
  slug: string;
  name: string;
  heading: string;
  title: string;
  description: string;
  summary: string;
  intro: string;
  /** Real project screenshots: the first leads the hero and homepage card, the second overlaps it. */
  shots: [Shot, Shot];
  deliverables: { title: string; text: string }[];
  stack: string[];
  work: { href: string; name: string; note: string; image: string }[];
  faq: { question: string; answer: string }[];
};

/** Asked about every service; shown after the questions specific to each one. */
export const commonFaq: Service["faq"] = [
  { question: "How much does a project cost?", answer: "It depends on the size of the work, so I price each project after hearing what you need. We agree the price before any work begins." },
  { question: "How long will it take?", answer: "A few changes to an existing site take far less time than a full build. Once I know the scope, we agree a timeline with you before I start." },
  { question: "Can you help after launch?", answer: "Yes. Fixes, updates and new features after launch can be part of the plan or a separate piece of work." },
];

export const services: Service[] = [
  {
    slug: "shopify-developer",
    name: "Shopify developer",
    heading: "Freelance Shopify developer in Lahore",
    title: "Freelance Shopify Developer in Lahore | Muhammad Haris",
    description: "Hire a freelance Shopify developer in Lahore for theme customisation, Liquid, bundle offers, gift cards and product pages. WooCommerce stores too.",
    summary: "Shopify theme customisation in Liquid, bundle offers, gift cards and product pages, plus WooCommerce stores.",
    intro: "I build and customise online stores that are easy to browse and easy for you to run, starting from a Shopify theme and shaping it around your brand and your main offer.",
    shots: [{ src: "/images/projects/lpgsundries/home.webp", alt: "LPG Sundries Shopify store home page" }, { src: "/images/projects/lpgsundries/product.webp", alt: "LPG Sundries product page with colour and size options" }],
    deliverables: [
      { title: "Theme customisation", text: "Liquid changes that turn a standard Shopify theme into your brand." },
      { title: "Offers that sell", text: "Bundles, side-by-side product comparisons and gift cards." },
      { title: "Store pages", text: "Product, collection and landing pages that are easy to browse on a phone." },
      { title: "WooCommerce", text: "Full stores on WordPress when that suits you better." },
    ],
    stack: ["Shopify", "Liquid", "Horizon theme", "WooCommerce", "WordPress"],
    work: [
      { href: "/work/lpgsundries", name: "LPG Sundries", note: "A customised Shopify Horizon store built around a hoodie and jogger bundle offer.", image: "/images/projects/lpgsundries/weights.webp" },
      { href: "/work/cutecloset", name: "Cute Closet", note: "A WooCommerce baby store for Pakistan with rupee pricing and WhatsApp ordering.", image: "/images/projects/cutecloset/home.webp" },
    ],
    faq: [
      { question: "Can you work on my existing Shopify store?", answer: "Yes. I can change your current theme, add sections or offers and tidy up product and collection pages." },
      { question: "Should I choose Shopify or WooCommerce?", answer: "Shopify is simpler to run because hosting and checkout are included. WooCommerce suits you if you already use WordPress or want more control. I work with both." },
      { question: "Will I be able to update the store myself?", answer: "Yes. Products, prices, images and text stay editable in your Shopify or WordPress admin." },
    ],
  },
  {
    slug: "frontend-developer",
    name: "Frontend developer",
    heading: "Freelance frontend developer: React and Next.js",
    title: "Freelance React & Next.js Frontend Developer in Lahore",
    description: "Freelance frontend developer in Lahore building fast React and Next.js interfaces from Figma, with TypeScript, GSAP and Framer Motion animation.",
    summary: "Fast, responsive interfaces in React, Next.js and TypeScript, built accurately from Figma with GSAP and Framer Motion animation.",
    intro: "I turn designs into responsive, pixel-accurate interfaces with React and Next.js, and pay close attention to interactions, animation and loading speed.",
    shots: [{ src: "/images/projects/himont/home.webp", alt: "Himont corporate website home page" }, { src: "/images/projects/creora/collection.webp", alt: "Creora featured art collection" }],
    deliverables: [
      { title: "Figma to code", text: "React or Next.js pages that match your design closely on every screen size." },
      { title: "Websites with a CMS", text: "Company sites and landing pages your team can edit." },
      { title: "Application interfaces", text: "Dashboards, forms and complex screens built from reusable components." },
      { title: "Motion", text: "Scroll and interaction animation with GSAP, Framer Motion and Lenis." },
    ],
    stack: ["React", "Next.js", "TypeScript", "Vue.js", "Tailwind CSS", "GSAP", "Framer Motion"],
    work: [
      { href: "/work/himont", name: "Himont", note: "A React website of 15+ pages for a pharmaceutical group, managed in Prismic CMS.", image: "/images/projects/himont/products.webp" },
      { href: "/work/creora", name: "Creora", note: "A Next.js gallery page built around GSAP scroll animation.", image: "/images/projects/creora/hero.webp" },
      { href: "/work/harrive", name: "Harrive", note: "A Next.js studio site that leads visitors to book a call.", image: "/images/projects/harrive/home.webp" },
    ],
    faq: [
      { question: "Can you build from my Figma file?", answer: "Yes. Much of my work is turning Figma designs into pixel-accurate interfaces, including the interactions and animations." },
      { question: "Can you work in our existing codebase?", answer: "Yes. I can add features, rebuild screens or improve responsiveness in an existing React, Next.js or Vue project." },
      { question: "Will I be able to edit the content myself?", answer: "Yes, if we include a CMS. Himont's website, for example, is managed in Prismic CMS." },
    ],
  },
  {
    slug: "full-stack-developer",
    name: "Software developer",
    heading: "Freelance full-stack software developer",
    title: "Freelance Full-Stack Software Developer in Lahore",
    description: "Freelance software developer in Lahore for SaaS products, dashboards and APIs with Next.js, Node.js, NestJS, Django, MongoDB and SQL databases.",
    summary: "SaaS products and dashboards with Node.js, NestJS, Django and MongoDB or SQL databases, from the API to the interface.",
    intro: "I build web applications end to end: the interface people use, the API behind it and the database that holds it together.",
    shots: [{ src: "/images/projects/cootle/insights.webp", alt: "Cootle insights dashboard with charts" }, { src: "/images/projects/cootle-api/swagger.webp", alt: "Cootle REST API documentation" }],
    deliverables: [
      { title: "SaaS products", text: "Accounts, roles and separate workspaces for each customer." },
      { title: "Dashboards", text: "Admin screens, reports and charts people can act on." },
      { title: "APIs", text: "REST APIs with authentication and clear documentation." },
      { title: "Next.js server features", text: "Server-side logic that connects your interface to your data." },
    ],
    stack: ["Next.js", "Node.js", "Express.js", "NestJS", "Django REST Framework", "MongoDB", "PostgreSQL", "MySQL"],
    work: [
      { href: "/work/cootle", name: "Cootle", note: "A multi-tenant platform that links design work to business objectives.", image: "/images/projects/cootle/value-mapping.webp" },
      { href: "/work/cootle-api", name: "Cootle API", note: "The Django REST API behind Cootle, with JWT authentication and WebSocket invitations.", image: "/images/projects/cootle-api/swagger.webp" },
      { href: "/work/assetilo-api", name: "Assetilo API", note: "A NestJS and TypeORM API for an asset management platform.", image: "/images/projects/assetilo-api/endpoints.webp" },
    ],
    faq: [
      { question: "Can you build both the frontend and the backend?", answer: "Yes. I work across React or Next.js interfaces and Node.js, NestJS or Django backends, so one person can take a feature from database to screen." },
      { question: "Can you take over or extend an existing application?", answer: "Yes. I start by reading the code and how it runs, then agree with you what to fix or build first." },
      { question: "Can you add logins, roles and team accounts?", answer: "Yes. I have worked on multi-tenant products with accounts, member invitations and JWT authentication." },
    ],
  },
  {
    slug: "ai-developer",
    name: "AI developer",
    heading: "Freelance AI web app developer",
    title: "Freelance AI Web App Developer in Lahore | OpenAI & Agents",
    description: "Freelance AI developer in Lahore adding OpenAI chat assistants, AI agents and automation to web apps and SaaS products built with Next.js and Node.js.",
    summary: "AI features inside web apps: AI agents, chat assistants built on OpenAI and tools that automate repetitive work.",
    intro: "I add practical AI features to web applications, where they answer questions about your data, flag what needs attention or remove repetitive work.",
    shots: [{ src: "/images/projects/assetilo/home.webp", alt: "Assetilo asset intelligence home page" }, { src: "/images/projects/assetilo/ask.webp", alt: "Assetilo assistant answering an operational question" }],
    deliverables: [
      { title: "Chat assistants", text: "Assistants built on the OpenAI API that answer questions about your data." },
      { title: "AI agents", text: "Agents that watch your records and flag what needs attention." },
      { title: "Content pipelines", text: "AI-assisted product data and content, ready for your catalogue." },
      { title: "The app around it", text: "The interface, accounts and API that make the AI feature usable." },
    ],
    stack: ["OpenAI API", "Next.js", "TypeScript", "Node.js", "NestJS"],
    work: [
      { href: "/work/assetilo", name: "Assetilo", note: "AI agents for asset health and compliance, plus an assistant that answers in plain language.", image: "/images/projects/assetilo/agents.webp" },
      { href: "/work/heylie", name: "Heylie", note: "A Hebrew-first store whose product data comes from an AI-assisted pipeline.", image: "/images/projects/heylie/storefront.webp" },
      { href: "/work/docuforge", name: "DocuForge", note: "A developer tool that reads source code and writes Markdown documentation.", image: "/images/projects/docuforge/landing.webp" },
    ],
    faq: [
      { question: "Can you add AI to my existing app?", answer: "Yes. A chat assistant, an agent or an automated step can usually be added to an existing web app through its API." },
      { question: "Do you train custom AI models?", answer: "My focus is building AI features into web products with existing models such as OpenAI's, not training models from scratch." },
      { question: "What happens to my data?", answer: "Text sent to an AI provider is processed under that provider's terms. We decide together what is sent, and API keys stay on the server." },
    ],
  },
  {
    slug: "chrome-extension-developer",
    name: "Chrome extension developer",
    heading: "Freelance Chrome extension developer",
    title: "Freelance Chrome Extension Developer (Manifest V3)",
    description: "Freelance Chrome extension developer: Manifest V3, side panels, content scripts and Chrome Web Store publishing, from a developer in Lahore.",
    summary: "Manifest V3 extensions with side panels and content scripts, taken through to Chrome Web Store publishing.",
    intro: "I build browser extensions that bring your tool into the pages people already work in, and prepare them for the Chrome Web Store.",
    shots: [{ src: "/images/projects/swiftboard/snippets.webp", alt: "SwiftBoard snippets panel open over Gmail" }, { src: "/images/projects/swiftboard/compose.webp", alt: "SwiftBoard inserting a snippet into an email" }],
    deliverables: [
      { title: "Manifest V3 extensions", text: "Built on Chrome's current extension platform." },
      { title: "Side panels", text: "A full interface next to the page, with keyboard shortcuts." },
      { title: "Works inside pages", text: "Content scripts that handle inputs and rich-text editors." },
      { title: "Store publishing", text: "Prepared and submitted to the Chrome Web Store." },
    ],
    stack: ["JavaScript", "Manifest V3", "Side Panel API", "Content Scripts", "Extension Messaging"],
    work: [{ href: "/work/swiftboard", name: "SwiftBoard", note: "A published side panel extension that inserts saved snippets, links and media into any page.", image: "/images/projects/swiftboard/compose.webp" }],
    faq: [
      { question: "Have you published an extension?", answer: "Yes. SwiftBoard is published on the Chrome Web Store." },
      { question: "Can you update an old Manifest V2 extension?", answer: "Yes. Chrome has moved to Manifest V3, so older extensions need their background code and permissions updated." },
      { question: "Will it work in Microsoft Edge and other browsers?", answer: "Edge, Brave and other Chromium browsers run most Chrome extensions with few or no changes. Firefox and Safari need extra work." },
    ],
  },
];

export const servicePath = (slug: string) => `/services/${slug}`;

export const processSteps = [
  { title: "Tell me the idea", text: "Send a short message with what you want to build, plus any designs, links or deadlines." },
  { title: "Agree the plan", text: "We settle the scope, timeline and price before any work begins." },
  { title: "Build and launch", text: "I build it, you review it, and we put it live once you are happy." },
];
