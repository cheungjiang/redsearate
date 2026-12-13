import type { Metadata } from "next";
import RatesPage from "../../rates-page";
import { homeData } from "../../../lib/site-data";
import { indexSentences, pageMetadata, ratesJsonLd } from "../../../lib/seo";
import { JsonLd } from "../../json-ld";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/rates/",
  alternates: { en: "/rates/", zh: "/zh/rates/", ar: "/ar/rates/" },
  title: "Red Sea Freight Rates (40HQ Index): China to Jeddah, Sokhna, Aqaba, Djibouti & Port Sudan | RedSeaRate",
  description:
    "Current 40HQ medians from China to Jeddah, Sokhna, Aqaba, Djibouti, Port Sudan and Jebel Ali, with 20GP and 40HQ references by origin port.",
});

export default async function Page() {
  const { snapshot, index, daily, simulation, jebelAli } = await homeData();
  return (
    <>
      <JsonLd data={ratesJsonLd("en")} />
      <RatesPage lang="en" snapshot={snapshot} index={index} daily={daily} summary={indexSentences(index, snapshot.today, "en")} simulation={simulation} jebelAli={jebelAli} />
    </>
  );
}
