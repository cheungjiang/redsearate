import {
  briefDateLabel,
  briefMoney,
  briefPath,
  type MarketBrief,
} from "../lib/market-brief";
import { destinations } from "../lib/rates";
import { marketBriefIndexJsonLd } from "../lib/seo";
import { JsonLd } from "./json-ld";
import SubpageShell from "./subpage-shell";
import NewsletterSignup from "./newsletter-signup";

export default function MarketBriefIndex({ lang, briefs }: { lang: "en" | "zh" | "ar"; briefs: MarketBrief[] }) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const home = `${prefix}/`;
  const portName = (id: string) => { const port = destinations.find((item) => item.id === id); return zh ? port?.zh ?? id : lang === "ar" ? port?.ar ?? id : id; };
  return (
    <SubpageShell lang={lang} className="guide-page country-page" languageHref={briefPath(null, lang === "en" ? "zh" : "en")}>
      <JsonLd data={marketBriefIndexJsonLd(briefs, lang)} />
      <article className="guide-article country-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航", "مسار التنقل")}>
          <a href={home}>{t("Home", "首页", "الرئيسية")}</a>
          {" / "}
          <span>{t("Market brief", "市场简报", "نشرة السوق")}</span>
        </nav>
        <h1>{t("Red Sea freight market brief", "红海运价市场简报", "نشرة سوق الشحن في البحر الأحمر")}</h1>
        <p>
          {t(
            "One frozen issue each Monday. The figures on an issue page stay as they were that week.",
            "每周一冻结一期。当期页上的数字保持当周的读数。",
            "عدد مجمّد واحد كل يوم اثنين. وتبقى الأرقام في صفحة العدد كما كانت في ذلك الأسبوع.",
          )}
        </p>
        <p>
          <a href={`${prefix}/rates/`}>{t("Current rates", "查看当前运价", "الأسعار الحالية")}</a>
        </p>
        {briefs.length ? (
          <div className="rates-scroll" tabIndex={0} role="region" aria-label={t("Market brief issues", "市场简报期数", "أعداد نشرة السوق")}>
            <table className="country-table">
              <thead>
                <tr>
                  <th scope="col">{t("Issue", "期数", "العدد")}</th>
                  {destinations.map((port) => <th scope="col" key={port.id}>{portName(port.id)}</th>)}
                </tr>
              </thead>
              <tbody>
                {briefs.map((brief) => (
                  <tr key={brief.date}>
                    <th scope="row"><a href={briefPath(brief.date, lang)}>{briefDateLabel(brief.date, lang)}</a></th>
                    {brief.ports.map((port) => (
                      <td key={port.destination}>{port.median == null ? "—" : briefMoney(port.median)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>{t("No issue has been frozen yet.", "还没有冻结的期数。", "لم يُجمَّد أي عدد بعد.")}</p>
        )}
      </article>
      <NewsletterSignup lang={lang} />
    </SubpageShell>
  );
}
