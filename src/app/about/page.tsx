import { AboutView } from "@/components/pages/AboutView";
import { getPageContent } from "@/server/services/page-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("about")).seo, "/about"); }
export default async function Page() { return <AboutView content={await getPageContent("about")} />; }
