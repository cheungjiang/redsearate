import { test } from "node:test";
import assert from "node:assert/strict";
import { faqs, guides } from "./content.ts";
import { countries, countryStats } from "./countries.ts";
import { guideCrossLinks, guideLaneLinks } from "./document-guides.ts";
import { destinations } from "./rates.ts";
import { GUIDES_PUBLISHED, GUIDES_UPDATED, countryDescription, countrySeoTitle, guideDescription, guideJsonLd, guideSeoDescription, guideSeoTitle, homeJsonLd, indexSentences, marketBrief, ratesJsonLd } from "./seo.ts";

const [jeddah, sokhna] = destinations;
const index = [
  { port: jeddah, median: 8550, weekChange: -2.5, sampleSize: 7, weeklyMedians: [] },
  { port: sokhna, median: null, weekChange: null, sampleSize: null, weeklyMedians: [] },
];

test("index sentences state the median and sample size, or say there are none yet", () => {
  assert.deepEqual(indexSentences(index, "2026-11-07", "en"), [
    "As of 2026-11-07, the median 40HQ ocean freight market rate from China to Jeddah is US$8,550 per container (7 quotes in the last 28 days, -2.5% week on week).",
    "Sokhna: no 40HQ market quotes in the last 28 days yet.",
  ]);
  assert.match(indexSentences(index, "2026-11-07", "zh")[0], /截至 2026-11-07，中国至吉达 40HQ 海运市场中位数为每柜 US\$8,550/);
});

test("market brief names the lowest median and every port's quote count", () => {
  const ports = destinations.map((port, i) => ({
    port,
    median: [8500, 6800, 7300, 7900, 7960][i],
    weekChange: null,
    sampleSize: [14, 7, 27, 3, 7][i],
    weeklyMedians: [],
  }));
  assert.equal(
    marketBrief(ports, "2026-11-08", "en"),
    "As of 2026-11-08, Sokhna has the lowest 40HQ median of the 5 ports, at US$6,800 per container (7 quotes). Quote counts: Jeddah 14, Sokhna 7, Aqaba 27, Djibouti 3, Port Sudan 7.",
  );
  assert.match(marketBrief(ports, "2026-11-08", "zh"), /^截至 2026-11-08，5 个港口里 40HQ 中位数最低的是苏赫纳，每柜 US\$6,800（7 条）。各港报价数：吉达 14 条，苏赫纳 7 条，亚喀巴 27 条，吉布提 3 条，苏丹港 7 条。$/);
  const tied = ports.map((entry, i) => i < 2 ? { ...entry, median: 6800 } : entry);
  assert.match(marketBrief(tied, "2026-11-08", "en"), /Jeddah and Sokhna share the lowest 40HQ median of the 5 ports, at US\$6,800 per container\./);
  assert.match(marketBrief([ports[1]], "2026-11-08", "zh"), /只有苏赫纳有 40HQ 中位数/);
  assert.match(marketBrief(index, "2026-11-08", "en"), /Jeddah is the only one of the 2 ports with a 40HQ median, at US\$8,550 per container \(7 quotes\)\. Quote counts: Jeddah 7, Sokhna 0\./);
  const empty = index.map((entry) => ({ ...entry, median: null, sampleSize: null }));
  assert.match(marketBrief(empty, "2026-11-08", "zh"), /2 个港口近 28 天都没有 40HQ 市场报价/);
});

test("home JSON-LD carries every FAQ in the page language", () => {
  const faq = homeJsonLd("zh", [], faqs)["@graph"].find((node) => node["@type"] === "FAQPage") as { mainEntity: { name: string }[] };
  assert.deepEqual(faq.mainEntity.map((q) => q.name), faqs.map((f) => f.q.zh));
});

test("the rates page keeps breadcrumbs and no Dataset markup", () => {
  assert.deepEqual(ratesJsonLd("en")["@graph"].map((node) => node["@type"]), ["BreadcrumbList"]);
  assert.deepEqual(ratesJsonLd("zh")["@graph"].map((node) => node["@type"]), ["BreadcrumbList"]);
});

test("country title tags keep the port and brand inside a search snippet", () => {
  // CJK characters take roughly twice the pixel width of Latin ones.
  const width = (text: string) =>
    [...text].reduce((total, char) => total + (/[\u0000-\u00ff]/.test(char) ? 1 : 2), 0);
  for (const country of countries) {
    const en = countrySeoTitle(country, "en");
    const zh = countrySeoTitle(country, "zh");
    assert.ok(width(en) <= 60, `${country.slug} en ${width(en)}: ${en}`);
    assert.ok(width(zh) <= 60, `${country.slug} zh ${width(zh)}: ${zh}`);
    assert.match(en, /RedSeaRate$/);
    assert.match(zh, /RedSeaRate$/);
  }
});

test("country descriptions are unique and name the right import document", () => {
  const today = "2026-11-23";
  const en = countries.map((country) => countryDescription(country, countryStats([], today, country.destination), "en"));
  const zh = countries.map((country) => countryDescription(country, countryStats([], today, country.destination), "zh"));
  assert.equal(new Set(en).size, en.length);
  assert.equal(new Set(zh).size, zh.length);
  const description = (slug: string) => en[countries.findIndex((country) => country.slug === slug)];
  assert.match(description("shipping-from-china-to-jordan"), /Aqaba customs documents/);
  assert.match(description("shipping-from-china-to-egypt"), /ACID documents/);
  assert.match(description("shipping-from-china-to-djibouti"), /ECTN and Ethiopia transit documents/);
});

function guidePlain(guide: (typeof guides)[number], lang: "en" | "zh" | "ar") {
  const bits = [guide.lead[lang]];
  for (const section of guide.sections) {
    bits.push(section.heading[lang]);
    for (const block of section.blocks) {
      if (block.kind === "p") bits.push(block.text[lang]);
      if (block.kind === "ul") bits.push(...block.items.map((item) => item[lang]));
      if (block.kind === "ol") bits.push(...block.items.map((item) => item[lang]));
      if (block.kind === "links") bits.push(...block.items.map((item) => item.text[lang]));
    }
  }
  return bits.join("\n");
}

test("guide slugs are unique and descriptions fit search snippets", () => {
  assert.equal(new Set(guides.map((g) => g.slug)).size, guides.length);
  for (const guide of guides) {
    assert.ok(guideDescription(guide, "en").length <= 155, guide.slug);
    assert.ok(guideDescription(guide, "zh").length <= 80, guide.slug);
    const words = guidePlain(guide, "en").split(/\s+/).filter(Boolean).length;
    const chars = guidePlain(guide, "zh").replace(/\s/g, "").length;
    assert.ok(words >= 1000, `${guide.slug} en ${words}`);
    assert.ok(chars >= 1500, `${guide.slug} zh ${chars}`);
    const graph = guideJsonLd(guide, "en")["@graph"] as { "@type": string; datePublished?: string; dateModified?: string; mainEntity?: unknown[] }[];
    const article = graph.find((node) => node["@type"] === "Article");
    assert.equal(article?.datePublished, guide.published ?? GUIDES_PUBLISHED);
    assert.equal(article?.dateModified, guide.updated ?? GUIDES_UPDATED);
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    if (guide.faqs?.length) {
      assert.ok(faq, guide.slug);
      assert.ok(guide.faqs.length >= 2 && guide.faqs.length <= 5, guide.slug);
      assert.equal(faq?.mainEntity?.length, guide.faqs.length);
    } else {
      assert.equal(faq, undefined);
    }
    assert.equal(graph.at(-1)?.["@type"], "BreadcrumbList");
  }
});

test("SABER and ACID guides stay inside the draft and the country pages", () => {
  const saber = guides.find((guide) => guide.slug === "shipping-to-jeddah-saber");
  const acid = guides.find((guide) => guide.slug === "shipping-to-sokhna-acid");
  assert.ok(saber && acid);
  for (const guide of [saber, acid]) {
    const en = guidePlain(guide, "en");
    const zh = guidePlain(guide, "zh");
    assert.equal(en.includes("Hormuz") || zh.includes("霍尔木兹"), false, guide.slug);
    assert.equal(en.includes("US$") || zh.includes("中位数"), false, guide.slug);
    const hrefs = guide.sections.flatMap((section) => section.blocks.flatMap((block) => block.kind === "links" ? block.items.map((item) => item.href) : []));
    assert.equal(hrefs.some((href) => href.startsWith("/rates")), false);
  }
  const saberHrefs = saber.sections.flatMap((section) => section.blocks.flatMap((block) => block.kind === "links" ? block.items.map((item) => item.href) : []));
  assert.deepEqual(saberHrefs, ["/shipping-from-china-to-saudi-arabia/"]);
  const acidHrefs = acid.sections.flatMap((section) => section.blocks.flatMap((block) => block.kind === "links" ? block.items.map((item) => item.href) : []));
  assert.deepEqual(acidHrefs, ["/shipping-from-china-to-egypt/"]);
  assert.equal(saber.title.en, "Shipping to Jeddah: SABER in 5 steps");
  assert.equal(saber.title.zh, "运往吉达：SABER 分五步");
  assert.equal(guideSeoTitle(saber, "en"), "Shipping to Jeddah: SABER Certificate Requirements in 5 Steps | RedSeaRate");
  assert.match(guideSeoTitle(saber, "zh"), /SABER 证书要求/);
  assert.match(guideSeoTitle(saber, "zh"), /吉达/);
  const enMeta = guideSeoDescription(saber, "en");
  const zhMeta = guideSeoDescription(saber, "zh");
  assert.ok(enMeta.length >= 150 && enMeta.length <= 160, String(enMeta.length));
  assert.match(enMeta, /shipment certificate \(SCoC\)/);
  assert.match(enMeta, /SAR 350 before VAT/);
  assert.match(enMeta, /90 days/);
  assert.match(zhMeta, /装运证书/);
  assert.match(zhMeta, /SAR 350/);
  assert.match(zhMeta, /90 天/);
  assert.equal(saber.faqs?.at(-1)?.q.en, "What are the SABER certificate requirements for Jeddah?");
  assert.match(guidePlain(saber, "en"), /up to 1 year/);
  assert.match(guidePlain(saber, "zh"), /最长 1 年/);
  assert.match(guidePlain(saber, "en"), /2–4 weeks/);
  assert.match(guidePlain(acid, "en"), /at least 48 hours before the vessel sails/);
  assert.match(guidePlain(acid, "zh"), /至少于开船前 48 小时|至少在开船前 48 小时|至少提前到开船前 48 小时/);
  assert.match(guidePlain(acid, "en"), /19-digit/);
});

test("high-impression guide snippets name the concrete fact, not the H1", () => {
  // GSC 2026-12-09: these five guides have impressions but no clicks.
  const cases: { slug: string; enTitle: RegExp; zhTitle: RegExp; enMeta: RegExp; zhMeta: RegExp }[] = [
    { slug: "shipping-to-sokhna-acid", enTitle: /19-Digit Code/, zhTitle: /19 位编码/, enMeta: /19-digit ACID/, zhMeta: /19 位 ACID 号/ },
    { slug: "djibouti-import-clearance-ethiopia-transit", enTitle: /ECTN/, zhTitle: /ECTN/, enMeta: /ECTN and the Ethiopia import file/, zhMeta: /ECTN 与埃塞进口文件/ },
    { slug: "red-sea-freight-rate-factors", enTitle: /What Moves the Price/, zhTitle: /运价怎么动/, enMeta: /capacity, demand, empty boxes/, zhMeta: /舱位、需求、空箱/ },
    { slug: "jeddah-sokhna-aqaba-gateway", enTitle: /Which Gateway/, zhTitle: /选哪个门户港/, enMeta: /cheapest port-to-port rate/, zhMeta: /港到港最便宜/ },
    { slug: "red-sea-vs-jebel-ali", enTitle: /Which Gateway Costs Less/, zhTitle: /哪个门户更便宜/, enMeta: /not just the ocean rate/, zhMeta: /不只看海运费/ },
  ];
  for (const { slug, enTitle, zhTitle, enMeta, zhMeta } of cases) {
    const guide = guides.find((g) => g.slug === slug);
    assert.ok(guide, slug);
    assert.match(guideSeoTitle(guide, "en"), enTitle);
    assert.match(guideSeoTitle(guide, "zh"), zhTitle);
    assert.ok(guideSeoTitle(guide, "en").length <= 60, guideSeoTitle(guide, "en"));
    const en = guideSeoDescription(guide, "en");
    assert.ok(en.length >= 140 && en.length <= 160, `${slug}: ${en.length}`);
    assert.match(en, enMeta);
    assert.match(guideSeoDescription(guide, "zh"), zhMeta);
  }
});

test("country title tags name the destination's import document", () => {
  const bySlug = new Map(countries.map((country) => [country.slug, country]));
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-saudi-arabia")!, "en"), /SABER/);
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-egypt")!, "en"), /ACID/);
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-jordan")!, "en"), /Customs/);
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-sudan")!, "en"), /ACD/);
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-saudi-arabia")!, "zh"), /SABER/);
  assert.match(countrySeoTitle(bySlug.get("shipping-from-china-to-egypt")!, "zh"), /ACID/);
});

test("document guides link only the lanes this build publishes", () => {
  const active = [
    { slug: "shipping-from-ningbo-to-jeddah", destination: "Jeddah", originEn: "Ningbo", originZh: "宁波", originAr: "نينغبو", destEn: "Jeddah", destZh: "吉达", destAr: "جدة" },
    { slug: "shipping-from-qingdao-to-jeddah", destination: "Jeddah", originEn: "Qingdao", originZh: "青岛", originAr: "تشينغداو", destEn: "Jeddah", destZh: "吉达", destAr: "جدة" },
    { slug: "shipping-from-shenzhen-to-sokhna", destination: "Sokhna", originEn: "Shenzhen", originZh: "深圳", originAr: "شنتشن", destEn: "Sokhna", destZh: "苏赫纳", destAr: "السخنة" },
    { slug: "shipping-from-shanghai-to-jeddah", destination: "Jeddah", originEn: "Shanghai", originZh: "上海", originAr: "شنغهاي", destEn: "Jeddah", destZh: "吉达", destAr: "جدة" },
  ];
  assert.deepEqual(guideLaneLinks("shipping-to-jeddah-saber", active).map((lane) => lane.href), [
    "/shipping-from-ningbo-to-jeddah/",
    "/shipping-from-qingdao-to-jeddah/",
    "/shipping-from-shanghai-to-jeddah/",
  ]);
  assert.deepEqual(guideLaneLinks("shipping-to-sokhna-acid", active).map((lane) => lane.zh), ["深圳到苏赫纳"]);
  assert.deepEqual(guideLaneLinks("shipping-to-jeddah-saber", []), []);
  assert.deepEqual(guideLaneLinks("first-shipment-checklist", active), []);
});

test("guide cross-links point at the priority targets", () => {
  assert.deepEqual(guideCrossLinks("fcl-vs-lcl-red-sea").map((link) => link.href), [
    "/guides/ddp-dap-red-sea-door-cost/",
  ]);
  assert.deepEqual(guideCrossLinks("first-shipment-checklist").map((link) => link.href), [
    "/guides/ddp-dap-red-sea-door-cost/",
    "/guides/fcl-vs-lcl-red-sea/",
    "/guides/shipping-to-sokhna-acid/",
  ]);
  assert.deepEqual(guideCrossLinks("jeddah-sokhna-aqaba-gateway").map((link) => link.href), [
    "/guides/shipping-to-sokhna-acid/",
    "/guides/ddp-dap-red-sea-door-cost/",
    "/guides/djibouti-import-clearance-ethiopia-transit/",
  ]);
  assert.deepEqual(guideCrossLinks("shipping-to-jeddah-saber"), []);
  assert.deepEqual(guideCrossLinks("shipping-to-sokhna-acid"), []);
});
