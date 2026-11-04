import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

const base = `https://${site.domain}`;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
