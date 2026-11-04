import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/content/site";

type ContactSectionProps = {
  locale: Locale;
};

export function ContactSection({ locale }: ContactSectionProps) {
  const dict = getDictionary(locale);

  return (
    <section id="contact" className="section">
      <div className="container-edge">
        <Reveal>
          <div className="rule-label mb-10">
            <span className="mono-meta text-signal-text">{dict.sections.contactIndex}</span>
            <h2 className="display-md">{dict.sections.contact}</h2>
            <span className="eyebrow ml-auto hidden items-center gap-2 sm:flex">
              <span className="status-dot" aria-hidden="true" />
              {site.availability[locale]}
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="relative overflow-hidden bg-deep px-6 py-10 text-deep-ink md:px-12 md:py-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.09]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                backgroundSize: "72px 72px",
              }}
              aria-hidden="true"
            />

            <div className="relative grid grid-cols-12 gap-x-6 gap-y-10">
              <div className="col-span-12 md:col-span-8">
                <p className="display-lg max-w-[14ch] text-deep-ink">
                  {dict.contact.title}
                </p>
                <p className="mt-6 max-w-[48ch] text-[0.95rem] leading-relaxed text-deep-ink/65">
                  {dict.contact.lead}
                </p>

                <a
                  href={`mailto:${site.email}`}
                  className="group mt-10 inline-flex flex-wrap items-center gap-3 font-display text-[clamp(1.35rem,3.6vw,2.9rem)] leading-none font-extralight tracking-[-0.03em] text-deep-ink transition-colors duration-300 hover:text-[var(--signal)]"
                >
                  {site.email}
                  <ArrowUpRight
                    className="arrow-shift size-[0.8em]"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="col-span-12 flex flex-col justify-end gap-6 md:col-span-4">
                <div className="h-px w-full bg-deep-ink/20" aria-hidden="true" />
                <dl className="grid grid-cols-2 gap-6">
                  <div>
                    <dt className="font-mono text-[0.58rem] tracking-[0.12em] text-deep-ink/45 uppercase">
                      {dict.contact.telegramLabel}
                    </dt>
                    <dd className="mt-2">
                      <a
                        href={site.telegramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="link-underline text-sm text-deep-ink/85 hover:text-deep-ink"
                      >
                        {site.telegram}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.58rem] tracking-[0.12em] text-deep-ink/45 uppercase">
                      {dict.contact.githubLabel}
                    </dt>
                    <dd className="mt-2">
                      <a
                        href={site.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="link-underline text-sm text-deep-ink/85 hover:text-deep-ink"
                      >
                        {site.github}
                      </a>
                    </dd>
                  </div>
                </dl>
                <p className="font-mono text-[0.6rem] tracking-[0.1em] text-deep-ink/45 uppercase">
                  {site.location[locale]}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
