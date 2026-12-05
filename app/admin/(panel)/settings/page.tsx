import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Stub from "@/components/admin/Stub";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") redirect("/admin");
  const settings = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  return (
    <Stub title="Settings" phase="Phase 2 (editable settings forms)">
      <div className="bg-white rounded-2xl card-shadow overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead><tr className="text-left text-muted border-b border-black/5"><th className="p-4">Setting</th><th className="p-4">Current value</th></tr></thead>
          <tbody>
            {settings.map((s) => (
              <tr key={s.key} className="border-b border-black/5 last:border-0">
                <td className="p-4 font-medium">{s.key}</td>
                <td className="p-4 text-muted">{s.value === "" ? <em>(empty — placeholder)</em> : s.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Stub>
  );
}
