import { Reveal } from "@/components/reveal";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/content/site";

type AboutSectionProps = {
  locale: Locale;
};

export function AboutSection({ locale }: AboutSectionProps) {
  const dict = getDictionary(locale);

  return (
    <section id="about" className="section">
      <div className="container-edge">
        <Reveal>
          <div className="rule-label">
            <span className="mono-meta text-signal-text">{dict.sections.aboutIndex}</span>
            <h2 className="display-md">{dict.sections.about}</h2>
            <span className="eyebrow ml-auto hidden sm:block">{dict.about.principles}</span>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-12 md:mt-16">
          <Reveal className="col-span-12 md:col-span-7">
            <p className="display-md max-w-[16ch]">
              {site.manifesto[locale]}
              <span className="text-signal-text">.</span>
            </p>
            <div className="case-prose mt-8 flex flex-col gap-5">
              <p>{site.bio[locale]}</p>
              <p>{site.bioSecond[locale]}</p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
              {site.principles.map((principle) => (
                <div key={principle.index} className="flex flex-col gap-3 bg-paper p-5">
                  <span className="font-mono text-[0.62rem] tracking-[0.12em] text-signal-text">
                    {principle.index}
                  </span>
                  <h3 className="font-display text-[1.02rem] font-normal tracking-[-0.01em]">
                    {principle.title[locale]}
                  </h3>
                  <p className="text-[0.85rem] leading-relaxed text-ink-muted">
                    {principle.description[locale]}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="col-span-12 md:col-span-4 md:col-start-9" delay={120}>
            <div className="flex flex-col">
              <h3 className="eyebrow border-b border-line pb-3">{dict.about.timeline}</h3>
              <ol className="flex flex-col">
                {site.timeline.map((entry) => (
                  <li
                    key={entry.year}
                    className="grid grid-cols-[3.2rem_1fr] gap-3 border-b border-line py-4"
                  >
                    <span className="font-mono text-[0.66rem] tracking-[0.08em] text-signal-text">
                      {entry.year}
                    </span>
                    <div>
                      <p className="font-display text-[0.98rem] font-normal tracking-[-0.01em]">
                        {entry.title[locale]}
                      </p>
                      <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-muted">
                        {entry.description[locale]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <h3 className="eyebrow mt-10 border-b border-line pb-3">
                {dict.about.stack}
              </h3>
              <div className="flex flex-col gap-5 pt-4">
                {site.stack.map((group) => (
                  <div key={group.label.ru}>
                    <p className="font-mono text-[0.58rem] tracking-[0.12em] text-ink-faint uppercase">
                      {group.label[locale]}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1.5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.06em] text-ink-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
