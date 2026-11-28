import type { Locale } from "@/content/site";
import { asset, basePath, isExternal } from "@/lib/site-url";

export { asset, basePath, isExternal };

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
