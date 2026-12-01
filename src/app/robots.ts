import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Halaman publik boleh diindeks mesin pencari; area login, dashboard, admin,
// dan API tidak.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/api/", "/setup-password"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
