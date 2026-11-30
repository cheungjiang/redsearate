import type { Metadata } from "next";
import FaqPage from "../../faq-page";
import { getFaqPageItems } from "../../../lib/content-store";
import { faqItems, faqRows } from "../../../lib/faq";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/faq/",
  alternates: { en: "/faq/", zh: "/zh/faq/" },
  title: "Red Sea Shipping FAQ: Transit, Rates & Booking | RedSeaRate",
  description:
    "China to Jeddah, Sokhna, Aqaba, Djibouti and Port Sudan: transit times, 20GP/40GP/40HQ rates, booking steps and document links.",
});

export default function Page() {
  const rows = faqRows();
  return <FaqPage lang="ar" rows={rows} items={[...faqItems("ar", rows), ...getFaqPageItems("ar")]} />;
}
