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

const dict = getDictionary("ru");
const url = pageUrl("/");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: dict.meta.title,
    template: `%s — ${site.name.ru}`,
  },
  description: dict.meta.description,
  applicationName: site.name.ru,
  authors: [{ name: site.name.ru }],
  creator: site.name.ru,
  alternates: {
    canonical: url,
    languages: { ru: pageUrl("/"), en: pageUrl("/en") },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    alternateLocale: "en_US",
    url,
    siteName: site.name.ru,
    title: dict.meta.title,
    description: dict.meta.description,
    images: [{ url: absolute("/og/home.jpg"), width: 1200, height: 630, alt: site.name.ru }],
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

export default function RuLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning className={cn(fontClassName, "h-full")}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader locale="ru" />
        <main className="flex-1">{children}</main>
        <SiteFooter locale="ru" />
      </body>
    </html>
  );
}
