type Lang = "en" | "zh" | "ar";

const pick = (lang: Lang, en: string, zh: string, ar?: string) => (lang === "zh" ? zh : lang === "ar" ? (ar ?? en) : en);
const dollars = (n: number) => "$" + n.toLocaleString("en-US");

export function homeInquiryText(input: {
  lang: Lang;
  intent: "quote" | "booking";
  origin: string;
  destination: string;
  referenceFrom: string | null;
  mode: string;
  quantity: number;
  container: string;
  volume: number;
  weight: number;
  date: string;
  offer: { low: number; high: number; validUntil: string } | null;
  market: { median: number; count: number } | null;
  cargo: string;
}) {
  const { lang } = input;
  return [
    input.intent === "quote"
      ? pick(
        lang,
        "RedSeaRate ocean freight quote request (redsearate.com)",
        "RedSeaRate 海运询价（redsearate.com）",
        "طلب عرض أسعار الشحن البحري من RedSeaRate (redsearate.com)",
      )
      : pick(
        lang,
        "RedSeaRate booking request (redsearate.com)",
        "RedSeaRate 订舱需求（redsearate.com）",
        "طلب الحجز عبر RedSeaRate (redsearate.com)",
      ),
    `${pick(lang, "Route", "航线", "المسار")}: ${input.origin} → ${input.destination}`,
    input.referenceFrom ? `${pick(lang, "Shown reference", "页面参考来自", "المرجع المعروض")}: ${input.referenceFrom}` : "",
    input.mode === "FCL"
      ? `${pick(lang, "Equipment", "柜型", "نوع الحاوية")}: ${input.quantity} × ${input.container}`
      : `${pick(lang, "LCL", "拼箱", "LCL")}: ${input.volume} CBM / ${input.weight} kg`,
    `${pick(lang, "Cargo ready", "备货日期", "تاريخ جاهزية الشحنة")}: ${input.date || "-"}`,
    input.offer
      ? `${pick(lang, "Page offer", "页面报价", "عرض السعر على الصفحة")}: ${dollars(input.offer.low)}${input.offer.high !== input.offer.low ? `–${dollars(input.offer.high)}` : ""} (${pick(lang, "valid until", "有效至", "صالح حتى")} ${input.offer.validUntil})`
      : input.market
        ? `${pick(lang, "Market reference", "市场参考价", "مرجع السوق")}: ≈ ${dollars(input.market.median)} (${pick(lang, `median of ${input.market.count} prices`, `${input.market.count} 条中位数`, `وسيط ${input.market.count} سعرًا`)})`
        : `${pick(lang, "Page offer", "页面报价", "عرض السعر على الصفحة")}: ${pick(lang, "on request", "请询价", "عند الطلب")}`,
    `${pick(lang, "Cargo", "货物", "البضاعة")}: ${input.cargo || "-"}`,
  ].filter(Boolean).join("\n");
}

export function jebelAliInquiryText(
  lang: Lang,
  cargo: string,
  facts: { transitDays: number; direct: boolean; carrier: string },
  selection?: { origin: string; container: string; quantity: number; etd: string; price: number | null },
) {
  const money = selection?.price == null ? "" : "US$" + selection.price.toLocaleString("en-US");
  return [
    pick(
      lang,
      "RedSeaRate ocean freight quote request (redsearate.com)",
      "RedSeaRate 海运询价（redsearate.com）",
      "طلب عرض أسعار الشحن البحري من RedSeaRate (redsearate.com)",
    ),
    pick(lang, "Route: China → Jebel Ali", "航线：中国 → 杰贝阿里", "المسار: الصين إلى جبل علي"),
    selection ? pick(lang, `Origin: ${selection.origin}`, `起运港：${selection.origin}`, `ميناء الشحن: ${selection.origin}`) : "",
    selection
      ? pick(
        lang,
        `Equipment: ${selection.quantity} × ${selection.container}`,
        `柜型：${selection.quantity} × ${selection.container}`,
        `نوع الحاوية: ${selection.quantity} × ${selection.container}`,
      )
      : pick(lang, "Equipment: 40HQ", "柜型：40HQ", "نوع الحاوية: 40HQ"),
    selection ? `ETD: ${selection.etd}` : "",
    selection?.price == null
      ? pick(lang, "Page reference: on request", "页面参考价：请询价", "السعر المرجعي على الصفحة: عند الطلب")
      : pick(lang, `Page reference: ${money}`, `页面参考价：${money}`, `السعر المرجعي على الصفحة: ${money}`),
    pick(lang, "Confirmed price: the one we reply with", "确认价格：以我们回复为准", "السعر المؤكد: السعر الذي نرد به"),
    pick(lang, `Transit: ${facts.transitDays} days`, `航程：${facts.transitDays} 天`, `مدة العبور: ${facts.transitDays} يومًا`),
    pick(
      lang,
      `Transshipment: ${facts.direct ? "no" : "yes"}`,
      `中转：${facts.direct ? "否" : "是"}`,
      `إعادة الشحن: ${facts.direct ? "no" : "yes"}`,
    ),
    pick(lang, `Carrier: ${facts.carrier}`, `船公司：${facts.carrier}`, `شركة الشحن: ${facts.carrier}`),
    pick(lang, `Cargo: ${cargo || "-"}`, `货物：${cargo || "-"}`, `البضاعة: ${cargo || "-"}`),
  ].filter(Boolean).join("\n");
}
