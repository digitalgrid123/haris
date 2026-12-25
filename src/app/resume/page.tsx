import { ResumeView } from "@/components/pages/ResumeView";
import { getPageContent } from "@/server/services/page-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("resume")).seo, "/resume"); }
export default async function Page() { return <ResumeView content={await getPageContent("resume")} />; }
