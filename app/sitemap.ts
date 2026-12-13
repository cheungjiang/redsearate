import { getGuides, getMethodology } from "../lib/content-store";
import { countries } from "../lib/countries";
import { JEBEL_ALI_SLUG } from "../lib/jebel-ali";
import { marketBriefSitemap } from "../lib/market-brief.server";
import { lanePath } from "../lib/lanes";
import { getLanePlan } from "../lib/lanes.server";
import { shanghaiDate } from "../lib/rates";
import { GUIDES_UPDATED, SITE } from "../lib/seo";

export const dynamic = "force-static";

export default async function sitemap() {
  const today = shanghaiDate();
  const guides = getGuides();
  const methodology = getMethodology();
  const lanes = await getLanePlan();
  // Arabic URLs are listed only once the page has real Arabic content;
  // the /ar/ routes exist for plumbing, but an Arabic URL must not claim
  // English fallback text as Arabic. Guides gate on a published ar doc;
  // the fixed pages below all carry Arabic copy.
  type PageEntry = { en: string; zh: string; ar?: string; modified: string };
  const pages: PageEntry[] = [
    { en: "/", zh: "/zh/", ar: "/ar/", modified: today },
    { en: "/rates/", zh: "/zh/rates/", ar: "/ar/rates/", modified: today },
    { en: "/faq/", zh: "/zh/faq/", ar: "/ar/faq/", modified: today },
    { en: "/methodology/", zh: "/zh/methodology/", ar: "/ar/methodology/", modified: methodology.updated },
    { en: "/privacy/", zh: "/zh/privacy/", ar: "/ar/privacy/", modified: "2026-11-24" },
    ...countries.map(({ slug }) => ({ en: `/${slug}/`, zh: `/zh/${slug}/`, ar: `/ar/${slug}/`, modified: today })),
    ...[...new Set([...lanes.active, ...lanes.curated].map(({ slug }) => slug))].map((slug) => ({
      en: lanePath(slug, "en"),
      zh: lanePath(slug, "zh"),
      ar: lanePath(slug, "ar"),
      modified: today,
    })),
    { en: `/${JEBEL_ALI_SLUG}/`, zh: `/zh/${JEBEL_ALI_SLUG}/`, ar: `/ar/${JEBEL_ALI_SLUG}/`, modified: today },
    ...guides.map((guide) => ({
      en: `/guides/${guide.slug}/`,
      zh: `/zh/guides/${guide.slug}/`,
      ...(guide.title.ar ? { ar: `/ar/guides/${guide.slug}/` } : {}),
      modified: guide.updated ?? GUIDES_UPDATED,
    })),
    ...marketBriefSitemap(),
  ];
  return pages.flatMap(({ en, zh, ar, modified }) =>
    [en, zh, ar].filter((path): path is string => Boolean(path)).map((path) => ({
      url: `${SITE}${path}`,
      lastModified: modified,
      alternates: { languages: { en: `${SITE}${en}`, "zh-CN": `${SITE}${zh}`, ...(ar ? { ar: `${SITE}${ar}` } : {}), "x-default": `${SITE}${en}` } },
    })),
  );
}
