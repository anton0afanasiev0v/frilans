import { site } from "@/content/site";

const fallbackSiteUrl = `https://${site.domain}`;
const configuredSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || fallbackSiteUrl
).replace(/\/+$/, "");

function basePathFromUrl(url: string) {
  try {
    return new URL(url).pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

/**
 * Absolute site root, including basePath when the site lives in a sub-folder.
 * Examples:
 * - https://anton0afanasiev0v.github.io/frilans
 * - https://frilans.ru
 */
export const siteUrl = configuredSiteUrl;

/**
 * Path prefix for the deployment. GitHub project pages use "/frilans",
 * a custom domain uses an empty string.
 */
export const basePath =
  configuredBasePath !== undefined
    ? configuredBasePath.replace(/\/+$/, "")
    : basePathFromUrl(siteUrl);

export function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

/** Prefix a public asset path with basePath. */
export function asset(path: string) {
  if (isExternal(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${basePath}${normalized}`;
}

/** Absolute URL for a file-like path (no trailing slash is added). */
export function absolute(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${normalized === "/" ? "/" : normalized}`;
}

/** Absolute URL for a page, matching `trailingSlash: true`. */
export function pageUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `${siteUrl}/`;

  const trimmed = normalized.replace(/\/+$/, "");
  const looksLikeFile = /\.[a-z0-9]+$/i.test(trimmed);
  return `${siteUrl}${looksLikeFile ? trimmed : `${trimmed}/`}`;
}
