import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Demo } from "@/content/demos";
import type { Locale } from "@/content/site";
import { asset, casePath, t } from "@/lib/locale";
import { cn } from "@/lib/utils";

type FeaturedWorkProps = {
  demo: Demo;
  locale: Locale;
  index: number;
  viewCaseLabel: string;
  priority?: boolean;
};

export function FeaturedWork({
  demo,
  locale,
  index,
  viewCaseLabel,
  priority = false,
}: FeaturedWorkProps) {
  const subtitle = t(demo.subtitle, locale);
  const tags = t(demo.tags, locale);
  const isOffset = index % 2 === 1;

  return (
    <article className="group">
      <Link
        href={casePath(locale, demo.slug)}
        className={cn(
          "frame-link grid grid-cols-12 items-end gap-x-6 gap-y-6",
          isOffset && "md:items-center",
        )}
        aria-label={`${demo.title} — ${viewCaseLabel}`}
      >
        <div
          className={cn(
            "col-span-12",
            isOffset ? "md:col-span-8" : "md:col-span-12",
          )}
        >
          <div
            className={cn(
              "frame border border-line",
              isOffset ? "aspect-[4/3]" : "aspect-[16/10]",
            )}
          >
            <Image
              src={asset(demo.cover.src)}
              alt={t(demo.cover.alt, locale)}
              fill
              priority={priority}
              sizes={isOffset ? "(max-width: 768px) 100vw, 66vw" : "100vw"}
              className="object-cover object-top"
            />
            <div className="absolute top-0 left-0 flex items-center gap-2 bg-paper/92 px-3 py-2 font-mono text-[0.6rem] tracking-[0.14em] text-ink-muted uppercase backdrop-blur-sm">
              <span className="text-signal-text">{demo.index}</span>
              <span aria-hidden="true">/</span>
              <span>{demo.year}</span>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "col-span-12 flex flex-col gap-4",
            isOffset ? "md:col-span-4 md:pb-2" : "md:col-span-8",
          )}
        >
          <div className="flex items-start justify-between gap-6">
            <h3 className="display-md max-w-[18ch]">
              {demo.title}
            </h3>
            <span className="mt-1 shrink-0 rounded-full border border-line p-2 text-ink-muted transition-colors duration-300 group-hover:border-signal group-hover:text-signal-text">
              <ArrowUpRight className="arrow-shift size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="max-w-[42ch] text-[0.95rem] leading-relaxed text-ink-muted">
            {subtitle}
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.62rem] tracking-[0.1em] text-ink-faint uppercase">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
            <li className="text-ink-muted">{demo.stack[0]}</li>
          </ul>
        </div>
      </Link>
    </article>
  );
}
