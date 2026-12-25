import { buildLlmsText, llmsResponse } from "@/server/seo/llms";

export const revalidate = 3600;
export async function GET() { return llmsResponse(await buildLlmsText(false)); }
