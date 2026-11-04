import type { MetadataRoute } from "next";
import { demos } from "@/content/demos";
import { site } from "@/content/site";

export const dynamic = "force-static";

const base = `https://${site.domain}`;
const lastModified = new Date("2026-11-01");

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
      url: `${base}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: pair.priority,
      alternates: {
        languages: {
          ru: `${base}${pair.ru}`,
          en: `${base}${pair.en}`,
        },
      },
    })),
  );
}
