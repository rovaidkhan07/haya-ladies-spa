import { prisma } from "./db";
import { DEFAULT_SETTINGS } from "./site-config";

export async function getSettings(): Promise<Record<string, string>> {
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  try {
    const rows = await prisma.setting.findMany();
    for (const r of rows) out[r.key] = r.value;
  } catch {
    // Defaults keep pre-rendering and public layout rendering safe without a build-time DB binding.
  }
  return out;
}

export async function getSetting(key: string): Promise<string> {
  try {
    const row = await prisma.setting.findUnique({ where: { key } });
    return row?.value ?? DEFAULT_SETTINGS[key] ?? "";
  } catch {
    return DEFAULT_SETTINGS[key] ?? "";
  }
}

/** Public-safe subset only — never expose internal settings. */
export async function getPublicSettings() {
  const s = await getSettings();
  return {
    name: s.spa_name,
    domain: s.domain,
    cityLabel: s.city_label,
    whatsapp: s.whatsapp_number,
    phone: s.phone_number,
    address: s.address,
    mapLink: s.map_link,
    instagramUrl: s.instagram_url,
    facebookUrl: s.facebook_url,
    taxNote: s.tax_note,
  };
}

export function waLink(number: string, text: string): string | null {
  if (!number || number.includes("[")) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
