import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/content/site";

export function NotFoundContent({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const home = locale === "ru" ? "/" : "/en";

  return (
    <section className="container-edge flex min-h-[70vh] flex-col justify-center py-20">
      <p className="font-mono text-[0.68rem] tracking-[0.18em] text-signal-text uppercase">
        404 / {dict.meta.title}
      </p>
      <p
        className="mt-6 font-display text-[clamp(7rem,24vw,20rem)] leading-[0.7] font-extralight text-transparent"
        style={{ WebkitTextStroke: "1px var(--ink)" }}
        aria-hidden="true"
      >
        404
      </p>
      <h1 className="display-md mt-8 max-w-[18ch]">{dict.notFound.title}</h1>
      <p className="lead mt-4 max-w-[44ch]">{dict.notFound.lead}</p>
      <div className="mt-8">
        <Button asChild size="lg">
          <Link href={home}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            {dict.notFound.back}
          </Link>
        </Button>
      </div>
    </section>
  );
}
