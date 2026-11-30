import type { Metadata } from "next";
import RatesPage from "../../rates-page";
import { homeData } from "../../../lib/site-data";
import { indexSentences, pageMetadata, ratesJsonLd } from "../../../lib/seo";
import { JsonLd } from "../../json-ld";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/rates/",
  alternates: { en: "/rates/", zh: "/zh/rates/" },
  title: "China to Red Sea 40HQ Freight Rate Index | RedSeaRate",
  description:
    "Current 40HQ market medians from China to Jeddah, Sokhna, Aqaba, Djibouti and Port Sudan, with 20GP and 40HQ references by origin port.",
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
