import { WorkView } from "@/components/pages/WorkView";
import { getPageContent } from "@/server/services/page-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("work")).seo, "/work"); }
export default async function Page() { return <WorkView content={await getPageContent("work")} />; }
