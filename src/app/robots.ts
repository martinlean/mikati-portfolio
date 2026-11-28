import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Sem NEXT_PUBLIC_SITE_URL (ex.: preview local), não indexa. */
export default function robots(): MetadataRoute.Robots {
  if (!site.urlConfigurada) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
