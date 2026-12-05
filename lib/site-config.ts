// Central site configuration — PLACEHOLDER business facts live here AND are
// mirrored as editable rows in the DB `Setting` table (seeded from these
// defaults). Public pages read settings from the database via lib/settings.ts;
// this file is the single source for the placeholder defaults. Never scatter
// these values through components.

export const SITE = {
  name: "Haya Ladies Spa",
  domain: "hayaspa.pk", // placeholder — unconfirmed until registrar checkout
  cityLabel: "Islamabad · Rawalpindi",
  whatsapp: "", // PLACEHOLDER: e.g. "92300XXXXXXX" — empty hides WhatsApp buttons
  phone: "", // PLACEHOLDER
  address: "", // PLACEHOLDER: "[ADDRESS — area to be confirmed]"
  mapLink: "", // PLACEHOLDER
  instagramUrl: "https://instagram.com/hayaspa.isb", // handle unconfirmed
  facebookUrl: "", // PLACEHOLDER
  bookingCodePrefix: "HYA",
} as const;

export const DEFAULT_SETTINGS: Record<string, string> = {
  spa_name: SITE.name,
  domain: SITE.domain,
  city_label: SITE.cityLabel,
  whatsapp_number: SITE.whatsapp,
  phone_number: SITE.phone,
  address: SITE.address,
  map_link: SITE.mapLink,
  instagram_url: SITE.instagramUrl,
  facebook_url: SITE.facebookUrl,
  booking_code_prefix: SITE.bookingCodePrefix,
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
