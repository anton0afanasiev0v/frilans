import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { fontClassName } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Страница не найдена",
  description: "Такой страницы нет. / This page does not exist.",
};

export default function GlobalNotFound() {
  return (
    <html lang="ru" className={cn(fontClassName, "h-full")}>
      <body className="flex min-h-full flex-col bg-paper text-ink antialiased">
        <main className="container-edge flex min-h-screen flex-col justify-center py-16">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <Link
              href="/"
              className="font-display text-[0.72rem] font-semibold tracking-[0.08em] uppercase"
            >
              {site.name.ru}
            </Link>
            <span className="mono-meta text-ink-muted">
              {site.role.ru} · 2026
            </span>
          </div>

          <p className="eyebrow mt-10 text-signal-text">404 / Not found</p>
          <p
            className="mt-4 font-display text-[clamp(7rem,24vw,20rem)] leading-[0.7] font-extralight text-transparent"
            style={{ WebkitTextStroke: "1px var(--ink)" }}
            aria-hidden="true"
          >
            404
          </p>

          <div className="mt-10 grid grid-cols-12 gap-6">
            <div className="col-span-12 md:col-span-7">
              <h1 className="display-md max-w-[18ch]">Страница улетела</h1>
              <p className="lead mt-4 max-w-[44ch]">
                Такой страницы нет. Возможно, она переехала или ещё не написана.
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                This page does not exist. It may have moved or hasn’t been
                written yet.
              </p>
            </div>

            <div className="col-span-12 flex flex-wrap items-start gap-3 md:col-span-5 md:justify-end">
              <Button asChild size="lg">
                <Link href="/">
                  <ArrowLeft data-icon="inline-start" aria-hidden="true" />
                  На главную
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/en">
                  <Languages data-icon="inline-start" aria-hidden="true" />
                  Home
                </Link>
              </Button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
