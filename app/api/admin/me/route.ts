import { fail, ok } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("UNAUTHORIZED", "Not signed in.", 401);
  return ok(user);
}
