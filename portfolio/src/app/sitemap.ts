import type { MetadataRoute } from "next";
import { demos } from "@/content/demos";
import { pageUrl } from "@/lib/site-url";

export const dynamic = "force-static";

const lastModified = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const pairs: Array<{ ru: string; en: string; priority: number }> = [
    { ru: "/", en: "/en", priority: 1 },
    { ru: "/work", en: "/en/work", priority: 0.9 },
    ...demos.map((demo) => ({
      ru: `/work/${demo.slug}`,
      en: `/en/work/${demo.slug}`,
      priority: 0.8,
    })),
  ];

  return pairs.flatMap((pair) =>
    [pair.ru, pair.en].map((path) => ({
      url: pageUrl(path),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: pair.priority,
      alternates: {
        languages: {
          ru: pageUrl(pair.ru),
          en: pageUrl(pair.en),
        },
      },
    })),
  );
}
