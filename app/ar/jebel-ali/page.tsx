import type { Metadata } from "next";
import JebelAliPage from "../../jebel-ali-page";
import { JEBEL_ALI_SLUG, jebelAliDescription, jebelAliSeoTitle } from "../../../lib/jebel-ali";
import { pageMetadata } from "../../../lib/seo";
import { shanghaiDate } from "../../../lib/rates";

export function generateMetadata(): Metadata {
  const today = shanghaiDate();
  return pageMetadata({
    lang: "ar",
    path: `/ar/${JEBEL_ALI_SLUG}/`,
    alternates: { en: `/${JEBEL_ALI_SLUG}/`, zh: `/zh/${JEBEL_ALI_SLUG}/`, ar: `/ar/${JEBEL_ALI_SLUG}/` },
    title: jebelAliSeoTitle("ar"),
    description: jebelAliDescription(today, "ar"),
    type: "article",
  });
}

export default function Page() {
  return <JebelAliPage lang="ar" today={shanghaiDate()} />;
}
