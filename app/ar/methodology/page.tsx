import type { Metadata } from "next";
import MethodologyPage from "../../methodology-page";
import { getMethodology } from "../../../lib/content-store";
import { pageMetadata } from "../../../lib/seo";

export function generateMetadata(): Metadata {
  const content = getMethodology();
  return pageMetadata({
    lang: "ar",
    path: "/ar/methodology/",
    alternates: { en: "/methodology/", zh: "/zh/methodology/", ar: "/ar/methodology/" },
    title: `${content.title.ar ?? content.title.en} | RedSeaRate`,
    description: content.description.ar ?? content.description.en,
    type: "article",
  });
}

export default function Page() {
  return <MethodologyPage lang="ar" content={getMethodology()} />;
}
