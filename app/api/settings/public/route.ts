import { ok } from "@/lib/api";
import { getPublicSettings } from "@/lib/settings";

export async function GET() {
  return ok(await getPublicSettings());
}
