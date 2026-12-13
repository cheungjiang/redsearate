import { countryStats } from "./countries.ts";
import { INDEX_WINDOW_DAYS, liveIndex } from "./platform.ts";
import { addDays, destinations, type PriceEntry } from "./rates.ts";

// Frozen Monday issues. Pages render these files and never recompute them.
export const MARKET_BRIEF_DIR = process.env.MARKET_BRIEF_DIR ?? "data/market-brief";
export const BRIEF_SAMPLE_NOTE_BELOW = 5;

export const BRIEF_METHOD = {
  en: "Each 40HQ median uses market quotes collected in the last 28 days, with outliers removed. It is a market reading, not a bookable offer. A change in the quotes that make up the sample also moves the week-on-week figure, so that figure is not a forecast.",
  zh: "每个 40HQ 中位数取近 28 天收集到的市场报价，已剔除离群值。这是市场读数，不是可订舱报价。样本构成变化也会影响周环比，所以周环比不是涨跌预测。",
  ar: "يستخدم كل وسيط 40HQ عروض الأسعار السوقية المجموعة خلال آخر 28 يومًا، بعد إزالة القيم الشاذة. وهذه قراءة سوقية، وليست عرضًا قابلًا للحجز. كما أن تغيّر العروض المكوّنة للعينة يحرّك رقم التغير الأسبوعي، لذا فهذا الرقم ليس توقعًا.",
} as const;

export type BriefPort = {
  destination: string;
  median: number | null;
  count: number | null;
  low: number | null;
  high: number | null;
  weekChange: number | null;
  // The live 28-day index change. `weekChange` is the change against the
  // previous frozen issue, which can be older than one week.
  indexWeekChange?: number | null;
};

export type MarketBrief = {
  date: string;
  dataAsOf?: string;
  windowDays: number;
  container: "40HQ";
  outliersDropped: true;
  comparedWith: string | null;
  source?: { en: string; zh: string; ar?: string };
  note?: { en: string; zh: string; ar?: string };
  method: { en: string; zh: string; ar?: string };
  ports: BriefPort[];
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthsAr = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export function briefMonday(date: string) {
  const day = new Date(date + "T00:00:00Z").getUTCDay();
  return addDays(date, -((day + 6) % 7));
}

export function briefMoney(amount: number) {
  return `US$${amount.toLocaleString("en-US")}`;
}

export function briefDateLabel(date: string, lang: "en" | "zh" | "ar") {
  const [year, month, day] = date.split("-").map(Number);
  if (lang === "zh") return `${year} 年 ${month} 月 ${day} 日`;
  if (lang === "ar") return `${day} ${monthsAr[month - 1]} ${year}`;
  return `${day} ${months[month - 1]} ${year}`;
}

export function briefTitle(date: string, lang: "en" | "zh" | "ar") {
  const label = briefDateLabel(date, lang);
  return lang === "zh"
    ? `红海运价市场简报 — ${label} | RedSeaRate`
    : lang === "ar"
    ? `نشرة سوق الشحن في البحر الأحمر — ${label} | RedSeaRate`
    : `Red Sea Freight Market Brief — ${label} | RedSeaRate`;
}

export function briefHeading(date: string, lang: "en" | "zh" | "ar") {
  const label = briefDateLabel(date, lang);
  return lang === "zh" ? `红海运价市场简报 — ${label}` : lang === "ar" ? `نشرة سوق الشحن في البحر الأحمر — ${label}` : `Red Sea Freight Market Brief — ${label}`;
}

export function briefIndexTitle(lang: "en" | "zh" | "ar") {
  return lang === "zh" ? "红海运价市场简报 | RedSeaRate" : lang === "ar" ? "نشرة سوق الشحن في البحر الأحمر | RedSeaRate" : "Red Sea Freight Market Brief | RedSeaRate";
}

export function briefPath(date: string | null, lang: "en" | "zh" | "ar") {
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  return date ? `${prefix}/market-brief/${date}/` : `${prefix}/market-brief/`;
}

export function briefSampleNote(count: number | null, lang: "en" | "zh" | "ar") {
  if (count == null || count >= BRIEF_SAMPLE_NOTE_BELOW) return null;
  return lang === "zh" ? "样本未满 5 条" : lang === "ar" ? "أقل من 5 عروض" : "Fewer than 5 quotes";
}

export function briefChangeText(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

const joinPorts = (names: string[], lang: "en" | "zh" | "ar") => {
  if (names.length <= 1) return names[0] ?? "";
  if (lang === "zh") return names.join("、");
  if (lang === "ar") return names.length === 2 ? `${names[0]} و${names[1]}` : `${names.slice(0, -1).join("، ")} و${names.at(-1)}`;
  return names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
};

// Data-driven bullets for the weekly report template. The first issue can
// carry a hand-written `note`; these lines keep every later issue useful even
// when nobody writes new copy.
export function briefHighlights(brief: MarketBrief, lang: "en" | "zh" | "ar"): string[] {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const name = (port: BriefPort) => {
    const destination = destinations.find((item) => item.id === port.destination);
    return zh ? destination?.zh ?? port.destination : ar ? destination?.ar ?? port.destination : port.destination;
  };
  const change = (port: BriefPort) => port.indexWeekChange ?? port.weekChange;
  const moved = brief.ports.filter((port) => change(port) != null && change(port) !== 0);
  const riser = moved.filter((port) => (change(port) ?? 0) > 0).sort((a, b) => (change(b) ?? 0) - (change(a) ?? 0))[0];
  const faller = moved.filter((port) => (change(port) ?? 0) < 0).sort((a, b) => (change(a) ?? 0) - (change(b) ?? 0))[0];
  const flat = brief.ports.filter((port) => change(port) === 0);
  const thin = brief.ports.filter((port) => port.count != null && port.count < BRIEF_SAMPLE_NOTE_BELOW);
  const format = (port: BriefPort) => `${name(port)} ${change(port) == null ? "—" : briefChangeText(change(port)!)}`;
  const lines: string[] = [];
  if (riser) {
    lines.push(zh
      ? `${format(riser)} 周环比涨幅最大，样本 ${riser.count ?? "—"} 条。`
      : ar
      ? `${format(riser)} سجّل أكبر ارتفاع أسبوعي، استنادًا إلى ${riser.count ?? "—"} عرض سعر.`
      : `${format(riser)} had the largest week-on-week rise, on ${riser.count ?? "—"} quotes.`);
  }
  if (faller) {
    lines.push(zh
      ? `${format(faller)} 周环比跌幅最大，样本 ${faller.count ?? "—"} 条。`
      : ar
      ? `${format(faller)} سجّل أكبر انخفاض أسبوعي، استنادًا إلى ${faller.count ?? "—"} عرض سعر.`
      : `${format(faller)} had the largest week-on-week fall, on ${faller.count ?? "—"} quotes.`);
  }
  if (flat.length) {
    lines.push(zh
      ? `${joinPorts(flat.map(name), "zh")}持平。`
      : ar
      ? `${joinPorts(flat.map(name), "ar")} ثابت.`
      : `${joinPorts(flat.map(name), "en")} ${flat.length === 1 ? "was" : "were"} flat.`);
  }
  if (thin.length) {
    lines.push(zh
      ? `${joinPorts(thin.map(name), "zh")}的样本低于 ${BRIEF_SAMPLE_NOTE_BELOW} 条，应当作读数，不要当成趋势。`
      : ar
      ? `عينة ${joinPorts(thin.map(name), "ar")} أقل من ${BRIEF_SAMPLE_NOTE_BELOW} عروض؛ اقرأها قراءة لا اتجاهًا.`
      : `${joinPorts(thin.map(name), "en")} ${thin.length === 1 ? "has" : "have"} fewer than ${BRIEF_SAMPLE_NOTE_BELOW} quotes; treat ${thin.length === 1 ? "it" : "them"} as a reading, not a trend.`);
  }
  if (!lines.length) {
    lines.push(zh ? "这是首期读数，暂无可比的上一期。" : ar ? "هذه القراءة الأولى؛ لا يوجد عدد سابق للمقارنة." : "This is the first reading; there is no earlier issue to compare.");
  }
  return lines;
}

// Same 40HQ pool as the rates index: country stats for that destination,
// container 40HC, which is how 40HQ is stored. `weekChange` compares with the
// previous frozen issue; `indexWeekChange` is the live 28-day index change.
export function buildMarketBrief(entries: PriceEntry[], date: string, previous?: MarketBrief | null): MarketBrief {
  const prior = new Map((previous?.ports ?? []).map((port) => [port.destination, port]));
  const live = new Map(liveIndex(entries, date).map((entry) => [entry.port.id, entry]));
  const ports = destinations.map((destination): BriefPort => {
    const stat = countryStats(entries, date, destination.id).containers["40HC"];
    const before = prior.get(destination.id);
    return {
      destination: destination.id,
      median: stat?.median ?? null,
      count: stat?.count ?? null,
      low: stat?.low ?? null,
      high: stat?.high ?? null,
      weekChange: stat && before?.median
        ? Math.round(((stat.median - before.median) / before.median) * 1000) / 10
        : null,
      indexWeekChange: live.get(destination.id)?.weekChange ?? null,
    };
  });
  return {
    date,
    dataAsOf: date,
    windowDays: INDEX_WINDOW_DAYS,
    container: "40HQ",
    outliersDropped: true,
    comparedWith: previous?.date ?? null,
    method: { en: BRIEF_METHOD.en, zh: BRIEF_METHOD.zh, ar: BRIEF_METHOD.ar },
    ports,
  };
}

export function briefDescription(brief: MarketBrief, lang: "en" | "zh" | "ar") {
  const parts = brief.ports.map((port) => {
    const destination = destinations.find((item) => item.id === port.destination);
    const name = lang === "zh" ? destination?.zh ?? port.destination : lang === "ar" ? destination?.ar ?? port.destination : port.destination;
    if (port.median == null || port.count == null) return lang === "zh" ? `${name} 暂无` : lang === "ar" ? `${name} غير متاح` : `${name} n/a`;
    const amount = lang === "zh" ? port.median.toLocaleString("en-US") : briefMoney(port.median);
    const count = lang === "zh" ? `（${port.count}）` : ` (${port.count})`;
    return `${name} ${amount}${count}`;
  });
  if (lang === "zh") {
    const [, month, day] = brief.date.split("-").map(Number);
    return `${month} 月 ${day} 日：${parts.join("，")}。`;
  }
  if (lang === "ar") return `${briefDateLabel(brief.date, "ar")}: ${parts.join("، ")}.`;
  return `${briefDateLabel(brief.date, "en")}: ${parts.join(", ")}.`;
}

export function briefIndexDescription(lang: "en" | "zh" | "ar") {
  return lang === "zh"
    ? "每周一归档的中国到红海 40HQ 市场中位数。每期数字按当周冻结。"
    : lang === "ar"
    ? "أرشيف يوم الاثنين لوسائط سوق 40HQ من الصين إلى البحر الأحمر. يحتفظ كل عدد بأرقام ذلك الأسبوع."
    : "Monday archive of China to Red Sea 40HQ market medians. Each issue keeps the figures from that week.";
}

export function briefSummary(brief: MarketBrief, lang: "en" | "zh" | "ar") {
  return brief.ports.map((port) => {
    const destination = destinations.find((item) => item.id === port.destination);
    const name = lang === "zh" ? destination?.zh ?? port.destination : lang === "ar" ? destination?.ar ?? port.destination : port.destination;
    return port.median == null ? `${name} —` : `${name} ${briefMoney(port.median)}`;
  }).join(lang === "zh" ? " · " : " · ");
}

