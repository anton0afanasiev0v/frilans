import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/case-page";
import { demos, getDemo } from "@/content/demos";
import { site } from "@/content/site";
import { buildMetadata } from "@/lib/page-metadata";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return demos.map((demo) => ({ slug: demo.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemo(slug);
  if (!demo) return {};

  return buildMetadata({
    locale: "en",
    title: `${demo.title} — ${site.name.en}`,
    description: demo.summary.en,
    path: `/work/${demo.slug}`,
    image: demo.cover.src,
  });
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const demo = getDemo(slug);
  if (!demo) notFound();

  return <CasePage demo={demo} locale="en" />;
}
