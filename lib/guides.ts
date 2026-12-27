// Helpful guides for Haya Ladies Spa (ladies-only spa, Islamabad/Rawalpindi).
// Informational content only: responsible wellness wording, no medical
// claims, no invented prices/services — treatments named here exist in the
// seeded catalogue (prisma/seed.mjs). Prices live on /services, never here.

export type GuideSection = { heading: string; paragraphs: string[]; bullets?: string[] };

export type Guide = {
  slug: string;
  title: string; // H1
  metaTitle: string; // < 60 chars
  metaDescription: string; // < 155 chars
  primaryKeyword: string;
  keywords: string[];
  intro: string;
  sections: GuideSection[];
  faqs: { question: string; answer: string }[];
  related: { href: string; label: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "swedish-vs-deep-tissue-massage",
    title: "Swedish vs Deep Tissue Massage: Which Is Right for You?",
    metaTitle: "Swedish vs Deep Tissue Massage | Haya Ladies Spa",
    metaDescription:
      "Swedish or deep tissue massage? A simple guide for women in Islamabad & Rawalpindi on pressure, benefits and choosing the right treatment at Haya.",
    primaryKeyword: "Swedish vs deep tissue massage",
    keywords: [
      "massage for women Islamabad",
      "deep tissue massage ladies",
      "relaxation massage Rawalpindi",
      "ladies spa Islamabad",
    ],
    intro:
      "If you are booking a massage for women in Islamabad or Rawalpindi and cannot decide between Swedish and deep tissue, you are not alone. Both are full-body treatments, but they feel very different — and the right choice depends on whether you want gentle relaxation or firmer pressure on stubborn tension.",
    sections: [
      {
        heading: "What is a Swedish massage?",
        paragraphs: [
          "A Swedish massage uses long, flowing, gentle strokes across the whole body. It is the classic relaxation massage: calm, unhurried and comfortable, even if it is your first ever spa visit.",
          "Many women choose it when they feel generally tired, stressed or in need of quiet time rather than treatment for one tight spot. Some clients find it helps them unwind and sleep more easily that night.",
        ],
        bullets: [
          "Gentle to medium pressure",
          "Full-body, flowing strokes",
          "Ideal for first visits and pure relaxation",
        ],
      },
      {
        heading: "What is a deep tissue massage?",
        paragraphs: [
          "Deep tissue massage uses slower, firmer pressure that works into deeper layers of muscle. It focuses more on areas that carry tension — often the back, neck and shoulders after long hours at a desk or looking after family.",
          "It should feel firm, never painful. A good therapist checks in about pressure, and you can always ask for it to be eased. Deep tissue is a wellness treatment, not a medical one; if you have ongoing pain or a medical condition, please speak to a healthcare professional first.",
        ],
        bullets: [
          "Firm, focused pressure",
          "Targets stubborn knots and tight areas",
          "Best when tension is your main concern",
        ],
      },
      {
        heading: "How to choose at Haya Ladies Spa",
        paragraphs: [
          "Choose Swedish if you want to switch off, rest and leave feeling calm. Choose deep tissue if specific areas feel tight and you prefer stronger pressure. If you are unsure, tell your therapist — at Haya every therapist is female, every room is private and lockable, and your full booked time is treatment time, so there is no rush in deciding.",
          "You can see both treatments, their durations and their published prices on our services page before you book. There are no hidden charges: the price you see is the price you pay at the spa.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is deep tissue massage painful?",
        answer:
          "It should not be. Deep tissue uses firm pressure, but your therapist will adjust it to your comfort. Always say if the pressure feels too much — the session is about your relaxation.",
      },
      {
        question: "Which massage is better for a first spa visit?",
        answer:
          "Most first-time guests prefer a Swedish massage because the pressure is gentle and the experience is deeply relaxing. You can try deep tissue on a later visit once you know what you enjoy.",
      },
      {
        question: "How often should I get a massage?",
        answer:
          "There is no single rule. Many women book every two to four weeks as part of their self-care routine, while others come when life feels especially busy. Listen to your body and your schedule.",
      },
    ],
    related: [
      { href: "/services#massage-therapies", label: "See massage services and published prices" },
      { href: "/guides/how-to-prepare-for-your-first-spa-visit", label: "How to prepare for your first spa visit" },
      { href: "/booking", label: "Book your session at Haya" },
    ],
  },
  {
    slug: "how-to-prepare-for-your-first-spa-visit",
    title: "How to Prepare for Your First Visit to a Ladies Spa",
    metaTitle: "First Ladies Spa Visit Guide | Haya Islamabad",
    metaDescription:
      "First time at a ladies-only spa in Islamabad or Rawalpindi? What to expect, what to bring and simple preparation tips for a calm, comfortable visit.",
    primaryKeyword: "first spa visit for ladies",
    keywords: [
      "ladies only spa Rawalpindi",
      "what to expect spa massage",
      "ladies spa Islamabad",
      "spa preparation tips women",
    ],
    intro:
      "Visiting a ladies-only spa for the first time should feel exciting, not uncertain. This simple guide explains what happens at Haya Ladies Spa in Islamabad and Rawalpindi, and how a little preparation helps you relax from the moment you arrive.",
    sections: [
      {
        heading: "Before your appointment",
        paragraphs: [
          "Book a time that does not leave you rushed, and try to arrive about 10 minutes early so you can settle in. A light meal beforehand is fine; arriving very full or very hungry can both make it harder to relax.",
          "You do not need to bring special clothing. Your therapist will explain everything privately, and you will be covered respectfully throughout your treatment, with only the area being treated uncovered.",
        ],
        bullets: [
          "Arrive around 10 minutes early",
          "Drink some water before and after your session",
          "Tell us about allergies, sensitive skin or health concerns when booking",
          "Switch your phone to silent so your mind can rest too",
        ],
      },
      {
        heading: "What happens during your session",
        paragraphs: [
          "At Haya, therapists, reception and management are all women — no exceptions. Your treatment room is private and lockable, and fresh sealed linen is opened in front of you for every session.",
          "Your booked time is your treatment time: a 60-minute session means a full 60 minutes, and the clock starts when the treatment starts. If pressure, temperature or anything else does not feel right, simply tell your therapist — adjusting is part of good care, not an inconvenience.",
        ],
      },
      {
        heading: "After your treatment",
        paragraphs: [
          "Take a few unhurried minutes before rushing back into the day. Drinking water and keeping the rest of the day gentle helps many women hold on to that rested feeling.",
          "Payment is made at the spa by cash or card — nothing is paid on the website. And if plans change, you may cancel or reschedule free of charge up to 3 hours before your appointment.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is Haya really ladies-only?",
        answer:
          "Yes — completely. Our therapists, reception and management are all women, and every treatment room is private and lockable. No men enter the treatment areas, ever.",
      },
      {
        question: "What should I wear to a ladies spa?",
        answer:
          "Wear whatever is comfortable for travelling. You will change in private, and you will be covered respectfully during your treatment.",
      },
      {
        question: "Can I walk in without a booking?",
        answer:
          "Walk-ins are welcome when a room and therapist are free, but booking ahead is the only way to be sure of your preferred time. We are open 10:00 AM to 8:00 PM, Saturday to Thursday, and closed on Fridays.",
      },
    ],
    related: [
      { href: "/about", label: "Read our promise: privacy, hygiene and published prices" },
      { href: "/services", label: "Explore services and prices" },
      { href: "/booking", label: "Book your first session" },
    ],
  },
  {
    slug: "home-spa-service-for-ladies",
    title: "Home Spa Service for Ladies: Relaxation at Your Door",
    metaTitle: "Home Spa Service for Ladies | Haya Islamabad",
    metaDescription:
      "Haya offers home spa services for ladies in Islamabad & Rawalpindi with female therapists. How home visits work and how to ask about your area.",
    primaryKeyword: "home spa service for ladies",
    keywords: [
      "home massage service for women Islamabad",
      "ladies spa at home Rawalpindi",
      "female therapist home visit",
      "ladies only spa Islamabad",
    ],
    intro:
      "Some days, leaving home is the hardest part. That is why Haya, a ladies-only spa serving Islamabad and Rawalpindi, also offers home spa services for ladies — the same calm, professional care, brought to your door by a female therapist.",
    sections: [
      {
        heading: "Why women choose a home spa service",
        paragraphs: [
          "A home visit suits new mothers, busy professionals, women caring for family, and anyone who simply feels most comfortable in her own space. There is no travel, no waiting room, and no need to arrange your day around a trip across the twin cities.",
          "Privacy matters just as much at home. Your therapist is female, the treatment is arranged respectfully in a room you choose, and the session follows the same unhurried standard as at the spa.",
        ],
        bullets: [
          "No travel across Islamabad or Rawalpindi",
          "Female therapist, ladies-only care",
          "Comfortable for mothers and busy schedules",
          "Relax in your own familiar space",
        ],
      },
      {
        heading: "How booking a home visit works",
        paragraphs: [
          "Start by choosing your treatment on our services page, where every price is published openly. Then book online or message us, and tell us your area so we can confirm home-service availability for your neighbourhood — areas and any home-visit details are confirmed personally when you book, rather than promised blindly here.",
          "Every booking is reconfirmed personally on WhatsApp. Nothing is paid on the website; payment is settled as confirmed with our team. If plans change, cancellation or rescheduling is free up to 3 hours before your appointment.",
        ],
      },
      {
        heading: "Preparing your space at home",
        paragraphs: [
          "Choose a quiet room where you will not be disturbed, with enough clear floor space for the treatment setup. A shower beforehand and a glass of water nearby are all most guests need.",
          "If you have allergies, sensitive skin, or any medical concern, mention it when booking so your therapist can plan accordingly. Spa treatments support relaxation and wellbeing; they are not a substitute for medical care.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which areas do home spa services cover?",
        answer:
          "Haya serves women in Islamabad and Rawalpindi. Home-service areas are confirmed personally when you book, so please share your area and we will confirm availability for your neighbourhood.",
      },
      {
        question: "Are home therapists female?",
        answer:
          "Yes. Haya is 100% ladies-only — therapists, reception and management are all women, at the spa and for home services alike.",
      },
      {
        question: "How do I book a home spa service?",
        answer:
          "Choose a treatment on the services page and book online, or contact us and mention that you would like a home visit. We confirm every booking personally on WhatsApp, including your area and timing.",
      },
    ],
    related: [
      { href: "/services", label: "See treatments and published prices" },
      { href: "/contact", label: "Contact Haya about a home visit" },
      { href: "/booking", label: "Book a session online" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
