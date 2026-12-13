import type { Metadata } from "next";
import type { Guide, Localized } from "./content.ts";
import { destinations, extraOriginArNames, extraOriginNames, origins } from "./rates.ts";
import type { Country, CountryStats } from "./countries.ts";
import { JEBEL_ALI_SLUG, JEBEL_ALI_TITLE, jebelAliDescription, jebelAliFaqs } from "./jebel-ali.ts";
import { briefDescription, briefHeading, briefIndexDescription, briefIndexTitle, briefPath, type MarketBrief } from "./market-brief.ts";
import { INDEX_WINDOW_DAYS, type IndexEntry } from "./platform.ts";

export const SITE = "https://redsearate.com";
export const GUIDES_PUBLISHED = "2026-10-24";
export const GUIDES_UPDATED = "2026-11-08";
// First publication of the country and Jebel Ali landing pages (git history).
export const PAGES_PUBLISHED = "2026-11-08";
export const METHODOLOGY_UPDATED = "2026-11-23";
export const METHODOLOGY_TITLE = {
  en: "How RedSeaRate Builds Its Rate Index",
  zh: "红海运价指数的方法与边界",
  ar: "كيف يبني RedSeaRate مؤشر الأسعار",
} as const;
export const METHODOLOGY_DESCRIPTION = {
  en: "How RedSeaRate collects China–Red Sea 40HQ quotes, builds the 28-day median, removes outliers and what the index leaves out.",
  zh: "红海运价指数如何收集中国至红海 40HQ 报价、计算近 28 天中位数、剔除离群值，以及这些数字不包含什么。",
  ar: "كيف يجمع RedSeaRate عروض 40HQ من الصين إلى البحر الأحمر، ويحسب وسيط 28 يومًا، ويزيل القيم الشاذة، وما الذي لا يشمله المؤشر.",
} as const;
type Lang = "en" | "zh" | "ar";
const home = (lang: Lang) => (lang === "zh" ? "/zh/" : lang === "ar" ? "/ar/" : "/");

export function pageMetadata({
  lang,
  path,
  alternates,
  title,
  description,
  type = "website",
}: {
  lang: Lang;
  path: string;
  alternates: { en: string; zh: string; ar?: string };
  title: string;
  description: string;
  type?: "website" | "article";
}): Metadata {
  const image = {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt: lang === "zh" ? "中国至红海海运集装箱船" : "Container ship sailing from China to the Red Sea",
  };
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: { en: alternates.en, "zh-CN": alternates.zh, ...(alternates.ar ? { ar: alternates.ar } : {}), "x-default": alternates.en },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "RedSeaRate",
      locale: lang === "zh" ? "zh_CN" : lang === "ar" ? "ar_SA" : "en_US",
      alternateLocale: lang === "zh" ? "en_US" : lang === "ar" ? "en_US" : "zh_CN",
      type,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

const RED_SEA_AREA = ["Saudi Arabia", "Egypt", "Jordan", "Djibouti", "Sudan"];

// A square mark Google can crop cleanly. The wide lockup is for the page
// header and footer, not for structured data.
const organizationLogo = {
  "@type": "ImageObject",
  url: `${SITE}/apple-touch-icon.png`,
  width: 498,
  height: 498,
};

const organization = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "RedSeaRate",
  url: `${SITE}/`,
  logo: organizationLogo,
  description: "Ocean freight rates, estimates and booking inquiries from China to Red Sea ports and Jebel Ali.",
  areaServed: [...RED_SEA_AREA, "United Arab Emirates"],
};

export function homeJsonLd(
  lang: Lang,
  whatsapp: string[] = [],
  homeFaqs: { q: Localized; a: Localized }[] = [],
) {
  const zh = lang === "zh";
  const contactPoints = whatsapp.map((telephone) => ({
    "@type": "ContactPoint",
    contactType: "sales",
    telephone,
    url: `${SITE}${home(lang)}#estimate`,
    availableLanguage: ["English", "Chinese", "Arabic"],
    areaServed: organization.areaServed,
  }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      contactPoints.length ? { ...organization, contactPoint: contactPoints } : organization,
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: `${SITE}/`,
        name: "RedSeaRate",
        alternateName: "红海运价",
        description: "China to Red Sea ocean freight rates, estimates and booking inquiries.",
        inLanguage: ["en", "zh-CN", "ar"],
        publisher: { "@id": organization["@id"] },
      },
      {
        "@type": "Service",
        "@id": `${SITE}/#service`,
        name: zh ? "中国至红海海运" : lang === "ar" ? "الشحن البحري من الصين إلى البحر الأحمر" : "China to Red Sea ocean freight",
        serviceType: zh ? "海运整箱（FCL）与拼箱（LCL）" : lang === "ar" ? "الشحن البحري (حاويات كاملة FCL وحاويات مجمعة LCL)" : "Ocean freight (FCL and LCL)",
        description: zh
          ? "从上海、宁波、深圳、青岛和南沙起运至吉达、苏赫纳、亚喀巴、吉布提和苏丹港的港到港海运，提供市场运价参考与订舱询价。"
          : lang === "ar"
          ? "الشحن البحري من ميناء إلى ميناء من شنغهاي ونينغبو وشنتشن وتشينغداو ونانشا إلى جدة والسخنة والعقبة وجيبوتي وبورتسودان، مع مراجع أسعار السوق وطلبات الحجز."
          : "Port-to-port ocean freight from Shanghai, Ningbo, Shenzhen, Qingdao and Nansha to Jeddah, Sokhna, Aqaba, Djibouti and Port Sudan, with market rate references and booking inquiries.",
        url: `${SITE}${home(lang)}`,
        provider: { "@id": organization["@id"] },
        areaServed: RED_SEA_AREA,
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: `${SITE}${home(lang)}#estimate`,
        },
      },
      ...(homeFaqs.length
        ? [{
            "@type": "FAQPage",
            url: `${SITE}${home(lang)}`,
            inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
            isPartOf: { "@id": `${SITE}/#website` },
            mainEntity: homeFaqs.map((f) => ({
              "@type": "Question",
              name: zh ? f.q.zh : lang === "ar" ? (f.q.ar ?? f.q.en) : f.q.en,
              acceptedAnswer: { "@type": "Answer", text: zh ? f.a.zh : lang === "ar" ? (f.a.ar ?? f.a.en) : f.a.en },
            })),
          }]
        : []),
    ],
  };
}

const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE}${item.path}`,
  })),
});

export function faqPageJsonLd(items: { q: string; a: string }[], lang: Lang, path: string) {
  const zh = lang === "zh";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        url: `${SITE}${path}`,
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        mainEntity: items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      breadcrumbs([
        { name: "RedSeaRate", path: home(lang) },
        { name: zh ? "常见问题" : lang === "ar" ? "الأسئلة الشائعة" : "FAQ", path },
      ]),
    ],
  };
}

export type MethodologyMeta = {
  title: Localized;
  description: Localized;
  published: string;
  updated: string;
};

export function methodologyJsonLd(
  lang: Lang,
  meta: MethodologyMeta = {
    title: METHODOLOGY_TITLE,
    description: METHODOLOGY_DESCRIPTION,
    published: PAGES_PUBLISHED,
    updated: METHODOLOGY_UPDATED,
  },
) {
  const zh = lang === "zh";
  const path = `${lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : ""}/methodology/`;
  const title = zh ? meta.title.zh : lang === "ar" ? (meta.title.ar ?? meta.title.en) : meta.title.en;
  const description = zh ? meta.description.zh : lang === "ar" ? (meta.description.ar ?? meta.description.en) : meta.description.en;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        datePublished: meta.published,
        dateModified: meta.updated,
        image: `${SITE}/og.jpg`,
        mainEntityOfPage: `${SITE}${path}`,
        author: { "@id": organization["@id"] },
        publisher: organization,
      },
      breadcrumbs([
        { name: "RedSeaRate", path: home(lang) },
        { name: zh ? "方法与数据" : lang === "ar" ? "المنهجية" : "Methodology", path },
      ]),
    ],
  };
}

export function guideJsonLd(guide: Guide, lang: Lang) {
  const zh = lang === "zh";
  const path = `${lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : ""}/guides/${guide.slug}/`;
  const title = zh ? guide.title.zh : lang === "ar" ? (guide.title.ar ?? guide.title.en) : guide.title.en;
  const graph: object[] = [
    {
      "@type": "Article",
      headline: title,
      description: guideDescription(guide, lang),
      inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
      datePublished: guide.published ?? GUIDES_PUBLISHED,
      dateModified: guide.updated ?? GUIDES_UPDATED,
      image: `${SITE}/og.jpg`,
      mainEntityOfPage: `${SITE}${path}`,
      author: { "@id": organization["@id"] },
      publisher: organization,
    },
  ];
  if (guide.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      url: `${SITE}${path}`,
      inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
      mainEntity: guide.faqs.map((faq) => ({
        "@type": "Question",
        name: zh ? faq.q.zh : lang === "ar" ? (faq.q.ar ?? faq.q.en) : faq.q.en,
        acceptedAnswer: { "@type": "Answer", text: zh ? faq.a.zh : lang === "ar" ? (faq.a.ar ?? faq.a.en) : faq.a.en },
      })),
    });
  }
  graph.push(breadcrumbs([
    { name: "RedSeaRate", path: home(lang) },
    { name: zh ? "指南" : lang === "ar" ? "الأدلة" : "Guides", path: `${home(lang)}#guides` },
    { name: title, path },
  ]));
  return { "@context": "https://schema.org", "@graph": graph };
}

export function guideDescription(guide: Guide, lang: Lang) {
  const lead = lang === "zh" ? guide.lead.zh : lang === "ar" ? (guide.lead.ar ?? guide.lead.en) : guide.lead.en;
  const limit = lang === "zh" ? 80 : 155;
  return lead.length > limit ? `${lead.slice(0, limit - 1).trimEnd()}…` : lead;
}

// A guide's H1 stays the short on-page title. The query-aligned title and
// description are search metadata only, written per guide so the snippet
// names the concrete fact a searcher is looking for (the 19-digit code,
// the ECTN, the cost question) instead of repeating the H1.
type GuideSeo = { en: { title: string; description: string }; zh: { title: string; description: string } };
const GUIDE_SEO: Record<string, GuideSeo> = {
  "shipping-to-jeddah-saber": {
    en: {
      title: "Shipping to Jeddah: SABER Certificate Requirements in 5 Steps | RedSeaRate",
      description: "A Jeddah shipment needs a shipment certificate (SCoC) at SAR 350 before VAT, valid for 90 days, and the HS code sets which SABER certificate requirements apply.",
    },
    zh: {
      title: "运往吉达：SABER 证书要求分五步 | RedSeaRate",
      description: "吉达每一票货都要装运证书（SCoC），费用 SAR 350（不含增值税），有效期 90 天，HS 编码决定具体的 SABER 证书要求。",
    },
  },
  "shipping-to-sokhna-acid": {
    en: {
      title: "ACID Number Egypt: 19-Digit Code in 3 Steps | RedSeaRate",
      description: "Sokhna needs the 19-digit ACID on the documents. The importer files it on NAFEZA, the exporter uploads on CargoX — the 3-step sequence for a Sokhna shipment.",
    },
    zh: {
      title: "埃及 ACID 号：19 位编码三步搞定 | RedSeaRate",
      description: "苏赫纳出运要在单证上放 19 位 ACID 号，进口商在 NAFEZA 申报，出口商在 CargoX 上传，三步流程一次说清。",
    },
  },
  "djibouti-import-clearance-ethiopia-transit": {
    en: {
      title: "Djibouti to Ethiopia Transit: ECTN & Clearance | RedSeaRate",
      description: "Djibouti is two flows in one port: local cargo and Ethiopia-bound transit. The ECTN and the Ethiopia import file decide which one you are in.",
    },
    zh: {
      title: "吉布提清关与埃塞过境：ECTN 指南 | RedSeaRate",
      description: "吉布提一个港两条流：本地货与埃塞过境货，ECTN 与埃塞进口文件决定你走哪一条。",
    },
  },
  "red-sea-freight-rate-factors": {
    en: {
      title: "Red Sea Freight Rates: What Moves the Price? | RedSeaRate",
      description: "A Red Sea rate moves when capacity, demand, empty boxes or the routing changes. Compare two quotes only when the scope matches — here is what to check first.",
    },
    zh: {
      title: "红海运价怎么动：容量、需求与航线 | RedSeaRate",
      description: "红海运价跟着舱位、需求、空箱和航线走，两份报价只有口径一致才能比，先看这几项再比价。",
    },
  },
  "jeddah-sokhna-aqaba-gateway": {
    en: {
      title: "Jeddah, Sokhna or Aqaba: Which Gateway? | RedSeaRate",
      description: "Pick the Red Sea port that serves your consignee. The cheapest port-to-port rate is not always the cheapest once trucking and customs are included.",
    },
    zh: {
      title: "吉达、苏赫纳还是亚喀巴：选哪个门户港 | RedSeaRate",
      description: "按收货人选红海门户港，港到港最便宜的不一定是全程最便宜的，拖车与清关算进去再比。",
    },
  },
  "red-sea-vs-jebel-ali": {
    en: {
      title: "Red Sea vs Jebel Ali: Which Gateway Costs Less? | RedSeaRate",
      description: "Jebel Ali is in Dubai, not on the Red Sea. The right gateway depends on the final address, the import regime and the inland leg — not just the ocean rate.",
    },
    zh: {
      title: "红海还是杰贝阿里：哪个门户更便宜 | RedSeaRate",
      description: "杰贝阿里在迪拜，不在红海，选哪个门户看最终地址、进口制度和内陆段，不只看海运费。",
    },
  },
};

export function guideSeoTitle(guide: Guide, lang: Lang) {
  const override = GUIDE_SEO[guide.slug];
  if (override && lang !== "ar") return lang === "zh" ? override.zh.title : override.en.title;
  return `${lang === "zh" ? guide.title.zh : lang === "ar" ? (guide.title.ar ?? guide.title.en) : guide.title.en} | RedSeaRate`;
}

export function guideSeoDescription(guide: Guide, lang: Lang) {
  const override = GUIDE_SEO[guide.slug];
  if (override && lang !== "ar") return lang === "zh" ? override.zh.description : override.en.description;
  return guideDescription(guide, lang);
}

const portName = (entry: IndexEntry, lang: Lang) => (lang === "zh" ? entry.port.zh : lang === "ar" ? entry.port.ar : entry.port.id);

// One answer-first sentence per port, built only from computed index values.
export function indexSentences(index: IndexEntry[], today: string, lang: Lang) {
  return index.map((entry) => {
    const name = portName(entry, lang);
    if (entry.median === null)
      return lang === "zh"
        ? `${name}：近 ${INDEX_WINDOW_DAYS} 天暂无 40HQ 市场报价。`
        : lang === "ar"
        ? `حتى ${today}، لا توجد عروض أسعار سوقية 40HQ إلى ${name} خلال آخر ${INDEX_WINDOW_DAYS} يومًا.`
        : `${name}: no 40HQ market quotes in the last ${INDEX_WINDOW_DAYS} days yet.`;
    const price = `US$${entry.median.toLocaleString("en-US")}`;
    const change = entry.weekChange === null
      ? ""
      : lang === "zh"
        ? `，周环比 ${entry.weekChange > 0 ? "+" : ""}${entry.weekChange.toFixed(1)}%`
        : lang === "ar"
        ? `، التغير الأسبوعي ${entry.weekChange > 0 ? "+" : ""}${entry.weekChange.toFixed(1)}%`
        : `, ${entry.weekChange > 0 ? "+" : ""}${entry.weekChange.toFixed(1)}% week on week`;
    return lang === "zh"
      ? `截至 ${today}，中国至${name} 40HQ 海运市场中位数为每柜 ${price}（近 ${INDEX_WINDOW_DAYS} 天 ${entry.sampleSize} 条报价${change}）。`
      : lang === "ar"
      ? `حتى ${today}، يبلغ وسيط 40HQ للشحن البحري من الصين إلى ${name} ${price} للحاوية (${entry.sampleSize} عرض سعر خلال آخر ${INDEX_WINDOW_DAYS} يومًا${change}).`
      : `As of ${today}, the median 40HQ ocean freight market rate from China to ${name} is ${price} per container (${entry.sampleSize} ${entry.sampleSize === 1 ? "quote" : "quotes"} in the last ${INDEX_WINDOW_DAYS} days${change}).`;
  });
}

const joinNames = (names: string[], lang: Lang) => {
  if (names.length <= 1) return names[0] ?? "";
  if (lang === "zh") return names.length === 2 ? `${names[0]}和${names[1]}` : `${names.slice(0, -1).join("、")}和${names.at(-1)}`;
  if (lang === "ar") return names.length === 2 ? `${names[0]} و${names[1]}` : `${names.slice(0, -1).join("، ")} و${names.at(-1)}`;
  return names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
};

// One paragraph for the homepage index: the lowest median, then every port's quote count.
// Every figure comes from the index. Ports without a median are counted as zero quotes.
export function marketBrief(index: IndexEntry[], today: string, lang: Lang) {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const name = (entry: IndexEntry) => portName(entry, lang);
  const quotes = (n: number) => ar ? `${n} عرض سعر` : zh ? `${n} 条` : `${n} ${n === 1 ? "quote" : "quotes"}`;
  const counts = ar
    ? `عدد العروض حسب الميناء: ${index.map((entry) => `${name(entry)} ${entry.sampleSize ?? 0}`).join("، ")}.`
    : zh
    ? `各港报价数：${index.map((entry) => `${name(entry)} ${entry.sampleSize ?? 0} 条`).join("，")}。`
    : `Quote counts: ${index.map((entry) => `${name(entry)} ${entry.sampleSize ?? 0}`).join(", ")}.`;
  const priced = index.filter((entry) => entry.median !== null);
  if (priced.length === 0) {
    return ar
      ? `حتى ${today}، لا يوجد لدى أي من الموانئ الـ${index.length} عرض أسعار سوقي 40HQ خلال آخر ${INDEX_WINDOW_DAYS} يومًا.`
      : zh
      ? `截至 ${today}，${index.length} 个港口近 ${INDEX_WINDOW_DAYS} 天都没有 40HQ 市场报价。`
      : `As of ${today}, none of the ${index.length} ports has a 40HQ market quote in the last ${INDEX_WINDOW_DAYS} days.`;
  }
  const low = Math.min(...priced.map((entry) => entry.median!));
  const cheapest = priced.filter((entry) => entry.median === low);
  const price = `US$${low.toLocaleString("en-US")}`;
  if (priced.length === 1) {
    const only = priced[0];
    const lead = ar
      ? `حتى ${today}، ${name(only)} هو الميناء الوحيد من بين ${index.length} موانئ لديه وسيط 40HQ، بقيمة ${price} للحاوية (${quotes(only.sampleSize ?? 0)}).`
      : zh
      ? `截至 ${today}，${index.length} 个港口里只有${name(only)}有 40HQ 中位数，为每柜 ${price}（${quotes(only.sampleSize ?? 0)}）。`
      : `As of ${today}, ${name(only)} is the only one of the ${index.length} ports with a 40HQ median, at ${price} per container (${quotes(only.sampleSize ?? 0)}).`;
    return `${lead}${zh ? "" : " "}${counts}`;
  }
  const scope = priced.length === index.length
    ? (ar ? `من بين الموانئ الـ${index.length}` : zh ? `${index.length} 个港口里` : `of the ${index.length} ports`)
    : (ar ? "بين الموانئ التي لها قراءة" : zh ? "有读数的港口里" : "among the ports with a reading");
  const lead = cheapest.length === 1
    ? ar
      ? `حتى ${today}، ${name(cheapest[0])} لديه أدنى وسيط 40HQ ${scope}، بقيمة ${price} للحاوية (${quotes(cheapest[0].sampleSize ?? 0)}).`
      : zh
      ? `截至 ${today}，${scope} 40HQ 中位数最低的是${name(cheapest[0])}，每柜 ${price}（${quotes(cheapest[0].sampleSize ?? 0)}）。`
      : `As of ${today}, ${name(cheapest[0])} has the lowest 40HQ median ${scope}, at ${price} per container (${quotes(cheapest[0].sampleSize ?? 0)}).`
    : ar
      ? `حتى ${today}، ${joinNames(cheapest.map(name), lang)} يتشاركان أدنى وسيط 40HQ ${scope}، بقيمة ${price} للحاوية.`
      : zh
      ? `截至 ${today}，${scope}，${joinNames(cheapest.map(name), lang)}的 40HQ 中位数并列最低，均为每柜 ${price}。`
      : `As of ${today}, ${joinNames(cheapest.map(name), lang)} share the lowest 40HQ median ${scope}, at ${price} per container.`;
  return `${lead}${zh ? "" : " "}${counts}`;
}

export function ratesJsonLd(lang: Lang) {
  const zh = lang === "zh";
  const path = lang === "zh" ? "/zh/rates/" : lang === "ar" ? "/ar/rates/" : "/rates/";
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbs([
        { name: "RedSeaRate", path: home(lang) },
        { name: zh ? "航线运价" : lang === "ar" ? "الأسعار" : "Rates", path },
      ]),
    ],
  };
}

const money = (n: number) => `US$${n.toLocaleString("en-US")}`;

// Answer-first questions for a country page, written from the live statistics.
export function countryFaqs(country: Country, stats: CountryStats, today: string, lang: Lang) {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const port = destinations.find((d) => d.id === country.destination)!;
  const portName = ar ? port.ar : zh ? port.zh : port.id;
  const name = ar ? (country.name.ar ?? country.name.en) : zh ? country.name.zh : country.name.en;
  const originName = (id: string) =>
    ar ? origins.find((o) => o.id === id)?.ar ?? extraOriginArNames[id] ?? id
    : zh ? origins.find((o) => o.id === id)?.zh ?? extraOriginNames[id] ?? id
    : id;
  const hq = stats.containers["40HC"];
  const gp = stats.containers["20GP"];
  const quotes = (n: number) => (ar ? `${n} عرض سعر` : zh ? `${n} 条报价` : `${n} ${n === 1 ? "quote" : "quotes"}`);
  const faqs: { q: string; a: string }[] = [];
  faqs.push({
    q: ar ? `كم تبلغ تكلفة شحن حاوية من الصين إلى ${name}؟` : zh ? `中国到${name}一个集装箱海运费多少钱？` : `How much does it cost to ship a container from China to ${name}?`,
    a: hq
      ? ar
        ? `حتى ${today}، يبلغ وسيط 40HQ للشحن البحري من الصين إلى ${portName} ${money(hq.median)} للحاوية، استنادًا إلى ${quotes(hq.count)} خلال آخر ${INDEX_WINDOW_DAYS} يومًا (النطاق ${money(hq.low)}–${money(hq.high)}).${gp ? ` ووسيط 20GP هو ${money(gp.median)} (${quotes(gp.count)}).` : ""} وهذه أرقام الشحن البحري من ميناء إلى ميناء، ولا تشمل الرسوم المحلية والرسوم الجمركية والنقل الداخلي.`
        : zh
        ? `截至 ${today}，中国到${portName}的 40HQ 海运市场中位数为每柜 ${money(hq.median)}，基于近 ${INDEX_WINDOW_DAYS} 天的 ${quotes(hq.count)}（区间 ${money(hq.low)}–${money(hq.high)}）。${gp ? `20GP 中位数为 ${money(gp.median)}（${quotes(gp.count)}）。` : ""}以上为港到港海运费，不含港杂、关税和内陆运输。`
        : `As of ${today}, the median 40HQ ocean freight market rate from China to ${portName} is ${money(hq.median)} per container, based on ${quotes(hq.count)} in the last ${INDEX_WINDOW_DAYS} days (range ${money(hq.low)}–${money(hq.high)}).${gp ? ` The 20GP median is ${money(gp.median)} (${quotes(gp.count)}).` : ""} These are port-to-port ocean freight figures, excluding local charges, duty and inland transport.`
      : ar
        ? `لم تُجمع أي عروض أسعار سوقية 40HQ من الصين إلى ${portName} خلال آخر ${INDEX_WINDOW_DAYS} يومًا. اطلب عرض سعر.`
        : zh
        ? `近 ${INDEX_WINDOW_DAYS} 天暂未收集到中国到${portName}的 40HQ 市场报价，请直接询价。`
        : `We have no 40HQ market quotes from China to ${portName} in the last ${INDEX_WINDOW_DAYS} days. Ask us for a quote.`,
  });
  // Same rule for the answer box and this FAQ: only origins with at least 3
  // recent 40HQ quotes can be named. Fewer than that is not a conclusion.
  const MIN_ORIGIN_QUOTES = 3;
  const candidates = stats.origins.filter((o) => (o.containers["40HC"]?.count ?? 0) >= MIN_ORIGIN_QUOTES);
  const cheapest = candidates[0];
  const s = cheapest?.containers["40HC"];
  faqs.push({
    q: ar ? `من أي ميناء صيني يكون الشحن إلى ${portName} أرخص؟` : zh ? `从中国哪个港口出运到${portName}最便宜？` : `Which Chinese port is cheapest for shipping to ${portName}?`,
    a: !cheapest || !s
      ? ar
        ? "لا تزال العينات حسب ميناء الشحن لهذا الميناء قليلة — قارن الجدول أدناه مع أعداد العينات."
        : zh
        ? "该港口按起运港拆开的样本仍然偏少，请对照下方表格和样本量一起看。"
        : "Origin-level samples are still thin for this port — compare the table below together with the sample counts."
      : ar
        ? `خلال آخر ${INDEX_WINDOW_DAYS} يومًا، كان وسيط 40HQ الأدنى إلى ${portName} من ${originName(cheapest.origin)}، بقيمة ${money(s.median)} (${quotes(s.count)})، من بين ${candidates.length} ميناء شحن جرت مقارنتها، ضمن موانئ الشحن التي لديها ${MIN_ORIGIN_QUOTES} عروض أسعار على الأقل. أضف النقل بالشاحنة من مصنعك: فأقرب ميناء هو الأرخص في الغالب من حيث التكلفة الإجمالية.`
        : zh
        ? `近 ${INDEX_WINDOW_DAYS} 天的报价中，在至少有 ${MIN_ORIGIN_QUOTES} 条报价的起运港里，${originName(cheapest.origin)}出运的 40HQ 中位数最低，为 ${money(s.median)}（${quotes(s.count)}），共比较了 ${candidates.length} 个起运港。离工厂最近的港口加上拖车费，往往才是总成本最低的选择。`
        : `In the last ${INDEX_WINDOW_DAYS} days, ${originName(cheapest.origin)} had the lowest 40HQ median to ${portName}, at ${money(s.median)} (${quotes(s.count)}), out of ${candidates.length} origin ${candidates.length === 1 ? "port" : "ports"} compared, among origin ports with at least ${MIN_ORIGIN_QUOTES} quotes. Add trucking from your factory: the nearest port is often the cheapest in total.`,
  });
  faqs.push({
    q: ar ? `كم تستغرق مدة الشحن من الصين إلى ${name}؟` : zh ? `中国到${name}海运要多久？` : `How long does shipping from China to ${name} take?`,
    a: country.transit
      ? ar ? `${country.transit.range.ar ?? country.transit.range.en}. ${country.transit.note.ar ?? country.transit.note.en}` : zh ? `${country.transit.range.zh}。${country.transit.note.zh}` : `${country.transit.range.en}. ${country.transit.note.en}`
      : ar
        ? `الرحلات المباشرة من الصين إلى ${portName} محدودة، وكثير من البضائع يعيد الشحن، لذا تعتمد مدة النقل على الربط. أكّد المسار عند طلب عرض السعر.`
        : zh
        ? `中国到${portName}直航有限，很多货物需中转，时效取决于衔接情况，请在询价时确认航线。`
        : `Direct sailings from China to ${portName} are limited and much cargo is transhipped, so transit depends on the connection. Confirm the routing when you ask for a quote.`,
  });
  faqs.push({
    q: ar ? `ما المستندات اللازمة للشحن إلى ${name}؟` : zh ? `出运到${name}需要哪些文件？` : `What documents do I need to ship to ${name}?`,
    a: country.documents.slice(0, 2).map((d) => (ar ? (d.ar ?? d.en) : zh ? d.zh : d.en)).join(zh ? "" : " "),
  });
  return faqs;
}

export function countryDescription(country: Country, stats: CountryStats, lang: Lang) {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const port = destinations.find((d) => d.id === country.destination)!;
  const hq = stats.containers["40HC"];
  const transit = country.transit ? (ar ? (country.transit.range.ar ?? country.transit.range.en) : zh ? country.transit.range.zh : country.transit.range.en) : null;
  const documents = (() => {
    switch (country.slug) {
      case "shipping-from-china-to-saudi-arabia":
        return ar ? "مستندات سابر" : zh ? "SABER 单证" : "SABER documents";
      case "shipping-from-china-to-egypt":
        return ar ? "مستندات ACID" : zh ? "ACID 单证" : "ACID documents";
      case "shipping-from-china-to-jordan":
        return ar ? "مستندات التخليص في العقبة" : zh ? "亚喀巴清关单证" : "Aqaba customs documents";
      case "shipping-from-china-to-djibouti":
        return ar ? "مستندات ECTN والعبور إلى إثيوبيا" : zh ? "ECTN 与埃塞过境单证" : "ECTN and Ethiopia transit documents";
      case "shipping-from-china-to-sudan":
        return ar ? "مستندات ACD وSSMO" : zh ? "ACD 与 SSMO 单证" : "ACD and SSMO documents";
      default:
        return ar ? "مستندات الاستيراد" : zh ? "进口单证" : "import documents";
    }
  })();
  if (ar) {
    const price = hq ? `وسيط 40HQ من الصين إلى ${port.ar} هو ${money(hq.median)} (${hq.count} عرض سعر). ` : "";
    return `${price}قارن أسعار الشحن البحري 20GP و40HQ إلى ${port.ar} ${hq ? "حسب ميناء الشحن" : "من شنغهاي ونينغبو وشنتشن وتشينغداو ونانشا"}${transit ? `، مدة النقل ${transit}` : ""} مع ${documents}.`;
  }
  if (zh) {
    const price = hq ? `中国到${port.zh} 40HQ 中位数 ${money(hq.median)}（${hq.count} 条报价）。` : "";
    return `${price}对比上海、宁波、深圳、青岛、南沙到${port.zh}的 20GP/40HQ 海运费（红海航线）${transit ? `、${transit}航程` : ""}与${documents}。`;
  }
  const price = hq ? `China to ${port.id} 40HQ median ${money(hq.median)} (${hq.count} quotes). ` : "";
  return `${price}Compare 20GP and 40HQ Red Sea rates ${hq ? "by origin port" : "from Shanghai, Ningbo, Shenzhen, Qingdao and Nansha"}${transit ? `, ${transit} transit` : ""} plus ${documents}.`;
}

// The one import document a searcher associates with the destination:
// the title tag names it next to the 40HQ rate so the result reads as the
// clearance answer, not just another rate page.
function countryDocsWord(country: Country, lang: "en" | "zh") {
  const zh = lang === "zh";
  switch (country.slug) {
    case "shipping-from-china-to-saudi-arabia":
      return "SABER";
    case "shipping-from-china-to-egypt":
      return "ACID";
    case "shipping-from-china-to-jordan":
      return zh ? "清关" : "Customs";
    case "shipping-from-china-to-djibouti":
      return "ECTN";
    case "shipping-from-china-to-sudan":
      return "ACD";
    default:
      return zh ? "进口单证" : "import documents";
  }
}

// A shorter title tag than the on-page H1: keeps the port keyword and the
// brand inside the roughly 60-character snippet Google shows.
export function countrySeoTitle(country: Country, lang: Lang) {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const port = destinations.find((d) => d.id === country.destination)!;
  if (country.slug === "shipping-from-china-to-djibouti") {
    return ar
      ? "الشحن من الصين إلى جيبوتي وإثيوبيا: أسعار الشحن | RedSeaRate"
      : zh
      ? "中国到吉布提及埃塞俄比亚海运：40HQ 运价 | RedSeaRate"
      : "China to Djibouti & Ethiopia Freight Rates | RedSeaRate";
  }
  return ar
    ? `الشحن من الصين إلى ${country.name.ar ?? country.name.en}: أسعار الشحن إلى ${port.ar} | RedSeaRate`
    : zh
    ? `中国到${country.name.zh}海运：${port.zh} 40HQ 运价 · ${countryDocsWord(country, "zh")} | RedSeaRate`
    : `China to ${country.name.en}: ${port.id} 40HQ & ${countryDocsWord(country, "en")} | RedSeaRate`;
}

export function countryJsonLd(country: Country, stats: CountryStats, today: string, lang: Lang) {
  const zh = lang === "zh";
  const path = `${lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : ""}/${country.slug}/`;
  const title = zh ? country.title.zh : lang === "ar" ? (country.title.ar ?? country.title.en) : country.title.en;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description: countryDescription(country, stats, lang),
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        datePublished: PAGES_PUBLISHED,
        dateModified: today,
        image: `${SITE}/og.jpg`,
        mainEntityOfPage: `${SITE}${path}`,
        author: { "@id": organization["@id"] },
        publisher: organization,
        citation: country.sources.map((s) => s.url),
      },
      {
        "@type": "FAQPage",
        url: `${SITE}${path}`,
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        mainEntity: countryFaqs(country, stats, today, lang).map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      breadcrumbs([
        { name: "RedSeaRate", path: home(lang) },
        { name: zh ? "航线运价" : lang === "ar" ? "الأسعار" : "Rates", path: lang === "zh" ? "/zh/rates/" : lang === "ar" ? "/ar/rates/" : "/rates/" },
        { name: title, path },
      ]),
    ],
  };
}

export function jebelAliJsonLd(stats: CountryStats, today: string, lang: Lang) {
  const zh = lang === "zh";
  const path = `${lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : ""}/${JEBEL_ALI_SLUG}/`;
  const title = JEBEL_ALI_TITLE[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description: jebelAliDescription(today, lang),
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        datePublished: PAGES_PUBLISHED,
        dateModified: today,
        image: `${SITE}/og.jpg`,
        mainEntityOfPage: `${SITE}${path}`,
        author: { "@id": organization["@id"] },
        publisher: organization,
      },
      {
        "@type": "FAQPage",
        url: `${SITE}${path}`,
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        mainEntity: jebelAliFaqs(today, lang, stats).map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      breadcrumbs([
        { name: "RedSeaRate", path: home(lang) },
        { name: zh ? "航线运价" : lang === "ar" ? "الأسعار" : "Rates", path: lang === "zh" ? "/zh/rates/" : lang === "ar" ? "/ar/rates/" : "/rates/" },
        { name: title, path },
      ]),
    ],
  };
}

export function marketBriefJsonLd(brief: MarketBrief, lang: Lang) {
  const zh = lang === "zh";
  const path = briefPath(brief.date, lang);
  const headline = briefHeading(brief.date, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline,
        description: briefDescription(brief, lang),
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        datePublished: brief.date,
        dateModified: brief.date,
        image: `${SITE}/og.jpg`,
        mainEntityOfPage: `${SITE}${path}`,
        author: { "@id": organization["@id"] },
        publisher: organization,
      },
      breadcrumbs([
        { name: zh ? "首页" : lang === "ar" ? "الرئيسية" : "Home", path: home(lang) },
        { name: zh ? "市场简报" : lang === "ar" ? "نشرة السوق" : "Market brief", path: briefPath(null, lang) },
        { name: headline, path },
      ]),
    ],
  };
}

export function marketBriefIndexJsonLd(briefs: MarketBrief[], lang: Lang) {
  const zh = lang === "zh";
  const path = briefPath(null, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE}${path}#page`,
        url: `${SITE}${path}`,
        name: briefIndexTitle(lang),
        description: briefIndexDescription(lang),
        inLanguage: lang === "zh" ? "zh-CN" : lang === "ar" ? "ar" : "en",
        publisher: organization,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: briefs.length,
          itemListElement: briefs.map((brief, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE}${briefPath(brief.date, lang)}`,
            name: briefHeading(brief.date, lang),
          })),
        },
      },
      breadcrumbs([
        { name: zh ? "首页" : lang === "ar" ? "الرئيسية" : "Home", path: home(lang) },
        { name: zh ? "市场简报" : lang === "ar" ? "نشرة السوق" : "Market brief", path },
      ]),
    ],
  };
}
