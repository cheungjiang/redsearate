import type { Metadata } from "next";
import FaqPage from "../../faq-page";
import { getFaqPageItems } from "../../../lib/content-store";
import { faqItems, faqRows } from "../../../lib/faq";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/faq/",
  alternates: { en: "/faq/", zh: "/zh/faq/", ar: "/ar/faq/" },
  title: "الأسئلة الشائعة حول الشحن في البحر الأحمر: العبور والأسعار والحجز | RedSeaRate",
  description:
    "الصين إلى جدة والسخنة والعقبة وجيبوتي وبورتسودان: مدة العبور، وأسعار 20GP / 40GP / 40HQ، وخطوات الحجز، وروابط الوثائق.",
});

export default function Page() {
  const rows = faqRows();
  return <FaqPage lang="ar" rows={rows} items={[...faqItems("ar", rows), ...getFaqPageItems("ar")]} />;
}
