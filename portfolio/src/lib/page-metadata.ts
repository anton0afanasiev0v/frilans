import type { Metadata } from "next";
import { site } from "@/content/site";
import type { Locale } from "@/content/site";

type MetaInput = {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  image?: string;
};

export function buildMetadata({
  locale,
  title,
  description,
  path,
  image = "/og/home.jpg",
}: MetaInput): Metadata {
  const ruPath = path === "/" ? "/" : path;
  const enPath = path === "/" ? "/en" : `/en${path}`;
  const canonical = locale === "ru" ? ruPath : enPath;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: {
        ru: ruPath,
        en: enPath,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ru" ? "ru_RU" : "en_US",
      alternateLocale: locale === "ru" ? "en_US" : "ru_RU",
      url: canonical,
      siteName: site.name[locale],
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
