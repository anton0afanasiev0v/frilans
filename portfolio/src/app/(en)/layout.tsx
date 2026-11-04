import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeScript } from "@/components/theme-script";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { fontClassName } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import "../globals.css";

const dict = getDictionary("en");
const url = `https://${site.domain}/en`;

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: {
    default: dict.meta.title,
    template: `%s — ${site.name.en}`,
  },
  description: dict.meta.description,
  applicationName: site.name.en,
  authors: [{ name: site.name.en }],
  creator: site.name.en,
  alternates: {
    canonical: "/en",
    languages: { ru: "/", en: "/en" },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: "ru_RU",
    url,
    siteName: site.name.en,
    title: dict.meta.title,
    description: dict.meta.description,
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: site.name.en }],
  },
  twitter: {
    card: "summary_large_image",
    title: dict.meta.title,
    description: dict.meta.description,
    images: ["/og/home.jpg"],
  },
  icons: {
    icon: "/icon.svg",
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
