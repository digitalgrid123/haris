import type { NextRequest } from "next/server";
import { deletePost, savePost } from "@/server/services/blog-write";

type Context = { params: Promise<{ slug: string }> };
export async function PUT(request: NextRequest, { params }: Context) { return savePost(request, (await params).slug); }
export async function DELETE(request: NextRequest, { params }: Context) { return deletePost(request, (await params).slug); }
