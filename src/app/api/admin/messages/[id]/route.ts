import { ObjectId } from "mongodb";
import type { NextRequest } from "next/server";
import { getAdminSession } from "@/server/auth/admin";
import {
  adminResponse,
  readAdminBody,
  sameOrigin,
} from "@/server/auth/request";
import { getDatabase } from "@/server/db/mongodb";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

async function updateMessage(
  request: NextRequest,
  context: Context,
  remove: boolean,
) {
  if (!sameOrigin(request))
    return adminResponse("Invalid request origin.", 403);
  try {
    if (!(await getAdminSession()))
      return adminResponse("Please sign in again.", 401);
    const { id } = await context.params;
    if (!/^[a-f0-9]{24}$/i.test(id))
      return adminResponse("Message not found.", 404);
    const input = await readAdminBody(request);
    if (
      !input ||
      (remove
        ? input.confirm !== true
        : input.status !== "read" && input.status !== "unread")
    )
      return adminResponse("Invalid message action.", 400);
    const collection = (await getDatabase()).collection("contact_messages");
    if (remove) {
      const result = await collection.deleteOne({ _id: new ObjectId(id) });
      return adminResponse(
        result.deletedCount ? "Message deleted." : "Message not found.",
        result.deletedCount ? 200 : 404,
      );
    }
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: input.status } },
    );
    return adminResponse(
      result.matchedCount ? "Message updated." : "Message not found.",
      result.matchedCount ? 200 : 404,
    );
  } catch {
    return adminResponse(
      "The action could not be completed. Please try again.",
      503,
    );
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  return updateMessage(request, context, false);
}
export async function DELETE(request: NextRequest, context: Context) {
  return updateMessage(request, context, true);
}
