import type { Metadata } from "next";
import RatesPage from "../../rates-page";
import { homeData } from "../../../lib/site-data";
import { indexSentences, pageMetadata, ratesJsonLd } from "../../../lib/seo";
import { JsonLd } from "../../json-ld";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/rates/",
  alternates: { en: "/rates/", zh: "/zh/rates/", ar: "/ar/rates/" },
  title: "مؤشر أسعار الشحن 40HQ من الصين إلى البحر الأحمر | RedSeaRate",
  description:
    "الوسائط الحالية لأسعار السوق 40HQ من الصين إلى جدة والسخنة والعقبة وجيبوتي وبورتسودان، مع مراجع 20GP و40HQ حسب ميناء الشحن.",
});

export default async function Page() {
  const { snapshot, index, daily, simulation, jebelAli } = await homeData();
  return (
    <>
      <JsonLd data={ratesJsonLd("ar")} />
      <RatesPage lang="ar" snapshot={snapshot} index={index} daily={daily} summary={indexSentences(index, snapshot.today, "ar")} simulation={simulation} jebelAli={jebelAli} />
    </>
  );
}
