import { ArrowRight } from "lucide-react";
import { countries, type Country } from "../lib/countries";
import { laneDocumentGuidePath, laneFaqs, laneHeading, laneJsonLd, lanePath, laneRouting, laneTransit, type LanePageData } from "../lib/lanes";
import { JsonLd } from "./json-ld";
import SubpageShell from "./subpage-shell";

const money = (n: number) => `US$${n.toLocaleString("en-US")}`;

export default function LanePage({
  lang, lane, today,
}: {
  lang: "en" | "zh" | "ar";
  lane: LanePageData;
  today: string;
}) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const pick = (text: { en: string; zh: string; ar?: string }) => (lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en);
  const country = countries.find((item) => item.slug === lane.countrySlug) as Country;
  const faqs = laneFaqs(lane, today, lang);
  const countryHref = lanePath(lane.countrySlug, lang);
  const ratesHref = `${prefix}/rates/`;
  const home = `${prefix}/`;
  const quotes = (n: number) => zh ? `${n} 条报价` : lang === "ar" ? `${n} عرض سعر` : `${n} ${n === 1 ? "quote" : "quotes"}`;
  return (
    <SubpageShell lang={lang} className="guide-page country-page" languageHref={lanePath(lane.slug, lang === "en" ? "zh" : "en")}>
      <JsonLd data={laneJsonLd(lane, today, lang)} />
      <article className="guide-article country-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航", "مسار التنقل")}>
          <a href={`${prefix}/`}>RedSeaRate</a>
          {" / "}
          <a href={ratesHref}>{t("Rates", "航线运价", "الأسعار")}</a>
          {" / "}
          <a href={countryHref}>{pick(country.name)}</a>
          {" / "}
          <span>{laneHeading(lane, lang)}</span>
        </nav>
        <h1>{laneHeading(lane, lang)}</h1>
        <p className="guide-meta">
          RedSeaRate · {t("Prices updated", "价格更新于", "آخر تحديث للأسعار")} <time dateTime={today}>{today}</time>
        </p>
        <div className="answer-box">
          <p>{faqs[0].a}</p>
          <p>
            {lane.twenty
              ? t(
                `The 20GP median is ${money(lane.twenty.median)} (${quotes(lane.twenty.count)}).`,
                `20GP 中位数为 ${money(lane.twenty.median)}（${quotes(lane.twenty.count)}）。`,
                `وسيط 20GP هو ${money(lane.twenty.median)} (${quotes(lane.twenty.count)}).`,
              )
              : t("20GP: Unavailable.", "20GP：暂无数据。", "20GP: غير متاح.")}
          </p>
        </div>
        <p>
          {lane.carriers.length
            ? t(
              `Carriers named on the quotes: ${lane.carriers.join(", ")}.`,
              `报价写明的船公司：${lane.carriers.join("、")}。`,
              `شركات الشحن المذكورة في العروض: ${lane.carriers.join("، ")}.`,
            )
            : t("Carriers: Unavailable.", "船公司：暂无数据。", "شركات الشحن: غير متاحة.")}
        </p>
        {lane.freeDays && (
          <p>
            {t(
              `Free time on these quotes: ${lane.freeDays[0] === lane.freeDays[1] ? `${lane.freeDays[0]} days` : `${lane.freeDays[0]}–${lane.freeDays[1]} days`}.`,
              `这些报价的免柜期：${lane.freeDays[0] === lane.freeDays[1] ? `${lane.freeDays[0]} 天` : `${lane.freeDays[0]}–${lane.freeDays[1]} 天`}。`,
              `فترة الإعفاء في هذه العروض: ${lane.freeDays[0] === lane.freeDays[1] ? `${lane.freeDays[0]} يومًا` : `${lane.freeDays[0]}–${lane.freeDays[1]} يومًا`}.`,
            )}
          </p>
        )}
        <p className="platform-note">
          {lane.median === null
            ? lane.count > 0
              ? t(
                  `Only ${lane.count} recent 40HQ quotes; the sample is too thin for a median.`,
                  `近 28 天仅 ${lane.count} 条 40HQ 报价，样本不足，暂不给出中位数。`,
                  `${lane.count} عرض سعر 40HQ فقط خلال آخر 28 يومًا؛ العينة صغيرة لا تكفي لحساب الوسيط.`,
                )
              : t("No current market reading for this route.", "该航线暂无市场读数。", "لا توجد قراءة سوقية حالية لهذا المسار.")
            : t("A market reading, not a bookable offer.", "这是市场读数，不是可订舱报价。", "هذه قراءة للسوق، وليست عرضًا قابلًا للحجز.")}
          {zh ? "" : " "}
          {t(
            "Origin charges, destination charges, duty and inland transport are not included.",
            "不含起运港费用、目的港费用、关税和内陆运输。",
            "لا يشمل رسوم المنشأ ورسوم الوصول والرسوم الجمركية والنقل الداخلي.",
          )}
        </p>
        <p>
          <a className="text-button" href={`${home}#estimate`}>
            {t("Ask for a quote on this route", "获取这条航线的报价", "اطلب عرض سعر لهذا المسار")}
            <ArrowRight size={15} />
          </a>
        </p>

        <h2>{t(`How long does shipping from ${lane.originEn} to ${lane.destEn} take?`, `${lane.originZh}到${lane.destZh}海运要多久？`, `كم تستغرق مدة الشحن من ${lane.originAr} إلى ${lane.destAr}؟`)}</h2>
        <p>{laneTransit(lane, lang)}{zh ? "" : " "}{laneRouting(lane, lang)}</p>

        <h2>{t("Documents and customs", "单证与清关", "المستندات والجمارك")}</h2>
        <ul>
          {country.documents.map((item) => {
            const text = pick(item);
            const guideHref = laneDocumentGuidePath(lane.destination, lang);
            const linkSentence = guideHref != null && (
              (lane.destination === "Jeddah" && item.en.startsWith("SABER Shipment Certificate"))
              || (lane.destination === "Sokhna" && item.en.startsWith("ACID number:"))
              || (lane.destination === "Aqaba" && item.en.startsWith("Commercial invoice, packing list, bill of lading and certificate of origin"))
              || (lane.destination === "Djibouti" && item.en.startsWith("ECTN (Electronic Cargo Tracking Note)"))
              || (lane.destination === "Port Sudan" && item.en.startsWith("Advance Cargo Declaration (ACD"))
            );
            return <li key={item.en}>{linkSentence ? <a className="document-guide-link" href={guideHref}>{text}</a> : text}</li>;
          })}
        </ul>

        <h2>{t("Frequently asked questions", "常见问题", "الأسئلة الشائعة")}</h2>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>

        <div className="guide-cta">
          <a className="button coral" href={`${home}#estimate`}>
            {t("Get a quote for this route", "获取这条航线的报价", "احصل على عرض سعر لهذا المسار")}
            <ArrowRight size={16} />
          </a>
          <a className="text-button" href={countryHref}>
            {t(`${pick(country.name)} rates by origin`, `${pick(country.name)}各起运港运价`, `أسعار ${pick(country.name)} حسب ميناء الشحن`)}
          </a>
          <a className="text-button" href={ratesHref}>
            {t("All Red Sea rates", "全部红海运价", "جميع أسعار البحر الأحمر")}
          </a>
        </div>
      </article>
    </SubpageShell>
  );
}
