import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { normaliseMobile } from "@/lib/format";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: z.string().trim().min(10).max(16),
  message: z.string().max(1000).optional().default(""),
  type: z.enum(["contact", "membership_enquiry", "callback"]).default("contact"),
  planInterest: z.string().max(80).optional(),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION", "Please check your details and try again.");
  if (parsed.data.website) return ok({ received: true }); // honeypot: silently accept bots
  const mobile = normaliseMobile(parsed.data.mobile);
  if (!mobile) return fail("VALIDATION", "Please enter a valid Pakistani mobile number.");
  const lead = await prisma.lead.create({
    data: {
      name: parsed.data.name, mobile, type: parsed.data.type,
      planInterest: parsed.data.planInterest, message: parsed.data.message ?? "",
    },
  });
  return ok({ id: lead.id }, 201);
}
