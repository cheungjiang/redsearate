import type { Metadata } from "next";
import Home from "../site";
import { getGuides, getHomeFaqs } from "../../lib/content-store";
import { homeData } from "../../lib/site-data";
import { homeJsonLd, pageMetadata } from "../../lib/seo";
import { JsonLd } from "../json-ld";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/",
  alternates: { en: "/", zh: "/zh/", ar: "/ar/" },
  title: "أسعار الشحن البحري من الصين إلى البحر الأحمر والتقديرات | RedSeaRate",
  description:
    "الشحن البحري من الصين إلى جدة والسخنة والعقبة وجيبوتي وبورتسودان: مؤشر سوق 40HQ المباشر، وتقديرات الحاويات الكاملة والمجمعة، ومدد النقل، وطلبات الحجز.",
});

export default async function Page() {
  const data = await homeData();
  const faqs = getHomeFaqs();
  return (
    <>
      <JsonLd data={homeJsonLd("ar", data.contact.whatsapp, faqs)} />
      <Home lang="ar" {...data} guides={getGuides()} faqs={faqs} />
    </>
  );
}
