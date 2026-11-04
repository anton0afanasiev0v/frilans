import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { getDictionary } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/page-metadata";

const dict = getDictionary("ru");

export const metadata: Metadata = buildMetadata({
  locale: "ru",
  title: dict.meta.title,
  description: dict.meta.description,
  path: "/",
});

export default function Page() {
  return <HomePage locale="ru" />;
}
