import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/content/site";

type HeroProps = {
  locale: Locale;
};

export function Hero({ locale }: HeroProps) {
  const dict = getDictionary(locale);
  const [firstName, ...rest] = site.name[locale].split(" ");
  const lastName = rest.join(" ");

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] paper-grid opacity-[0.55] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="container-edge pt-8 md:pt-12">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <span className="eyebrow rise" style={{ "--rise-delay": "40ms" } as CSSProperties}>
            {dict.hero.eyebrow}
          </span>
          <span className="mono-meta flex items-center gap-2 text-ink-muted">
            <span className="status-dot" aria-hidden="true" />
            {site.availability[locale]}
          </span>
        </div>

        <div className="pt-[clamp(2.6rem,6vw,6rem)]">
          <h1 className="display-xl">
            <span className="mask-line" style={{ "--rise-delay": "120ms" } as CSSProperties}>
              <span>{firstName}</span>
            </span>
            <span className="mask-line" style={{ "--rise-delay": "220ms" } as CSSProperties}>
              <span>
                {lastName}
                <span className="text-signal-text">.</span>
              </span>
            </span>
          </h1>
        </div>

        <div className="mt-[clamp(2rem,4vw,3.6rem)] grid grid-cols-12 gap-x-6 gap-y-10 border-t border-line pt-7">
          <div className="col-span-12 md:col-span-7">
            <p className="lead rise max-w-[46ch]" style={{ "--rise-delay": "340ms" } as CSSProperties}>
              {site.heroStatement[locale]}
            </p>
            <p
              className="rise mt-4 max-w-[52ch] text-[0.95rem] leading-relaxed text-ink-muted"
              style={{ "--rise-delay": "420ms" } as CSSProperties}
            >
              {site.heroLead[locale]}
            </p>

            <div
              className="rise mt-8 flex flex-wrap items-center gap-3"
              style={{ "--rise-delay": "500ms" } as CSSProperties}
            >
              <Button asChild size="lg">
                <a href="#selected">
                  {dict.hero.scroll}
                  <ArrowDown data-icon="inline-end" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href={`${locale === "ru" ? "" : "/en"}#contact`}>
                  {dict.nav.contact}
                  <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="col-span-12 flex flex-col justify-between gap-8 md:col-span-5">
            <dl className="grid grid-cols-2 gap-6">
              <div>
                <dt className="eyebrow">{dict.footer.contactTitle}</dt>
                <dd className="mt-2 flex flex-col gap-1 text-sm text-ink-muted">
                  <a href={`mailto:${site.email}`} className="link-underline w-fit hover:text-ink">
                    {site.email}
                  </a>
                  <a
                    href={site.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline w-fit hover:text-ink"
                  >
                    {site.telegram}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">{dict.hero.location}</dt>
                <dd className="mt-2 text-sm text-ink-muted">{dict.hero.available}</dd>
              </div>
            </dl>

            <div className="flex items-end justify-end gap-3 self-end">
              <span
                className="font-display text-[clamp(5.5rem,13vw,11rem)] leading-[0.7] font-extralight text-transparent"
                style={{
                  WebkitTextStroke: "1px var(--ink)",
                }}
                aria-hidden="true"
              >
                0{site.experienceYears}
              </span>
              <span className="mb-1 max-w-[7ch] font-mono text-[0.62rem] leading-relaxed tracking-[0.12em] text-ink-muted uppercase">
                {dict.hero.years}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-3 border-t border-line py-4">
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
          <span className="mono-meta text-ink-faint">{site.role[locale]}</span>
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
