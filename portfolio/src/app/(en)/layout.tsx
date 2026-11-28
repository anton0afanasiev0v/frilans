import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeScript } from "@/components/theme-script";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { fontClassName } from "@/lib/fonts";
import { absolute, pageUrl, siteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import "../globals.css";

const dict = getDictionary("en");
const url = pageUrl("/en");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: dict.meta.title,
    template: `%s — ${site.name.en}`,
  },
  description: dict.meta.description,
  applicationName: site.name.en,
  authors: [{ name: site.name.en }],
  creator: site.name.en,
  alternates: {
    canonical: url,
    languages: { ru: pageUrl("/"), en: pageUrl("/en") },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: "ru_RU",
    url,
    siteName: site.name.en,
    title: dict.meta.title,
    description: dict.meta.description,
    images: [{ url: absolute("/og/home.jpg"), width: 1200, height: 630, alt: site.name.en }],
  },
  twitter: {
    card: "summary_large_image",
    title: dict.meta.title,
    description: dict.meta.description,
    images: [absolute("/og/home.jpg")],
  },
  icons: {
    icon: absolute("/icon.svg"),
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2efe7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0b" },
  ],
};

export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(fontClassName, "h-full")}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader locale="en" />
        <main className="flex-1">{children}</main>
        <SiteFooter locale="en" />
      </body>
    </html>
  );
}
