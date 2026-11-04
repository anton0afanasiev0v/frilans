import type { Demo } from "@/content/demos";
import { site } from "@/content/site";
import type { Locale } from "@/content/site";

type JsonLdProps =
  | { type: "profile"; locale: Locale }
  | { type: "work"; locale: Locale; demo: Demo };

export function JsonLd(props: JsonLdProps) {
  const base = `https://${site.domain}`;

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
        url: base,
      },
      url: `${base}${locale === "ru" ? "" : "/en"}/work/${demo.slug}`,
      image: `${base}${demo.cover.src}`,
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
        "@id": `${base}/#person`,
        name: site.name[props.locale],
        jobTitle: site.role[props.locale],
        url: base,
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
        "@id": `${base}/#website`,
        url: base,
        name: site.name[props.locale],
        inLanguage: props.locale,
        publisher: { "@id": `${base}/#person` },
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
