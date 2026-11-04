import type { Locale } from "@/content/site";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function t<T>(value: Record<Locale, T>, locale: Locale): T {
  return value[locale];
}

export function localePath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "ru") return normalized;
  return normalized === "/" ? "/en" : `/en${normalized}`;
}

export function casePath(locale: Locale, slug: string): string {
  return localePath(locale, `/work/${slug}`);
}

export function switchLocalePath(pathname: string, next: Locale): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const withoutLocale =
    clean === "/en" ? "/" : clean.startsWith("/en/") ? clean.slice(3) : clean;
  if (next === "ru") return withoutLocale || "/";
  return withoutLocale === "/" ? "/en" : `/en${withoutLocale}`;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

export function asset(path: string): string {
  if (isExternal(path)) return path;
  return `${basePath}${path}`;
}
