import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Utility/private areas: admin panel, APIs, booking flows.
      disallow: ["/admin", "/api", "/booking", "/booking-status"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
