import type { NextRequest } from "next/server";
import { writeContent } from "@/server/services/content-write";

export const runtime = "nodejs";

export async function PUT(request: NextRequest) { return writeContent(request, "homepage"); }
