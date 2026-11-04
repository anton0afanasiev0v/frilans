import { ArchiveList } from "@/components/archive-list";
import { Reveal } from "@/components/reveal";
import { demos } from "@/content/demos";
import type { Locale } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { site } from "@/content/site";

type WorkIndexProps = {
  locale: Locale;
};

export function WorkIndex({ locale }: WorkIndexProps) {
  const dict = getDictionary(locale);
  const archiveCopy = {
    filterLabel: dict.workPage.filterLabel,
    all: dict.work.all,
    empty: dict.workPage.empty,
    inProgress: dict.work.inProgress,
    inProgressTitle: dict.work.inProgressTitle,
    inProgressDescription: dict.work.inProgressDescription,
    inProgressCta: dict.work.inProgressCta,
    viewCase: dict.work.viewCase,
  };

  return (
    <>
      <section className="container-edge pt-12 md:pt-16">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <span className="eyebrow">{dict.hero.eyebrow}</span>
          <span className="mono-meta flex items-center gap-2 text-ink-muted">
            <span className="status-dot" aria-hidden="true" />
            {site.availability[locale]}
          </span>
        </div>

        <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-8">
          <div className="col-span-12 md:col-span-8">
            <h1 className="display-lg">
              {dict.workPage.title}
              <span className="text-signal-text">.</span>
            </h1>
            <p className="lead mt-6 max-w-[48ch]">{dict.workPage.lead}</p>
          </div>

          <dl className="col-span-12 grid grid-cols-3 gap-4 self-end border-t border-line pt-5 md:col-span-4">
            <div>
              <dt className="eyebrow">{dict.workPage.total}</dt>
              <dd className="mt-2 font-display text-[1.8rem] font-extralight">
                {String(demos.length).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{dict.case.year}</dt>
              <dd className="mt-2 font-display text-[1.45rem] font-extralight whitespace-nowrap">2020–26</dd>
            </div>
            <div>
              <dt className="eyebrow">{dict.hero.years}</dt>
              <dd className="mt-2 font-display text-[1.8rem] font-extralight">
                0{site.experienceYears}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="container-edge section pt-14 md:pt-20">
        <Reveal>
          <ArchiveList
            demos={demos}
            locale={locale}
            copy={archiveCopy}
            showFilters
            showInProgress
          />
        </Reveal>
      </section>
    </>
  );
}
