import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { LocaleSwitch } from "@/components/locale-switch";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/lib/locale";

type SiteFooterProps = {
  locale: "ru" | "en";
};

export function SiteFooter({ locale }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const year = 2026;

  return (
    <footer className="border-t border-line-strong bg-paper-2/40">
      <div className="container-edge py-12 md:py-16">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-5">
            <p className="font-display text-[0.78rem] font-semibold tracking-[0.08em] uppercase">
              {site.name[locale]}
            </p>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-ink-muted">
              {dict.contact.lead}
            </p>
            <p className="mt-6 inline-flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.12em] text-ink-muted uppercase">
              <span className="status-dot" aria-hidden="true" />
              {site.availability[locale]}
            </p>
          </div>

          <nav className="col-span-6 md:col-span-2" aria-label={dict.footer.navTitle}>
            <p className="eyebrow mb-4">{dict.footer.navTitle}</p>
            <ul className="flex flex-col gap-2 text-sm">
              <li>
                <Link href={localePath(locale, "/work")} className="link-underline text-ink-muted hover:text-ink">
                  {dict.nav.work}
                </Link>
              </li>
              <li>
                <Link href={`${localePath(locale, "/")}#about`} className="link-underline text-ink-muted hover:text-ink">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href={`${localePath(locale, "/")}#contact`} className="link-underline text-ink-muted hover:text-ink">
                  {dict.nav.contact}
                </Link>
              </li>
            </ul>
          </nav>

          <div className="col-span-6 md:col-span-3">
            <p className="eyebrow mb-4">{dict.footer.contactTitle}</p>
            <ul className="flex flex-col gap-2 text-sm">
              <li>
                <a href={`mailto:${site.email}`} className="link-underline text-ink-muted hover:text-ink">
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={site.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-ink-muted hover:text-ink"
                >
                  Telegram {site.telegram}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={site.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-ink-muted hover:text-ink"
                >
                  GitHub {site.github}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-12 flex flex-col gap-4 md:col-span-2 md:items-end">
            <p className="eyebrow">{dict.footer.localeTitle}</p>
            <LocaleSwitch locale={locale} label={dict.nav.language} />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 font-mono text-[0.62rem] tracking-[0.1em] text-ink-faint uppercase">
          <p>
            © {year} {site.name[locale]}. {dict.contact.rights}.
          </p>
          <p className="hidden sm:block">{dict.contact.madeWith}</p>
          <a href="#top" className="link-underline text-ink-muted hover:text-ink">
            {dict.contact.backToTop}
            <ArrowUp className="size-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
