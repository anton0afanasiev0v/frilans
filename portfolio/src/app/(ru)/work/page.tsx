import type { Metadata } from "next";
import { WorkIndex } from "@/components/work-index";
import { getDictionary } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/page-metadata";

const dict = getDictionary("ru");

export const metadata: Metadata = buildMetadata({
  locale: "ru",
  title: dict.meta.workTitle,
  description: dict.meta.workDescription,
  path: "/work",
});

export default function Page() {
  return <WorkIndex locale="ru" />;
}
