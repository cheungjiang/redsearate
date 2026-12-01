import { ArrowRight } from "lucide-react";
import { countries } from "../lib/countries";
import { getGuides } from "../lib/content-store";
import type { FaqItem, FaqRow } from "../lib/faq";
import { destinations } from "../lib/rates";
import { faqPageJsonLd } from "../lib/seo";
import { JsonLd } from "./json-ld";
import SubpageShell from "./subpage-shell";

const money = (n: number) => `US$${n.toLocaleString("en-US")}`;

export default function FaqPage({
  lang, rows, items,
}: {
  lang: "en" | "zh" | "ar";
  rows: FaqRow[];
  items: FaqItem[];
}) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const pick = (text: { en: string; zh: string; ar?: string }) =>
    lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en;
  const home = `${prefix}/`;
  const path = `${prefix}/faq/`;
  const ratesHref = `${prefix}/rates/`;
  const briefHref = `${prefix}/market-brief/`;
  const portName = (id: string) => {
    const port = destinations.find((item) => item.id === id);
    return lang === "zh" ? port?.zh ?? id : lang === "ar" ? (port?.ar ?? id) : id;
  };
  const statCell = (stat: { median: number; count: number } | undefined) =>
    stat ? `${money(stat.median)} (${stat.count})` : "—";
  const transit = (row: FaqRow) =>
    row.country.transit
      ? pick(row.country.transit.range)
      : t("Confirm with quote", "以询价为准", "يُؤكَّد عند طلب السعر");
  const relatedSlugs = [
    "cape-of-good-hope-vs-suez-red-sea-freight",
    "fcl-vs-lcl-red-sea",
    "20gp-40gp-40hq-container-choice",
    "ddp-dap-red-sea-door-cost",
    "dangerous-goods-battery-red-sea",
    "port-sudan-clearance-transit-local-charges",
    "djibouti-clearance-transit-local-charges",
    "red-sea-vs-jebel-ali",
    "direct-vs-transhipment-red-sea",
  ];
  const related = getGuides().filter((guide) => relatedSlugs.includes(guide.slug));
  return (
    <SubpageShell lang={lang} className="guide-page country-page" languageHref={lang === "en" ? "/zh/faq/" : "/faq/"}>
      <JsonLd data={faqPageJsonLd(items, lang, path)} />
      <article className="guide-article country-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航", "مسار التنقل")}>
          <a href={home}>{t("Home", "首页", "الرئيسية")}</a>
          {" / "}
          <span>{t("FAQ", "常见问题", "الأسئلة الشائعة")}</span>
        </nav>
        <span className="article-tag">{t("SHIPPING FAQ", "海运常见问题", "الأسئلة الشائعة للشحن")}</span>
        <h1>{t("China to Red Sea shipping FAQ", "中国到红海海运常见问题", "الأسئلة الشائعة حول الشحن من الصين إلى البحر الأحمر")}</h1>
        <p className="guide-lead">
          {t(
            "Short answers to the questions that come before a booking: how long each port takes, what a 20GP, 40GP or 40HQ costs, what the rate includes, and how to reserve space.",
            "订舱前最常问的几件事：各目的港要多久、20GP / 40GP / 40HQ 各多少钱、报价包含什么、舱位怎么订。先把这些对齐，再谈具体船期。",
            "إجابات موجزة عن الأسئلة التي تسبق الحجز: كم تستغرق كل وجهة، وكم تكلف حاوية 20GP أو 40GP أو 40HQ، وماذا يشمل السعر، وكيف تحجز المساحة.",
          )}
        </p>

        <h2>{t("Container rates by port", "各目的港柜型运价", "أسعار الحاويات حسب الميناء")}</h2>
        <div className="rates-scroll" tabIndex={0} role="region" aria-label={t("Container rates by port", "各目的港柜型运价", "أسعار الحاويات حسب الميناء")}>
          <table className="country-table">
            <thead>
              <tr>
                <th scope="col">{t("Destination", "目的港", "الوجهة")}</th>
                <th scope="col">20GP</th>
                <th scope="col">40GP</th>
                <th scope="col">40HQ</th>
                <th scope="col">{t("Transit", "航程", "مدة العبور")}</th>
                <th scope="col">{t("Rates", "运价", "الأسعار")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.country.slug}>
                  <th scope="row">{portName(row.country.destination)}</th>
                  <td>{statCell(row.stats.containers["20GP"])}</td>
                  <td>{statCell(row.stats.containers["40GP"])}</td>
                  <td>{statCell(row.stats.containers["40HC"])}</td>
                  <td>{transit(row)}</td>
                  <td><a href={`${prefix}/${row.country.slug}/`}>{t("See rates", "查看运价", "اطّلع على الأسعار")}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="platform-note">
          {t(
            "Medians of market quotes collected in the last 28 days, with outliers removed; the number in brackets is the sample size. A dash means there were no recent quotes for that container at that port. Port-to-port ocean freight only, not a bookable offer. Origin charges, destination charges, duty, VAT, insurance and inland transport are excluded.",
            "近 28 天收集的市场报价中位数，已剔除离群值；括号内为样本量。“—”表示该港口近期没有该柜型报价，请直接询价。仅港到港海运费，不是可订舱报价。不含起运港费用、目的港费用、关税、增值税、保险和内陆运输。",
            "وسيط أسعار السوق المجمّعة خلال آخر 28 يومًا، بعد استبعاد القيم الشاذة؛ والرقم بين القوسين هو حجم العينة. والشرطة «—» تعني عدم وجود أسعار حديثة لتلك الحاوية في ذلك الميناء. أسعار شحن بحري من ميناء إلى ميناء فقط، وليست عرضًا قابلًا للحجز. ولا تشمل رسوم ميناء الشحن، ولا رسوم ميناء الوصول، ولا الرسوم الجمركية، ولا ضريبة القيمة المضافة، ولا التأمين، ولا النقل البري.",
          )}
        </p>

        <h2>{t("Frequently asked questions", "常见问题", "الأسئلة الشائعة")}</h2>
        <div className="faq-list">
          {items.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>

        <h2>{t("Related guides and pages", "相关指南与页面", "أدلة وصفحات ذات صلة")}</h2>
        <ul className="guide-links">
          {related.map((guide) => (
            <li key={guide.slug}>
              <a href={`${prefix}/guides/${guide.slug}/`}>{pick(guide.title)}</a>
            </li>
          ))}
          <li><a href={briefHref}>{t("This week's market brief", "本周市场简报", "موجز السوق لهذا الأسبوع")}</a></li>
          <li><a href={ratesHref}>{t("Current Red Sea rates", "查看当前红海运价", "أسعار البحر الأحمر الحالية")}</a></li>
          <li><a href={`${prefix}/methodology/`}>{t("How the rate index is built", "红海运价指数的方法与边界", "كيف يُبنى مؤشر أسعار البحر الأحمر")}</a></li>
          {countries.map((country) => (
            <li key={country.slug}>
              <a href={`${prefix}/${country.slug}/`}>{portName(country.destination)}</a>
            </li>
          ))}
        </ul>

        <div className="guide-cta">
          <a className="button coral" href={`${home}#estimate`}>
            {t("Get a quote", "获取报价", "احصل على عرض سعر")}
            <ArrowRight size={16} />
          </a>
          <a className="text-button" href={ratesHref}>{t("See current rates", "查看当前运价", "اطّلع على الأسعار الحالية")}</a>
        </div>
      </article>
    </SubpageShell>
  );
}
