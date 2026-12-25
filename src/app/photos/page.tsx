import { PhotosView } from "@/components/pages/PhotosView";
import { getPageContent } from "@/server/services/page-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("photos")).seo, "/photos"); }
export default async function Page() { return <PhotosView content={await getPageContent("photos")} />; }
