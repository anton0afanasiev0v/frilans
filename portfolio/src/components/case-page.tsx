import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { JsonLd } from "@/components/json-ld";
import type { Demo } from "@/content/demos";
import { getNextDemo } from "@/content/demos";
import type { Locale } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { asset, casePath, isExternal, localePath, t } from "@/lib/locale";

type CasePageProps = {
  demo: Demo;
  locale: Locale;
};

function SectionLabel({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 md:sticky md:top-24 md:block">
      <span className="font-mono text-[0.62rem] tracking-[0.14em] text-signal-text">
        {index}
      </span>
      <h2 className="font-display text-[1.05rem] font-normal tracking-[-0.01em] md:mt-2 md:text-[1.2rem]">
        {title}
      </h2>
    </div>
  );
}

export function CasePage({ demo, locale }: CasePageProps) {
  const dict = getDictionary(locale);
  const next = getNextDemo(demo.slug);
  const results = t(demo.results, locale);
  const liveHref = demo.liveUrl
    ? isExternal(demo.liveUrl)
      ? demo.liveUrl
      : asset(demo.liveUrl)
    : null;

  return (
    <article>
      <JsonLd type="work" locale={locale} demo={demo} />
      <div className="container-edge pt-10 md:pt-14">
        <nav className="flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.1em] text-ink-faint uppercase">
          <Link
            href={localePath(locale, "/work")}
            className="link-underline inline-flex items-center gap-1.5 text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="size-3" aria-hidden="true" />
            {dict.case.breadcrumb}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink-muted">{demo.title}</span>
        </nav>

        <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-6">
          <div className="col-span-12 md:col-span-9">
            <p className="eyebrow rise">{demo.index} / {demo.year}</p>
            <h1 className="display-lg mt-4 rise" style={{ "--rise-delay": "80ms" } as CSSProperties}>
              {demo.title}
            </h1>
            <p className="lead mt-5 max-w-[50ch] rise" style={{ "--rise-delay": "160ms" } as CSSProperties}>
              {t(demo.subtitle, locale)}
            </p>
          </div>
          <div className="col-span-12 flex flex-col items-start gap-3 md:col-span-3 md:items-end md:justify-end">
            {liveHref ? (
              <Button asChild size="lg">
                <a href={liveHref} target="_blank" rel="noreferrer">
                  {isExternal(liveHref) ? dict.case.openFull : dict.work.openDemo}
                  <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-px border-y border-line bg-line md:grid-cols-4">
          <div className="bg-paper px-4 py-4">
            <dt className="eyebrow">{dict.case.role}</dt>
            <dd className="mt-1.5 text-sm text-ink-muted">{t(demo.role, locale)}</dd>
          </div>
          <div className="bg-paper px-4 py-4">
            <dt className="eyebrow">{dict.case.year}</dt>
            <dd className="mt-1.5 text-sm text-ink-muted">{demo.year}</dd>
          </div>
          <div className="bg-paper px-4 py-4">
            <dt className="eyebrow">{dict.case.status}</dt>
            <dd className="mt-1.5 flex items-center gap-2 text-sm text-ink-muted">
              <span className="status-dot" aria-hidden="true" />
              {demo.status === "live" ? dict.case.live : dict.case.concept}
            </dd>
          </div>
          <div className="bg-paper px-4 py-4">
            <dt className="eyebrow">{dict.case.stack}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-sm text-ink-muted">
              {demo.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>

      <div className="container-edge mt-10 md:mt-14">
        <div className="frame aspect-[16/10] border border-line">
          <Image
            src={asset(demo.cover.src)}
            alt={t(demo.cover.alt, locale)}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
        </div>
      </div>

      <div className="container-edge section">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          <div className="col-span-12 md:col-span-3">
            <SectionLabel index="01" title={dict.case.challenge} />
          </div>
          <div className="case-prose col-span-12 md:col-span-8 md:col-start-5">
            <p className="!text-[clamp(1.15rem,1.8vw,1.5rem)] !leading-[1.5] !text-ink">
              {t(demo.challenge, locale)}
            </p>
          </div>

          <div className="col-span-12 border-t border-line md:col-span-3">
            <div className="pt-6">
              <SectionLabel index="02" title={dict.case.solution} />
            </div>
          </div>
          <div className="case-prose col-span-12 md:col-span-8 md:col-start-5 md:border-t md:border-line md:pt-6">
            <p>{t(demo.solution, locale)}</p>
          </div>

          <div className="col-span-12 border-t border-line md:col-span-3">
            <div className="pt-6">
              <SectionLabel index="03" title={dict.case.results} />
            </div>
          </div>
          <div className="col-span-12 md:col-span-8 md:col-start-5 md:border-t md:border-line md:pt-6">
            <ul className="flex flex-col">
              {results.map((result, index) => (
                <li
                  key={result}
                  className="flex items-baseline gap-4 border-b border-line py-4 last:border-b-0"
                >
                  <span className="font-mono text-[0.6rem] tracking-[0.1em] text-signal-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[0.98rem] leading-relaxed text-ink-muted">
                    {result}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="container-edge pb-16 md:pb-24">
        <Reveal>
          <div className="rule-label mb-8">
            <span className="mono-meta text-signal-text">04</span>
            <h2 className="display-md">{dict.case.gallery}</h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
          {demo.gallery.map((item, index) => (
            <Reveal
              key={item.src}
              delay={index * 80}
              className={index % 3 === 2 ? "md:col-span-2" : undefined}
            >
              <figure>
                <div className="frame aspect-[16/10] border border-line">
                  <Image
                    src={asset(item.src)}
                    alt={t(item.alt, locale)}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-top"
                  />
                </div>
                {item.caption ? (
                  <figcaption className="mt-3 font-mono text-[0.6rem] tracking-[0.1em] text-ink-faint uppercase">
                    {t(item.caption, locale)}
                  </figcaption>
                ) : null}
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {demo.localPreview ? (
        <section className="border-t border-line bg-paper-2/35">
          <div className="container-edge section">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="rule-label">
                    <span className="mono-meta text-signal-text">05</span>
                    <h2 className="display-md">{dict.case.preview}</h2>
                  </div>
                  <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
                    {dict.case.previewNote}
                  </p>
                </div>
                <Button asChild variant="outline" size="lg">
                  <a href={asset(demo.localPreview)} target="_blank" rel="noreferrer">
                    {dict.case.openFull}
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                  </a>
                </Button>
              </div>

              <div className="mt-8 overflow-hidden border border-line bg-paper">
                <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="size-2 rounded-full bg-line-strong" />
                    <span className="size-2 rounded-full bg-line-strong" />
                    <span className="size-2 rounded-full bg-line-strong" />
                  </span>
                  <span className="truncate font-mono text-[0.58rem] tracking-[0.08em] text-ink-faint">
                    {demo.localPreview}
                  </span>
                </div>
                <iframe
                  src={asset(demo.localPreview)}
                  title={`${demo.title} — ${dict.case.preview}`}
                  loading="lazy"
                  className="h-[68vh] min-h-[420px] w-full bg-white"
                />
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="border-t border-line">
        <div className="container-edge py-12 md:py-16">
          <Reveal>
            <Link
              href={casePath(locale, next.slug)}
              className="group grid grid-cols-12 items-center gap-6"
            >
              <div className="col-span-12 md:col-span-7">
                <span className="eyebrow">{dict.case.next}</span>
                <div className="mt-3 flex items-start justify-between gap-6">
                  <div>
                    <p className="display-md transition-colors duration-300 group-hover:text-signal-text">
                      {next.title}
                    </p>
                    <p className="mt-2 max-w-[40ch] text-sm text-ink-muted">
                      {t(next.subtitle, locale)}
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full border border-line p-3 text-ink-muted transition-colors group-hover:border-signal group-hover:text-signal-text md:inline-flex">
                    <ArrowUpRight className="arrow-shift size-5" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <div className="col-span-12 md:col-span-5">
                <div className="frame aspect-[16/10] border border-line">
                  <Image
                    src={asset(next.cover.src)}
                    alt={t(next.cover.alt, locale)}
                    fill
                    sizes="(max-width: 768px) 100vw, 42vw"
                    className="object-cover object-top"
                  />
                </div>
                <span className="mt-3 inline-flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.1em] text-ink-muted uppercase md:hidden">
                  {dict.case.next}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
    </article>
  );
}
