import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import Stub from "@/components/admin/Stub";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") redirect("/admin");
  return <Stub title="Reports" phase="Phase 6 (revenue reports and CSV exports)" />;
}
