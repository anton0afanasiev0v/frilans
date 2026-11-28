import type { Demo } from "@/content/demos";
import { site } from "@/content/site";
import type { Locale } from "@/content/site";
import { absolute, pageUrl, siteUrl } from "@/lib/site-url";

type JsonLdProps =
  | { type: "profile"; locale: Locale }
  | { type: "work"; locale: Locale; demo: Demo };

export function JsonLd(props: JsonLdProps) {
  if (props.type === "work") {
    const { demo, locale } = props;
    const data = {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: demo.title,
      description: demo.summary[locale],
      dateCreated: demo.year,
      genre: demo.tags[locale],
      keywords: demo.stack.join(", "),
      creator: {
        "@type": "Person",
        name: site.name[props.locale],
        url: pageUrl("/"),
      },
      url: pageUrl(
        locale === "ru" ? `/work/${demo.slug}` : `/en/work/${demo.slug}`,
      ),
      image: absolute(demo.cover.src),
      inLanguage: locale,
    };

    return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      />
    );
  }

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: site.name[props.locale],
        jobTitle: site.role[props.locale],
        url: pageUrl("/"),
        email: site.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Saint Petersburg",
          addressCountry: "RU",
        },
        sameAs: [site.telegramUrl, site.githubUrl],
        knowsAbout: site.stack.flatMap((group) => group.items),
        description: site.heroStatement[props.locale],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: pageUrl("/"),
        name: site.name[props.locale],
        inLanguage: props.locale,
        publisher: { "@id": `${siteUrl}/#person` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
