"use client";

import { ArrowLeft } from "lucide-react";
import { type DailyIndexSeries, type IndexEntry, type SimulationPreview } from "../lib/platform";
import type { JebelAliReference } from "../lib/jebel-ali-prices";
import { defaultShipment, type Snapshot } from "../lib/rates";
import DailyIndexChart from "./daily-index-chart";
import { IndexSnapshot, RatesPreview } from "./platform-sections";
import SubpageShell from "./subpage-shell";
import NewsletterSignup from "./newsletter-signup";

export default function RatesPage({
  lang, snapshot, index, daily, summary, simulation, jebelAli,
}: {
  lang: "en" | "zh" | "ar";
  snapshot: Snapshot;
  index: IndexEntry[];
  daily: DailyIndexSeries[];
  summary: string[];
  simulation: SimulationPreview | null;
  jebelAli: JebelAliReference[];
}) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  return (
    <SubpageShell lang={lang} className="rates-page" current="rates" languageHref={lang === "en" ? "/zh/rates/" : "/rates/"}>
      <div className="rates-page-intro wrap">
        <a className="text-button" href={`${prefix}/`}><ArrowLeft size={16} />{t("Back to homepage", "返回首页", "العودة إلى الصفحة الرئيسية")}</a>
        <h1>{t("China to Red Sea freight rates", "中国至红海海运运价", "أسعار الشحن من الصين إلى البحر الأحمر")}</h1>
        <p><a className="text-button" href={`${prefix}/market-brief/`}>{t("Market brief archive", "市场简报归档", "أرشيف ملخصات السوق")}</a></p>
        <ul className="market-summary">
          {summary.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </div>
      <IndexSnapshot lang={lang} liveEntries={index} demoEntries={simulation?.index ?? null} asOf={snapshot.today} />
      <div className="wrap">
        <DailyIndexChart lang={lang} series={daily} />
      </div>
      <RatesPreview lang={lang} snapshot={snapshot} shipment={defaultShipment} samples={simulation?.rates ?? []} jebelAli={jebelAli} fullPage />
      <NewsletterSignup lang={lang} />
    </SubpageShell>
  );
}
