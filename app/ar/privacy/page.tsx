import type { Metadata } from "next";
import PrivacyPage from "../../privacy-page";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  lang: "ar",
  path: "/ar/privacy/",
  alternates: { en: "/privacy/", zh: "/zh/privacy/", ar: "/ar/privacy/" },
  title: "الخصوصية وبيانات النشرة | RedSeaRate",
  description: "كيف تستخدم نشرة RedSeaRate الاختيارية بريدك الإلكتروني، وكيف تتعامل Substack مع التسجيل، وكيفية إلغاء الاشتراك أو طلب الحذف.",
});

export default function Page() {
  return <PrivacyPage lang="ar" />;
}
