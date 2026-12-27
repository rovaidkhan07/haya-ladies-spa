// Haya Ladies Spa — seed script.
// Creates: settings (placeholder defaults), business hours, categories,
// services + durations (mega prompt Section 7), membership plans (Section 8),
// sample rooms, generic sample therapists, FAQs, content blocks, and the
// first Admin user from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
// Idempotent: safe to re-run; never resets an existing admin's password.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SETTINGS = {
  spa_name: "Haya Ladies Spa",
  domain: "hayaspa.pk",
  city_label: "Islamabad · Rawalpindi",
  whatsapp_number: "923425944150",
  phone_number: "",
  address: "",
  map_link: "",
  instagram_url: "https://instagram.com/hayaspa.isb",
  facebook_url: "",
  booking_code_prefix: "HYA",
  slot_interval_minutes: "30",
  buffer_minutes: "10",
  booking_window_days: "14",
  booking_window_days_royal: "30",
  cancellation_threshold_hours: "3",
  credit_value_pkr: "6999",
  maintenance_mode: "false",
  meta_pixel_id: "",
  ga4_id: "",
  tax_note: "All prices are inclusive of taxes.",
  whatsapp_template_confirmation:
    "Assalam-o-Alaikum {name}, your booking {booking_id} for {service} on {date} at {time} at Haya Ladies Spa is confirmed. Please arrive 10 minutes early.",
  whatsapp_template_reminder:
    "Assalam-o-Alaikum {name}, a gentle reminder of your appointment {booking_id} ({service}) tomorrow at {time}. We look forward to welcoming you.",
};

// [name, short, description, benefits[], durations[[minutes, price, wasPrice|null]], featured]
const CATALOGUE = [
  {
    name: "Massage Therapies",
    slug: "massage-therapies",
    services: [
      ["Swedish / Full Body Massage", "Gentle, flowing full-body relaxation massage.",
        "A calm, flowing massage using long, gentle strokes to help you unwind from head to toe.",
        ["Helps you relax deeply", "Eases everyday tension", "Improves sleep quality", "Gentle pressure, ideal for first visits"],
        [[30, 3999, null], [60, 6999, null], [90, 9499, null]], true],
      ["Deep Tissue Massage", "Slow, firm pressure for stubborn tension.",
        "A focused massage with slow, firm pressure that works into deeper layers of muscle tension.",
        ["Targets stubborn knots", "Eases back and shoulder tightness", "Ideal after long working weeks"],
        [[60, 7499, null], [90, 9999, null]], false],
      ["Aromatherapy Massage", "Relaxing massage with calming essential oils.",
        "A soothing massage paired with carefully chosen essential oils for a deeply calming experience.",
        ["Calming essential oils", "Helps quiet a busy mind", "Leaves skin soft and nourished"],
        [[60, 7499, null], [90, 9999, null]], false],
      ["Hot Stone Massage", "Warm smooth stones for deep, gentle warmth.",
        "Smooth heated stones are placed and glided over the body, bringing warmth deep into tired muscles.",
        ["Deep, comforting warmth", "Helps release held tension", "Deeply restful experience"],
        [[60, 8499, null], [90, 10999, null]], false],
      ["Balinese Massage", "Aromatic, rhythmic full-body ritual.",
        "A traditional Balinese ritual combining gentle stretching, acupressure and flowing strokes.",
        ["Full-body ritual", "Rhythmic, restorative strokes", "Aromatic oils throughout"],
        [[60, 7499, null]], false],
      ["Head, Neck & Shoulder", "Focused relief for screen-tired shoulders.",
        "A focused treatment for the areas that carry the day's stress — head, neck and shoulders.",
        ["Eases screen-time stiffness", "Relieves tension headaches feel", "Perfect short reset"],
        [[30, 2999, null]], false],
      ["Foot Reflexology", "Pressure-point foot treatment to rebalance.",
        "A pressure-point foot treatment based on reflex zones, finished with a soothing lower-leg massage.",
        ["Relieves tired, heavy feet", "Deeply grounding", "Gentle and restorative"],
        [[30, 2499, null], [45, 3499, null]], false],
    ],
  },
  {
    name: "Hammam & Body Rituals",
    slug: "hammam-body-rituals",
    services: [
      ["Moroccan Hammam", "Traditional steam, soap and exfoliation ritual.",
        "A traditional Moroccan cleansing ritual with steam, black soap and a full-body exfoliation.",
        ["Deep full-body cleanse", "Removes dull, dry skin", "Leaves skin silky smooth"],
        [[60, 9999, null]], true],
      ["Hammam + Scrub Ritual", "The full hammam with an extended body scrub.",
        "Our complete hammam ritual with an extended mineral scrub and nourishing body wrap.",
        ["Complete cleansing ritual", "Extended exfoliation", "Nourishing finish"],
        [[90, 14999, null]], false],
      ["Body Scrub & Polish", "Gentle exfoliation for soft, glowing skin.",
        "A gentle full-body exfoliation followed by rich moisturisation for soft, polished skin.",
        ["Softens rough skin", "Prepares skin for events", "Gentle, non-harsh formula"],
        [[45, 5499, null]], false],
    ],
  },
  {
    name: "Facials & Skin",
    slug: "facials-skin",
    services: [
      ["Signature Facial", "Our complete facial for a fresh, rested glow.",
        "A complete facial with deep cleansing, gentle exfoliation, massage and a tailored mask.",
        ["Deep yet gentle cleansing", "Restores a rested glow", "Suited to most skin types"],
        [[60, 5499, null]], true],
      ["Hydrating Facial", "Moisture-rich care for dry, tired skin.",
        "A moisture-focused facial designed to comfort dry, dehydrated skin and restore softness.",
        ["Intensive hydration", "Comforts dry, tight skin", "Soft, supple finish"],
        [[60, 6499, null]], false],
      ["Brightening Facial", "For a more even, luminous complexion.",
        "A brightening facial that gently polishes away dullness for a more even, luminous look.",
        ["Lifts dullness", "More even-looking tone", "Event-ready glow"],
        [[45, 4499, null]], false],
      ["Mini Facial", "A refreshing express facial.",
        "An express facial with cleanse, gentle exfoliation and mask — perfect in a lunch break.",
        ["Quick refresh", "Gentle exfoliation", "Ideal first facial"],
        [[30, 2999, null]], false],
    ],
  },
  {
    name: "Hands & Feet",
    slug: "hands-feet",
    services: [
      // Durations for Hands & Feet are sensible defaults — OWNER TO CONFIRM.
      ["Classic Manicure", "Neat, polished nails with gentle hand care.", "Nail shaping, cuticle care, a relaxing hand massage and your choice of polish.",
        ["Tidy, healthy-looking nails", "Gentle cuticle care", "Relaxing hand massage"], [[45, 1999, null]], false],
      ["Classic Pedicure", "Soothing soak, care and polish for feet.", "A soothing foot soak, nail and cuticle care, gentle exfoliation, massage and polish.",
        ["Relieves tired feet", "Softens rough heels", "Neat, polished finish"], [[60, 2499, null]], false],
      ["Spa Mani-Pedi Combo", "Complete hand and foot care in one visit.", "Our classic manicure and pedicure together in one unhurried visit, with massage and polish.",
        ["Complete care in one visit", "Best value combination", "Unhurried, relaxing pace"], [[90, 3999, null]], false],
    ],
  },
  {
    name: "Packages",
    slug: "packages",
    services: [
      // Package prices are PLACEHOLDERS — owner to confirm before launch.
      ["Bridal Glow Package", "A complete pre-wedding pampering package.", "A full pampering package to prepare for your big day: facial, body polish, mani-pedi and a relaxing massage.",
        ["Complete head-to-toe care", "Planned across one or two visits", "Price is a placeholder — to be confirmed"], [[180, 24999, null]], false],
      ["Mother & Daughter Package", "A shared spa visit for two.", "A gentle shared spa experience for a mother and daughter: massage and facial treatments side by side.",
        ["Quality time together", "Private, ladies-only setting", "Price is a placeholder — to be confirmed"], [[120, 12999, null]], false],
    ],
  },
];

const PLANS = [
  { name: "Silver", pricePkr: 24999, credits: 4, validityMonths: 3, freeFacials: 0, priorityBooking: false, highlighted: false, description: "A gentle start — four 60-minute sessions to use over three months." },
  { name: "Gold", pricePkr: 44999, credits: 8, validityMonths: 6, freeFacials: 1, priorityBooking: false, highlighted: true, description: "Our most loved plan — eight sessions over six months, plus one free facial." },
  { name: "Royal", pricePkr: 79999, credits: 16, validityMonths: 12, freeFacials: 2, priorityBooking: true, highlighted: false, description: "A full year of calm — sixteen sessions, two free facials and priority booking." },
];

const FAQS = [
  ["Is Haya really ladies-only?", "Yes — completely. Our therapists, reception and management are all women, and every treatment room is private and lockable. No men enter the treatment areas, ever.", "home"],
  ["What happens in a session?", "You are welcomed by our female reception team, shown to your private room, and your full treatment time begins when the treatment starts — a 60-minute booking means a full 60 minutes of treatment.", "home"],
  ["Are your prices final?", "Yes. Every price is published on this website, and the price you see is the price you pay. There are no hidden charges and no forced upselling.", "home"],
  ["How do I pay?", "Pay at the spa by cash or card. You never pay anything on this website.", "general"],
  ["What is your cancellation policy?", "You may cancel or reschedule free of charge up to 3 hours before your appointment. Later cancellations and no-shows are recorded, and membership credits are not returned for them.", "general"],
  ["Do you accept walk-ins?", "Walk-ins are welcome when a room and therapist are free, but booking ahead is the only way to be sure of your preferred time.", "general"],
  ["How do membership credits work?", "One credit covers one 60-minute massage session. Credits are deducted only when a session is completed, and are returned automatically if you cancel at least 3 hours ahead.", "memberships"],
  ["Can I share or gift my membership?", "Memberships are personal to the member whose mobile number they are registered under. Please speak to our team on WhatsApp about gifting a plan to someone else.", "memberships"],
  ["What happens when my membership expires?", "Unused credits expire with the plan at the end of its validity period. We will remind you on WhatsApp before your plan expires.", "memberships"],
];

async function main() {
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: key === "whatsapp_number" ? { value } : {},
      create: { key, value },
    });
  }
  for (let weekday = 0; weekday <= 6; weekday++) {
    await prisma.businessHours.upsert({
      where: { weekday },
      update: {},
      create: { weekday, openTime: "10:00", closeTime: "20:00", closed: weekday === 5 }, // Friday closed — placeholder, editable
    });
    // Friday placeholder note: owner confirms real hours in Settings.
  }
  let catOrder = 0;
  for (const cat of CATALOGUE) {
    const category = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { name: cat.name, slug: cat.slug, sortOrder: catOrder++ },
    });
    let svcOrder = 0;
    for (const [name, short, desc, benefits, durations, featured] of cat.services) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const service = await prisma.service.upsert({
        where: { slug },
        update: {},
        create: {
          categoryId: category.id, name, slug, shortDescription: short, description: desc,
          benefits: JSON.stringify(benefits), featured: !!featured, sortOrder: svcOrder++,
        },
      });
      for (const [minutes, pricePkr, wasPricePkr] of durations) {
        await prisma.serviceDuration.upsert({
          where: { serviceId_minutes: { serviceId: service.id, minutes } },
          update: {},
          create: { serviceId: service.id, minutes, pricePkr, wasPricePkr },
        });
      }
    }
  }
  let planOrder = 0;
  for (const p of PLANS) {
    const existing = await prisma.membershipPlan.findFirst({ where: { name: p.name } });
    if (!existing) await prisma.membershipPlan.create({ data: { ...p, sortOrder: planOrder } });
    planOrder++;
  }
  for (const name of ["Treatment Room 1", "Treatment Room 2", "Treatment Room 3"]) {
    const existing = await prisma.room.findFirst({ where: { name } });
    if (!existing) await prisma.room.create({ data: { name, description: "Private, lockable treatment room." } });
  }
  // Generic sample therapists — OWNER MUST REPLACE with real staff before launch.
  const SAMPLE_THERAPISTS = [
    ["Sample Therapist A", "Massage Therapies", ["Swedish Massage", "Aromatherapy"]],
    ["Sample Therapist B", "Facials & Skin", ["Signature Facial", "Hydrating Facial"]],
    ["Sample Therapist C", "Hammam & Body Rituals", ["Moroccan Hammam", "Body Scrub"]],
  ];
  for (const [name, bio, specialties] of SAMPLE_THERAPISTS) {
    const existing = await prisma.therapist.findFirst({ where: { name } });
    const t = existing ?? (await prisma.therapist.create({
      data: { name, bio: `Sample profile — ${bio}. Replace with a real team member before launch.`, specialties: JSON.stringify(specialties) },
    }));
    for (let weekday = 0; weekday <= 6; weekday++) {
      await prisma.therapistSchedule.upsert({
        where: { therapistId_weekday: { therapistId: t.id, weekday } },
        update: {},
        create: { therapistId: t.id, weekday, startTime: "10:00", endTime: "20:00", working: weekday !== 5 },
      });
    }
  }
  let faqOrder = 0;
  for (const [question, answer, pageContext] of FAQS) {
    const existing = await prisma.faqItem.findFirst({ where: { question } });
    if (!existing) await prisma.faqItem.create({ data: { question, answer, pageContext, sortOrder: faqOrder } });
    faqOrder++;
  }
  await prisma.contentBlock.upsert({
    where: { key: "hygiene" },
    update: {},
    create: {
      key: "hygiene",
      title: "Hygiene & Safety",
      body: "Fresh sealed linen is opened in front of you for every session. Rooms and tools are disinfected between every guest. [Owner: publish the Hepatitis B/C staff-certification line here only once certificates are in hand.]",
    },
  });

  // First admin from env only — never hardcoded.
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin creation.");
  } else if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  } else {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      await prisma.user.create({
        data: { name: "Admin", email, passwordHash: await bcrypt.hash(password, 12), role: "ADMIN" },
      });
      console.log(`Admin created for ${email}`);
    } else {
      console.log("Admin already exists — password left unchanged.");
    }
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
