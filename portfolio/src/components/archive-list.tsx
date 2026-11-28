"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Demo } from "@/content/demos";
import type { Locale } from "@/content/site";
import { asset, casePath, localePath, t } from "@/lib/locale";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type ArchiveCopy = {
  filterLabel: string;
  all: string;
  empty: string;
  inProgress: string;
  inProgressTitle: string;
  inProgressDescription: string;
  inProgressCta: string;
  viewCase: string;
};

type ArchiveListProps = {
  demos: Demo[];
  locale: Locale;
  copy: ArchiveCopy;
  showFilters?: boolean;
  showInProgress?: boolean;
};

export function ArchiveList({
  demos,
  locale,
  copy,
  showFilters = false,
  showInProgress = true,
}: ArchiveListProps) {
  const [filter, setFilter] = useState(copy.all);
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const tags = useMemo(() => {
    const set = new Set<string>();
    demos.forEach((demo) => t(demo.tags, locale).forEach((tag) => set.add(tag)));
    return [copy.all, ...set];
  }, [demos, locale, copy.all]);

  const items = useMemo(
    () =>
      filter === copy.all
        ? demos
        : demos.filter((demo) => t(demo.tags, locale).includes(filter)),
    [demos, filter, locale, copy.all],
  );

  function handleMove(event: MouseEvent<HTMLElement>) {
    const width = 304;
    const height = 260;
    setPos({
      x: Math.min(event.clientX + 24, window.innerWidth - width - 16),
      y: Math.min(event.clientY + 24, window.innerHeight - height - 16),
    });
  }

  const activeDemo = active === null ? null : items[active];

  return (
    <div>
      {showFilters ? (
        <div className="mb-8 flex flex-col gap-3">
          <span className="eyebrow">{copy.filterLabel}</span>
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(value) => value && setFilter(value)}
            spacing={2}
            className="flex-wrap"
            aria-label={copy.filterLabel}
          >
            {tags.map((tag) => (
              <ToggleGroupItem
                key={tag}
                value={tag}
                className="h-8 rounded-full border border-line px-3.5 font-mono text-[0.62rem] tracking-[0.1em] uppercase data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
              >
                {tag}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      ) : null}

      <div className="border-t border-line" onMouseMove={handleMove}>
        {items.length === 0 ? (
          <p className="py-10 text-sm text-ink-muted">{copy.empty}</p>
        ) : null}

        {items.map((demo, index) => (
          <Link
            key={demo.slug}
            href={casePath(locale, demo.slug)}
            onMouseEnter={(event) => {
              handleMove(event);
              setActive(index);
            }}
            onMouseLeave={() => setActive(null)}
            className="group -mx-3 flex items-center gap-4 border-b border-line px-3 py-4 transition-colors duration-300 hover:bg-paper-2/60 md:grid md:grid-cols-[2.6rem_minmax(0,1.5fr)_minmax(0,1fr)_auto_4.5rem_1.25rem] md:items-center md:gap-4 md:py-5"
          >
            <div className="relative h-16 w-[5.5rem] shrink-0 overflow-hidden border border-line md:hidden">
              <Image
                src={asset(demo.cover.src)}
                alt={t(demo.cover.alt, locale)}
                fill
                sizes="88px"
                className="object-cover object-top"
              />
            </div>

            <span className="hidden font-mono text-[0.68rem] tracking-[0.12em] text-ink-faint md:block">
              {demo.index}
            </span>

            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-[1.15rem] font-light tracking-[-0.02em] transition-colors duration-300 group-hover:text-signal-text md:text-[1.45rem]">
                {demo.title}
              </h3>
              <p className="mt-1 line-clamp-1 text-[0.82rem] text-ink-muted md:hidden">
                {t(demo.subtitle, locale)}
              </p>
              <span className="mt-1 block font-mono text-[0.58rem] tracking-[0.1em] text-ink-faint uppercase md:hidden">
                {demo.year}
              </span>
            </div>

            <p className="hidden text-[0.88rem] leading-snug text-ink-muted md:block">
              {t(demo.subtitle, locale)}
            </p>

            <ul className="hidden items-center gap-2 md:flex">
              {t(demo.tags, locale).slice(0, 2).map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.08em] text-ink-faint uppercase"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <span className="hidden text-right font-mono text-[0.66rem] tracking-[0.1em] text-ink-muted md:block">
              {demo.year}
            </span>

            <ArrowUpRight
              className="arrow-shift size-4 shrink-0 justify-self-end text-ink-muted transition-colors group-hover:text-signal-text"
              aria-hidden="true"
            />
          </Link>
        ))}

        {showInProgress ? (
          <Link
            href={`${localePath(locale, "/")}#contact`}
            className="group -mx-3 flex items-center gap-4 border-b border-line px-3 py-4 transition-colors duration-300 hover:bg-paper-2/60 md:grid md:grid-cols-[2.6rem_minmax(0,1.5fr)_minmax(0,1fr)_auto_4.5rem_1.25rem] md:items-center md:gap-4 md:py-5"
          >
            <span className="hidden font-mono text-[0.68rem] tracking-[0.12em] text-ink-faint md:block">
              03
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[1.15rem] font-light tracking-[-0.02em] text-ink-muted transition-colors duration-300 group-hover:text-signal-text md:text-[1.45rem]">
                {copy.inProgressTitle}
              </h3>
              <p className="mt-1 line-clamp-1 text-[0.82rem] text-ink-muted md:hidden">
                {copy.inProgressDescription}
              </p>
            </div>
            <p className="hidden text-[0.88rem] leading-snug text-ink-muted md:block">
              {copy.inProgressDescription}
            </p>
            <span className="ml-auto hidden rounded-full border border-dashed border-line-strong px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.08em] text-ink-faint uppercase md:inline-flex">
              {copy.inProgress}
            </span>
            <span className="hidden md:block" />
            <ArrowUpRight
              className="arrow-shift size-4 shrink-0 text-ink-muted transition-colors group-hover:text-signal-text"
              aria-hidden="true"
            />
          </Link>
        ) : null}
      </div>

      {activeDemo ? (
        <div
          key={activeDemo.slug}
          className="pointer-events-none fixed z-30 hidden w-[19rem] overflow-hidden border border-line bg-paper shadow-[var(--shadow-pop)] lg:block"
          style={{
            left: pos.x,
            top: pos.y,
            animation: "preview-in 0.32s var(--ease-out-expo) both",
          }}
          aria-hidden="true"
        >
          <div className="relative aspect-[4/3] border-b border-line">
            <Image
              src={asset(activeDemo.cover.src)}
              alt=""
              fill
              sizes="304px"
              className="object-cover object-top"
            />
          </div>
          <div className="flex items-center justify-between gap-3 px-3 py-2.5">
            <span className="truncate font-mono text-[0.58rem] tracking-[0.1em] text-ink-muted uppercase">
              {activeDemo.title}
            </span>
            <span className="shrink-0 font-mono text-[0.58rem] tracking-[0.1em] text-signal-text uppercase">
              {copy.viewCase} ↗
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
