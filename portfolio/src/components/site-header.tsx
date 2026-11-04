"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/lib/locale";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  locale: "ru" | "en";
};

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname();
  const isWork = pathname.includes("/work");

  const nav = [
    { label: dict.nav.work, href: localePath(locale, "/work"), active: isWork },
    { label: dict.nav.about, href: `${localePath(locale, "/")}#about`, active: false },
    { label: dict.nav.contact, href: `${localePath(locale, "/")}#contact`, active: false },
  ];

  return (
    <header
      id="top"
      className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md"
    >
      <div className="container-edge flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link
          href={localePath(locale, "/")}
          className="group flex items-baseline gap-2"
          aria-label={site.name[locale]}
        >
          <span className="font-display text-[0.72rem] font-semibold tracking-[0.08em] uppercase">
            {site.name[locale]}
          </span>
          <span className="font-mono text-[0.62rem] text-signal-text transition-transform duration-300 group-hover:-translate-y-0.5">
            ®
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "link-underline text-[0.82rem] tracking-[0.01em] transition-colors",
                item.active ? "text-ink" : "text-ink-muted hover:text-ink",
              )}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitch locale={locale} label={dict.nav.language} />
          <ThemeToggle label={dict.nav.theme} />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href={`mailto:${site.email}`}>
              {dict.contact.write}
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full border border-line/70 md:hidden"
                aria-label={dict.nav.menu}
              >
                <Menu data-icon="inline" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="w-[88vw] border-line bg-paper p-0 sm:max-w-sm"
            >
              <SheetClose asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-4 right-4 rounded-full border border-line/70"
                  aria-label={dict.nav.close}
                >
                  <X data-icon="inline" aria-hidden="true" />
                </Button>
              </SheetClose>
              <SheetHeader className="border-b border-line px-6 py-5 pr-16">
                <SheetTitle className="font-display text-[0.78rem] font-semibold tracking-[0.08em] uppercase">
                  {site.name[locale]}
                </SheetTitle>
              </SheetHeader>

              <nav className="flex flex-col px-6 py-4" aria-label="Mobile">
                {nav.map((item, index) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-baseline justify-between border-b border-line py-5 font-display text-[1.7rem] font-extralight tracking-[-0.03em]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[0.62rem] text-ink-faint">
                        0{index + 1}
                      </span>
                    </Link>
                  </SheetClose>
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-3 px-6 pb-8 text-sm">
                <a
                  href={`mailto:${site.email}`}
                  className="link-underline w-fit text-ink-muted"
                >
                  {site.email}
                </a>
                <a
                  href={site.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline w-fit text-ink-muted"
                >
                  Telegram {site.telegram}
                </a>
                <p className="mt-4 font-mono text-[0.62rem] tracking-[0.12em] text-ink-faint uppercase">
                  {dict.hero.location}
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
