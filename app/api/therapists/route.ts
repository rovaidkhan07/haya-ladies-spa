import { prisma } from "@/lib/db";
import { ok } from "@/lib/api";

export async function GET() {
  const therapists = await prisma.therapist.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, photoUrl: true, bio: true, specialties: true },
  });
  return ok(therapists.map((t) => ({ ...t, specialties: JSON.parse(t.specialties || "[]") })));
}
