import { ArrowRight } from "lucide-react";
import type { Guide, GuideBlock, Localized } from "../lib/content";
import { getGuides } from "../lib/content-store";
import { guideLaneLinks } from "../lib/document-guides";
import { getLanePlan } from "../lib/lanes.server";
import { GUIDES_UPDATED, guideJsonLd } from "../lib/seo";
import { JsonLd } from "./json-ld";
import SubpageShell from "./subpage-shell";

function sectionIds(guide: Guide) {
  const used = new Set<string>();
  return guide.sections.map((section) => {
    const base = section.heading.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  });
}

function Blocks({ lang, blocks }: { lang: "en" | "zh" | "ar"; blocks: GuideBlock[] }) {
  const pick = (text: Localized) => (lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en);
  const href = (path: string) => /^https?:\/\//.test(path) ? path : `${lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : ""}${path}`;
  return blocks.map((block, index) => {
    if (block.kind === "p") return <p key={index}>{pick(block.text)}</p>;
    if (block.kind === "ul") {
      return (
        <ul key={index}>
          {block.items.map((item) => <li key={item.en}>{pick(item)}</li>)}
        </ul>
      );
    }
    if (block.kind === "ol") {
      return (
        <ol key={index}>
          {block.items.map((item) => <li key={item.en}>{pick(item)}</li>)}
        </ol>
      );
    }
    return (
      <ul className="guide-links" key={index}>
        {block.items.map((item) => (
          <li key={item.href}><a href={href(item.href)}>{pick(item.text)}</a></li>
        ))}
      </ul>
    );
  });
}

const originalGuides = new Set([
  "red-sea-freight-rate-factors",
  "jeddah-sokhna-aqaba-gateway",
  "first-shipment-checklist",
]);

export default async function GuidePage({ lang, guide }: { lang: "en" | "zh" | "ar"; guide: Guide }) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const home = `${prefix}/`;
  const href = (slug: string, inZh = zh) => `${inZh ? "/zh" : ""}/guides/${slug}/`;
  const pick = (text: Localized) => (lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en);
  const ids = sectionIds(guide);
  const updated = guide.updated ?? GUIDES_UPDATED;
  const allGuides = getGuides();
  const related = originalGuides.has(guide.slug)
    ? allGuides.filter((item) => originalGuides.has(item.slug) && item.slug !== guide.slug)
    : [
        ...allGuides.filter((item) => item.slug !== guide.slug && item.tag.en === guide.tag.en),
        ...allGuides.filter((item) => item.slug !== guide.slug && item.tag.en !== guide.tag.en),
      ].slice(0, 5);
  const plan = await getLanePlan();
  const publishedLanes = [...new Map([...plan.active, ...plan.curated].map((lane) => [lane.slug, lane])).values()];
  const laneLinks = guide.published ? guideLaneLinks(guide.slug, publishedLanes) : [];
  return (
    <SubpageShell lang={lang} className="guide-page" current="guides" languageHref={href(guide.slug, !zh)}>
      <JsonLd data={guideJsonLd(guide, lang)} />
      <article className="guide-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航")}>
          <a href={home}>RedSeaRate</a> / <a href={`${home}#guides`}>{t("Guides", "指南")}</a>
          {guide.published && <> / <span aria-current="page">{zh ? guide.title.zh : guide.title.en}</span></>}
        </nav>
        <span className="article-tag">{zh ? guide.tag.zh : guide.tag.en}</span>
        <h1>{zh ? guide.title.zh : guide.title.en}</h1>
        <p className="guide-meta">
          RedSeaRate · {t("Updated", "更新于")} <time dateTime={updated}>{updated}</time>
        </p>
        <p className="guide-lead">{pick(guide.lead)}</p>
        <nav className="guide-toc" aria-label={t("On this page", "本页目录")}>
          <p>{t("On this page", "本页目录")}</p>
          <ol>
            {guide.sections.map((section, i) => (
              <li key={ids[i]}><a href={`#${ids[i]}`}>{pick(section.heading)}</a></li>
            ))}
          </ol>
        </nav>
        {guide.sections.map((section, i) => (
          <section className="guide-section" key={ids[i]} id={ids[i]}>
            <h2>{pick(section.heading)}</h2>
            <Blocks lang={lang} blocks={section.blocks} />
          </section>
        ))}
        {laneLinks.length > 0 && (
          <ul className="guide-links">
            {laneLinks.map((lane) => (
              <li key={lane.href}><a href={`${prefix}${lane.href}`}>{zh ? lane.zh : lane.en}</a></li>
            ))}
          </ul>
        )}
        {guide.faqs && guide.faqs.length > 0 && (
          <>
            <h2>{t("Questions these steps answer", "这几步能回答的问题")}</h2>
            <div className="faq-list">
              {guide.faqs.map((faq) => (
                <details key={faq.q.en}>
                  <summary>{pick(faq.q)}</summary>
                  <p>{pick(faq.a)}</p>
                </details>
              ))}
            </div>
          </>
        )}
        <div className="guide-cta">
          <a className="button coral" href={`${home}#estimate`}>
            {t("Estimate your shipment", "估算我的运费")}<ArrowRight size={16} />
          </a>
          <a className="text-button" href={zh ? "/zh/rates/" : "/rates/"}>
            {t("See current rates", "查看当前运价")}<ArrowRight size={15} />
          </a>
        </div>
        <aside className="related-guides" aria-labelledby="related-title">
          <h2 id="related-title">{t("More guides", "更多指南")}</h2>
          <ul>
            {related.map((g) => (
              <li key={g.slug}><a href={href(g.slug)}>{zh ? g.title.zh : g.title.en}</a></li>
            ))}
          </ul>
        </aside>
      </article>
    </SubpageShell>
  );
}
