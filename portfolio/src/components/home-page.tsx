import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/about-section";
import { ContactSection } from "@/components/contact-section";
import { FeaturedWork } from "@/components/featured-work";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { Ticker } from "@/components/ticker";
import { featuredDemos } from "@/content/demos";
import type { Locale } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/lib/locale";

type HomePageProps = {
  locale: Locale;
};

export function HomePage({ locale }: HomePageProps) {
  const dict = getDictionary(locale);

  return (
    <>
      <JsonLd type="profile" locale={locale} />
      <Hero locale={locale} />
      <Ticker />

      <section id="selected" className="section pb-0">
        <div className="container-edge">
          <Reveal>
            <div className="rule-label">
              <span className="mono-meta text-signal-text">
                {dict.sections.selectedIndex}
              </span>
              <h2 className="display-md">{dict.sections.selected}</h2>
              <span className="eyebrow ml-auto hidden sm:block">
                {featuredDemos.length.toString().padStart(2, "0")} / 2026
              </span>
            </div>
            <p className="lead mt-6 max-w-[52ch]">{dict.sections.selectedLead}</p>
          </Reveal>

          <div className="mt-12 flex flex-col gap-16 md:mt-16 md:gap-24">
            {featuredDemos.map((demo, index) => (
              <Reveal key={demo.slug} delay={index * 100}>
                <FeaturedWork
                  demo={demo}
                  locale={locale}
                  index={index}
                  viewCaseLabel={dict.work.viewCase}
                  priority={index === 0}
                />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 flex justify-end">
            <Link
              href={localePath(locale, "/work")}
              className="group inline-flex items-center gap-3 border-b border-line-strong pb-2 font-mono text-[0.66rem] tracking-[0.14em] text-ink uppercase transition-colors hover:text-signal-text"
            >
              {dict.work.all}
              <ArrowRight
                className="arrow-shift size-3.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>
      </section>

      <AboutSection locale={locale} />
      <ContactSection locale={locale} />
    </>
  );
}
