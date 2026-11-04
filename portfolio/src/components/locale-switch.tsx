"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/locale";
import { cn } from "@/lib/utils";

type LocaleSwitchProps = {
  locale: "ru" | "en";
  label: string;
};

export function LocaleSwitch({ locale, label }: LocaleSwitchProps) {
  const pathname = usePathname();
  const ruHref = switchLocalePath(pathname, "ru");
  const enHref = switchLocalePath(pathname, "en");

  return (
    <div
      className="flex items-center gap-1 font-mono text-[0.68rem] tracking-[0.14em] uppercase"
      aria-label={label}
      role="group"
    >
      <Link
        href={ruHref}
        className={cn(
          "px-1 py-0.5 transition-colors",
          locale === "ru" ? "text-ink" : "text-ink-faint hover:text-ink",
        )}
        aria-current={locale === "ru" ? "true" : undefined}
      >
        RU
      </Link>
      <span className="text-line-strong" aria-hidden="true">
        /
      </span>
      <Link
        href={enHref}
        className={cn(
          "px-1 py-0.5 transition-colors",
          locale === "en" ? "text-ink" : "text-ink-faint hover:text-ink",
        )}
        aria-current={locale === "en" ? "true" : undefined}
      >
        EN
      </Link>
    </div>
  );
}
