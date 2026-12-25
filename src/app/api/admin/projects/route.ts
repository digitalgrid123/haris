import { getAdminSession } from "@/server/auth/admin";
import { getPublishedProjects } from "@/server/services/projects";

export async function GET() {
  if (!(await getAdminSession())) return Response.json({ message: "Please sign in again." }, { status: 401 });
  const projects = await getPublishedProjects(false, true);
  return Response.json(projects.map(({ id, name, category }) => ({ id, name, category })), {
    headers: { "Cache-Control": "no-store" },
  });
}
