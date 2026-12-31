import { renderArticleCard } from "@/server/og/card";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const alt = "Notes on AI and the web, the blog of Muhammad Haris";
export const revalidate = 86400;
export default function Image() { return renderArticleCard({ title: "Notes on AI and the web", eyebrow: "Blog" }); }
