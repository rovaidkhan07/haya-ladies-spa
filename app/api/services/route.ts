import { prisma } from "@/lib/db";
import { ok } from "@/lib/api";

export async function GET() {
  const categories = await prisma.serviceCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      services: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: { durations: { where: { active: true }, orderBy: { minutes: "asc" } } },
      },
    },
  });
  return ok(
    categories
      .filter((c) => c.services.length > 0)
      .map((c) => ({
        id: c.id, name: c.name, slug: c.slug,
        services: c.services.map((s) => ({
          id: s.id, name: s.name, slug: s.slug, shortDescription: s.shortDescription,
          description: s.description, benefits: JSON.parse(s.benefits || "[]"), featured: s.featured,
          atSpa: s.atSpa, atHome: s.atHome,
          durations: s.durations.map((d) => ({ minutes: d.minutes, pricePkr: d.pricePkr, wasPricePkr: d.wasPricePkr })),
        })),
      }))
  );
}
