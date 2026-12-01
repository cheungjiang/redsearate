"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Anchor,
  Ship,
  Globe2,
  Menu,
  X,
  ShieldCheck,
  Clock3,
  MapPin,
  MoveRight,
  ChevronDown,
  Box,
  MessageCircle,
} from "lucide-react";
import {
  defaultShipment,
  destinations,
  extraOriginArNames,
  extraOriginNames,
  origins,
  estimate,
  pricedLane,
  MARKET_WINDOW_DAYS,
  type Shipment,
  type Snapshot,
} from "../lib/rates";
import { platformNavigation, type DailyIndexSeries, type IndexEntry, type LatestQuote, type SimulationPreview } from "../lib/platform";
import type { JebelAliReference } from "../lib/jebel-ali-prices";
import { marketBrief } from "../lib/seo";
import DailyIndexChart from "./daily-index-chart";
import { CommunityPreview, IndexSnapshot, LatestPosts, RatesPreview } from "./platform-sections";
import type { Guide, Localized } from "../lib/content";
import type { HomeFaq } from "../lib/content-map";
import { homeInquiryText } from "../lib/inquiry";
import { pickWhatsapp, whatsappUrl } from "../lib/whatsapp";
import { InquiryDialog } from "./inquiry-dialog";
import BrandLogo from "./brand-logo";
import NewsletterSignup from "./newsletter-signup";

export type Contact = { whatsapp: string[] };

export default function Home({
  lang,
  snapshot,
  index,
  daily,
  latest,
  contact,
  simulation,
  jebelAli,
  guides,
  faqs,
}: {
  lang: "en" | "zh" | "ar";
  snapshot: Snapshot;
  index: IndexEntry[];
  daily: DailyIndexSeries[];
  latest: LatestQuote[];
  contact: Contact;
  simulation: SimulationPreview | null;
  jebelAli: JebelAliReference[];
  guides: Guide[];
  faqs: HomeFaq[];
}) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const pick = (text: Localized) => (lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en);
  const [shipment, setShipment] = useState<Shipment>(defaultShipment);
  const [result, setResult] = useState<
    (ReturnType<typeof estimate> & { pricedOrigin: string }) | null
  >(null);
  const [menu, setMenu] = useState(false);
  const [intent, setIntent] = useState<"quote" | "booking">("quote");
  const [cargo, setCargo] = useState("");
  const [copied, setCopied] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [today, setToday] = useState("");
  const [estimatorVisible, setEstimatorVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setEstimatorVisible(entry.isIntersecting),
      { rootMargin: "0px 0px -80px 0px" },
    );
    observer.observe(document.getElementById("estimate")!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    setToday(
      new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Shanghai" }),
    );
    setShipment((s) => ({
      ...s,
      date: new Date(Date.now() + 14 * 86400000).toLocaleDateString("en-CA", {
        timeZone: "Asia/Shanghai",
      }),
    }));
  }, [zh]);
  const set = <K extends keyof Shipment>(key: K, value: Shipment[K]) => {
    setShipment((s) => ({ ...s, [key]: value }));
    setResult(null);
  };
  const money = (n: number) => "$" + n.toLocaleString("en-US");
  const port = (id: string) => {
    const p = [...origins, ...destinations].find((p) => p.id === id);
    return lang === "ar" ? (p?.ar ?? extraOriginArNames[id] ?? id) : zh ? (p?.zh ?? extraOriginNames[id] ?? id) : id;
  };
  const priceOf = (s: Shipment) => {
    const picked = pricedLane(snapshot, s);
    return { ...estimate(picked.lane, s), pricedOrigin: picked.origin };
  };
  function openInquiry(value: "quote" | "booking") {
    flushSync(() => {
      setWhatsapp(pickWhatsapp(contact.whatsapp));
      setIntent(value);
      setCopied("");
    });
    dialog.current?.showModal();
  }
  const quoted = (() => {
    try {
      return priceOf(shipment);
    } catch {
      return null;
    }
  })();
  const inquiryText = homeInquiryText({
    lang,
    intent,
    origin: port(shipment.origin),
    destination: port(shipment.destination),
    referenceFrom:
      quoted && quoted.pricedOrigin !== shipment.origin ? port(quoted.pricedOrigin) : null,
    mode: shipment.mode,
    quantity: shipment.quantity,
    container: shipment.container,
    volume: shipment.volume,
    weight: shipment.weight,
    date: shipment.date,
    offer: quoted?.offer
      ? { low: quoted.offer.low, high: quoted.offer.high, validUntil: quoted.offer.validUntil }
      : null,
    market: quoted?.market ? { median: quoted.market.median, count: quoted.market.count } : null,
    cargo,
  });
  const whatsappNumber = whatsapp.replace(/\D/g, "");
  async function copyInquiry(then?: () => void) {
    try {
      await navigator.clipboard.writeText(inquiryText);
      setCopied(
        t("Copied. Paste it into WeChat.", "已复制，粘贴到微信发给我们。", "تم النسخ. الصقه في WeChat."),
      );
    } catch {
      setCopied(
        t(
          "Copy failed. Select the text above.",
          "复制失败，请手动选择上方文字。",
        "فشلت عملية النسخ. حدد النص أعلاه.",
        ),
      );
    }
    then?.();
  }
  function selectRoute(id: string) {
    setShipment((s) => ({ ...s, destination: id }));
    setResult(null);
    document
      .getElementById("estimate")
      ?.scrollIntoView({ block: "center" });
  }
  return (
    <div className="editorial-site home-page">
      <a className="skip" href="#main">
        {t("Skip to content", "跳至正文", "الانتقال إلى المحتوى")}
      </a>
      <header className="header wrap">
        <a
          href={`${prefix}/`}
          className="brand"
          aria-label="RedSeaRate home"
        >
          <BrandLogo />
        </a>
        <nav
          id="main-navigation"
          className={menu ? "navigation open" : "navigation"}
          aria-label={t("Main navigation", "主导航", "التنقل الرئيسي")}
        >
          {platformNavigation.map((item) => (
            <a key={item.id} onClick={() => setMenu(false)} href={`#${item.id}`}>
              {t(item.en, item.zh, item.ar)}
            </a>
          ))}
          <div className="mobile-menu-actions">
            <a className="button small join-button" href="#join" onClick={() => setMenu(false)}>{t("Join", "加入", "انضم إلينا")}</a>
            <button className="button small coral" onClick={() => { setMenu(false); openInquiry("quote"); }}>{t("Get a quote", "获取报价", "احصل على عرض أسعار")}</button>
          </div>
        </nav>
        <div className="header-actions">
          <a
            className="language"
            href={lang === "en" ? "/zh/" : "/"}
            lang={lang === "en" ? "zh-CN" : "en"}
          >
            <Globe2 size={16} />
            {lang === "en" ? "中文" : "EN"}
          </a>
          <a className="button small join-button header-join" href="#join">{t("Join", "加入", "انضم إلينا")}</a>
          <button
            className="button small coral header-quote"
            onClick={() => openInquiry("quote")}
          >
            {t("Get a quote", "获取报价", "احصل على عرض أسعار")}
            <ArrowUpRight size={15} />
          </button>
          <button
            className="menu-toggle"
            aria-controls="main-navigation"
            aria-expanded={menu}
            aria-label={t("Toggle navigation", "展开导航", "تبديل التنقل")}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <h1 className="hero-title">
              <span className="eyebrow">
                {t("OCEAN FREIGHT · CHINA → RED SEA", "海运整箱与拼箱 · 中国 → 红海", "الشحن البحري · الصين إلى البحر الأحمر")}
              </span>
              <span className="hero-headline">
                {t("From China.", "从中国。", "من الصين.")}
                <br />
                {t("To the Red Sea.", "到红海。", "إلى البحر الأحمر.")}
              </span>
            </h1>
            <p>
              {t(
                "Ocean freight from China to Jeddah, Sokhna, Aqaba, Djibouti and Port Sudan. Compare the route. Know the costs. Plan your next shipment.",
                "从中国出发，连接吉达、苏赫纳、亚喀巴、吉布提与苏丹港。看清航线与费用，再安排下一程。",
              "الشحن البحري من الصين إلى جدة والسخنة والعقبة وجيبوتي وبورتسودان. قارن بين المسارات. تعرف على التكاليف. وخطط لشحنتك القادمة.",
              )}
            </p>
            <div className="hero-actions">
              <a className="button coral" href="#estimate">
                {t("Get an Estimate", "获取海运估价", "احصل على تقدير للتكلفة")}
                <ArrowRight size={18} />
              </a>
              <a className="text-link" href="#rates">
                {t("Explore the route", "查看航线", "استكشف المسار")}
                <ArrowUpRight size={15} />
              </a>
            </div>
            <div className="hero-trust">
              <span>
                <ShieldCheck size={16} />
                <span><strong>{t("Clear rate scope", "费用口径清楚", "نطاق سعر واضح")}</strong><small>{t("Ocean freight, port to port", "港到港海运费", "الشحن البحري، من ميناء إلى ميناء")}</small></span>
              </span>
              <span>
                <Anchor size={16} />
                <span><strong>{t("28-day market window", "市场价看近 28 天", "نافذة السوق: 28 يومًا")}</strong><small>{t("Bookable offers expire", "可订报价过期不展示", "تنتهي صلاحية العروض القابلة للحجز")}</small></span>
              </span>
              <span>
                <Globe2 size={16} />
                <span><strong>{t("Talk to our team", "直接联系团队", "تواصل مع فريقنا")}</strong><small>{t("WeChat & WhatsApp", "微信与 WhatsApp", "WeChat و WhatsApp")}</small></span>
              </span>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src="/ship.webp"
              srcSet="/ship-800.webp 800w, /ship-1200.webp 1200w, /ship.webp 1536w"
              sizes="(max-width: 540px) 100vw, (max-width: 1024px) 95vw, 78vw"
              alt={t(
                "Aerial view of a container ship crossing deep teal ocean",
                "集装箱船航行于深蓝海面的航拍画面",
              "منظر جوي لسفينة حاويات تعبر المحيط ذي اللون الأزرق المخضر الغامق",
              )}
              fetchPriority="high"
              width="1536"
              height="1024"
            />
            <div className="image-top">
              <span className="image-label">
                {t("A CLEARER ROUTE.", "下一程，向海而行。", "طريق أكثر وضوحًا.")}<br />
                {t("A BROADER HORIZON.", "先看清，再出发。", "أفق أوسع.")}
              </span>
              <ArrowUpRight size={24} />
            </div>
          </div>
        </section>
        <IndexSnapshot lang={lang} liveEntries={index} demoEntries={simulation?.index ?? null} asOf={snapshot.today} brief={marketBrief(index, snapshot.today, lang)} home />
        <RatesPreview lang={lang} snapshot={snapshot} shipment={shipment} samples={simulation?.rates ?? []} jebelAli={jebelAli} onSelect={selectRoute} />
        <LatestPosts lang={lang} quotes={latest} />
        <section id="estimate" className="estimator wrap">
          <div className="estimate-top">
            <div>
              <h2>
                <Ship size={20} />
                {t(
                  "Get an ocean freight estimate",
                  "查一程海运，心中有数",
                "احصل على تقدير لتكلفة الشحن البحري",
                )}
              </h2>
              <p>
                {t(
                  "Your route. Your cargo. A clearer picture.",
                  "输入航线与货量，获取预算参考。",
                "مسارك. شحنتك. صورة أوضح.",
                )}
              </p>
            </div>
            <div
              className="segmented"
              aria-label={t("Shipping mode", "运输方式", "طريقة الشحن")}
            >
              {(["FCL", "LCL"] as const).map((mode) => (
                <button
                  key={mode}
                  aria-pressed={shipment.mode === mode}
                  className={shipment.mode === mode ? "active" : ""}
                  onClick={() => set("mode", mode)}
                >
                  {mode}{" "}
                  <span>
                    {mode === "FCL"
                      ? t("Full container", "整柜", "حاوية كاملة")
                      : t("Shared container", "拼箱", "حاوية مشتركة")}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setResult(priceOf(shipment));
            }}
          >
            <div className="estimate-fields">
              <label>
                <span>
                  <MapPin size={13} />
                  {t("Origin port", "起运港", "ميناء الشحن")}
                </span>
                <select
                  value={shipment.origin}
                  onChange={(e) => set("origin", e.target.value)}
                >
                  {origins.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === "ar" ? p.ar : zh ? p.zh : p.id}, {t("China", "中国", "الصين")}
                    </option>
                  ))}
                </select>
              </label>
              <span className="field-arrow">
                <MoveRight size={20} />
              </span>
              <label>
                <span>
                  <MapPin size={13} />
                  {t("Destination port", "目的港", "ميناء الوصول")}
                </span>
                <select
                  value={shipment.destination}
                  onChange={(e) => set("destination", e.target.value)}
                >
                  {destinations.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === "ar" ? p.ar : zh ? p.zh : p.id}, {lang === "ar" ? p.countryAr : zh ? p.countryZh : p.country}
                    </option>
                  ))}
                </select>
              </label>
              {shipment.mode === "FCL" ? (
                <>
                  <label>
                    <span>
                      <Box size={13} />
                      {t("Container type", "柜型", "نوع الحاوية")}
                    </span>
                    <select
                      value={shipment.container}
                      onChange={(e) => set("container", e.target.value)}
                    >
                      <option value="20GP">20GP · 20′</option>
                      <option value="40GP">40GP · 40′</option>
                      <option value="40HC">40HC · 40′</option>
                    </select>
                  </label>
                  <label className="quantity">
                    <span>{t("Quantity", "数量", "الكمية")}</span>
                    <input
                      aria-label={t("Container quantity", "集装箱数量", "عدد الحاويات")}
                      required
                      type="number"
                      min="1"
                      max="100"
                      value={shipment.quantity}
                      onChange={(e) => set("quantity", Number(e.target.value))}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    <span>{t("Volume (CBM)", "体积（立方米）", "الحجم (متر مكعب)")}</span>
                    <input
                      required
                      type="number"
                      min="0.1"
                      step="0.1"
                      max="1000"
                      value={shipment.volume}
                      onChange={(e) => set("volume", Number(e.target.value))}
                    />
                  </label>
                  <label className="weight">
                    <span>{t("Weight (kg)", "重量（公斤）", "الوزن (كجم)")}</span>
                    <input
                      required
                      type="number"
                      min="1"
                      max="1000000"
                      value={shipment.weight}
                      onChange={(e) => set("weight", Number(e.target.value))}
                    />
                  </label>
                </>
              )}
              <label>
                <span>
                  <Clock3 size={13} />
                  {t("Cargo ready date", "备货日期", "تاريخ جاهزية الشحنة")}
                </span>
                <input
                  required
                  type="date"
                  min={today}
                  value={shipment.date}
                  onChange={(e) => set("date", e.target.value)}
                />
              </label>
              <button className="button coral estimate-button" type="submit">
                {t("Estimate rate", "获取估价", "احصل على التقدير")}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>
          <div className="estimate-note">
            <ShieldCheck size={13} />
            {t(
              "No sign-up. No commitment. Just a better starting point.",
              "无需注册，无需承诺，先为出运做好准备。",
            "لا حاجة للتسجيل. لا التزام. مجرد نقطة انطلاق أفضل.",
            )}
            <span>
              {t(
                `USD · Checked ${snapshot.today}`,
                `美元 · ${snapshot.today} 查询`,
              `دولار أمريكي · تم التحقق في ${snapshot.today}`,
              )}
            </span>
          </div>
          {result && (
            <div className="estimate-result" role="status">
              <div>
                <span className="eyebrow">
                  {result.offer
                    ? t("OUR OFFER", "本站报价", "عرضنا")
                    : result.market
                      ? t("MARKET REFERENCE · MEDIAN", "市场参考价 · 中位数", "مرجع السوق · الوسيط")
                      : t("NO CURRENT PRICE", "暂无有效价格", "لا يوجد سعر حالي")}
                </span>
                <h3>
                  {result.offer ? (
                    <>
                      {money(result.offer.low)}
                      {result.offer.high !== result.offer.low &&
                        ` – ${money(result.offer.high)}`}{" "}
                      <small>USD</small>
                    </>
                  ) : result.market ? (
                    <>
                      ≈ {money(result.market.median)} <small>USD</small>
                    </>
                  ) : (
                    t("Price on request", "请询价", "السعر عند الطلب")
                  )}
                </h3>
                <p>
                  {port(result.pricedOrigin)} → {port(shipment.destination)} ·{" "}
                  {shipment.mode === "FCL"
                    ? `${shipment.quantity} × ${shipment.container}`
                    : `${shipment.volume} CBM / ${shipment.weight} kg · ${result.units.toFixed(1)} W/M`}
                  {result.offer?.transitMin &&
                    ` · ${result.offer.transitMin}–${result.offer.transitMax ?? result.offer.transitMin} ${t("days", "天", "يومًا")}`}
                  {result.offer &&
                    ` · ${t("valid until", "有效至", "صالح حتى")} ${result.offer.validUntil}`}
                </p>
                <p className="market-line">
                  {(result.pricedOrigin !== shipment.origin
                    ? t(
                        `${port(shipment.origin)} to ${port(shipment.destination)} has no price in the last ${MARKET_WINDOW_DAYS} days. The figure is from ${port(result.pricedOrigin)}. `,
                        `${port(shipment.origin)}到${port(shipment.destination)}近 ${MARKET_WINDOW_DAYS} 天没有报价，下面的数字来自${port(result.pricedOrigin)}。`,
                      `لم يُسجل سعر ${port(shipment.origin)} إلى ${port(shipment.destination)} خلال الأيام ${MARKET_WINDOW_DAYS} الماضية. هذا الرقم مأخوذ من ${port(result.pricedOrigin)}. `,
                      )
                    : "") +
                    (result.market && !result.offer
                      ? t(
                          `Median of ${result.market.count} market prices collected in the last ${MARKET_WINDOW_DAYS} days. Not a bookable offer: space and the final price are confirmed on WeChat or WhatsApp.`,
                          `近 ${MARKET_WINDOW_DAYS} 天收集的 ${result.market.count} 条市场报价的中位数，不是可直接订舱的报价；舱位和最终价格以微信或 WhatsApp 确认为准。`,
                        `وسيط ${result.market.count} سعرًا من أسعار السوق التي جُمعت خلال آخر ${MARKET_WINDOW_DAYS} يومًا. هذا العرض غير قابل للحجز: يتم تأكيد توفر المساحة والسعر النهائي عبر WeChat أو WhatsApp.`,
                        )
                      : result.market
                        ? t(
                            `Market reference: median ${money(result.market.median)} from ${result.market.count} team-collected prices in the last ${MARKET_WINDOW_DAYS} days.`,
                            `市场参考：近 ${MARKET_WINDOW_DAYS} 天团队收集的 ${result.market.count} 条报价，中位数 ${money(result.market.median)}。`,
                          `مرجع السوق: الوسيط ${money(result.market.median)} من ${result.market.count} عرض سعر جمعه الفريق خلال آخر ${MARKET_WINDOW_DAYS} يومًا.`,
                          )
                        : t(
                            "No current market price for this lane yet. Ask us for a quote.",
                            "该航线暂无市场报价，欢迎直接询价。",
                          "لا يوجد سعر سوقي حالي لهذا المسار حتى الآن. يرجى الاتصال بنا للحصول على عرض أسعار.",
                          ))}
                </p>
              </div>
              <div className="result-actions">
                <button
                  className="button coral"
                  onClick={() => openInquiry("quote")}
                >
                  {t("Get a tailored quote", "获取专属报价", "احصل على عرض أسعار مخصص")}
                  <ArrowRight size={16} />
                </button>
                <button
                  className="text-button"
                  onClick={() => openInquiry("booking")}
                >
                  {t("Request a booking", "提交订舱需求", "اطلب حجزًا")}
                  <ArrowUpRight size={14} />
                </button>
              </div>
              <p className="result-disclaimer">
                {t(
                  "Total port-to-port ocean freight for the shipment entered. Excludes origin and destination charges, customs, insurance and inland transport. Space and final price are confirmed on WeChat or WhatsApp.",
                  "按所填货量计算的港到港海运费合计，不含起运港及目的港费用、清关、保险和内陆运输。舱位和最终价格以微信或 WhatsApp 确认为准。",
                "إجمالي الشحن البحري من ميناء إلى ميناء للشحنة المُدخلة. لا يشمل رسوم المنشأ والمقصد والرسوم الجمركية والتأمين والنقل الداخلي. يتم تأكيد المساحة والسعر النهائي عبر WeChat أو WhatsApp.",
                )}
              </p>
            </div>
          )}
        </section>
        <div className="brief-overview wrap">
          <section id="brief" className="trend-section" aria-label={t("40HQ median trend, daily", "40HQ 中位数走势（每日）", "اتجاه الوسيط اليومي لـ 40HQ")}>
            <DailyIndexChart lang={lang} series={daily} />
          </section>
        </div>
        <NewsletterSignup lang={lang} />
        <CommunityPreview lang={lang} onContact={() => openInquiry("quote")} />
        <section className="approach wrap">
          <h2>
            {t("More than a rate.", "不只是一个价格。", "أكثر من مجرد سعر.")}<br />
            <span>{t("A straighter course.", "是一条更清楚的路。", "مسار أكثر استقامة.")}</span>
          </h2>
          <p>{t(
            "A useful quote starts with a clear scope. We connect your cargo, route and timing, then confirm the details with you.",
            "一份有用的报价，先把费用范围说清楚。从货物、航线到出运时间，我们与您逐项确认，让下一程更有把握。",
          "يبدأ عرض الأسعار المفيد بتحديد نطاق واضح. نقوم بربط شحنتك بالمسار والتوقيت المناسبين، ثم نؤكد التفاصيل معك.",
          )}</p>
          <button className="text-button" onClick={() => openInquiry("quote")}>
            {t("Discuss your shipment", "聊聊您的出运计划", "ناقش شحنتك")}<ArrowRight size={20} />
          </button>
        </section>
        <section id="guides" className="section wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow muted">
                {t(
                  "A LITTLE KNOWLEDGE GOES A LONG WAY",
                  "多一点了解，少一点未知",
                "القليل من المعرفة يقطع شوطًا طويلاً",
                )}
              </div>
              <h2>
                {t(
                  "Good cargo starts with good insight.",
                  "让知识，先于货物启航。",
                "الشحن الجيد يبدأ بفهم عميق.",
                )}
              </h2>
            </div>
            <span className="guide-label">
              {t("THE RED SEA NOTEBOOK", "红海出运笔记", "مفكرة البحر الأحمر")}
              <ArrowDownRight size={18} />
            </span>
          </div>
          <div className="guide-grid">
            {guides.map((g) => (
              <a
                className="guide-card"
                key={g.slug}
                href={`${prefix}/guides/${g.slug}/`}
              >
                <span className="article-tag">
                  {pick(g.tag)} <span>{t("FULL GUIDE", "全文", "الدليل الكامل")}</span>
                </span>
                <h3>{pick(g.title)}</h3>
                <span className="guide-read">
                  {t("Read the guide", "阅读全文", "اقرأ الدليل")}
                  <ArrowRight size={15} />
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="cta-section wrap">
          <div>
            <div className="eyebrow">
              {t("LET’S MOVE FORWARD", "下一程，一起出发", "لنمضِ قدماً")}
            </div>
            <h2>
              {t(
                "Your cargo. Our next conversation.",
                "您的货物，我们的下一次对话。",
              "شحنتك. محادثتنا القادمة.",
              )}
            </h2>
            <p>
              {t(
                "Tell us what’s moving. We’ll help you find a clearer way forward.",
                "告诉我们您的出运计划，一起找到更清晰的运输方案。",
              "أخبرنا بما تنقله. وسنساعدك في إيجاد طريق أوضح للمضي قدمًا.",
              )}
            </p>
          </div>
          <div>
            <button
              className="button coral"
              onClick={() => openInquiry("quote")}
            >
              {t("Let’s talk freight", "获取专属海运报价", "لنتحدث عن الشحن")}
              <ArrowUpRight size={18} />
            </button>
            <span>
              {t(
                "No obligation. Just a conversation.",
                "无需承诺，从一次咨询开始。",
              "لا يوجد أي التزام. مجرد محادثة.",
              )}
            </span>
          </div>
        </section>
        <section className="faq wrap">
          <h2>{t("Before you set sail.", "出运前，您可能想了解。", "قبل أن تبحر.")}</h2>
          <div>
            {faqs.map((f) => (
              <details key={f.q.en}>
                <summary>
                  {pick(f.q)}
                  <ChevronDown size={17} />
                </summary>
                <p>{pick(f.a)}</p>
              </details>
            ))}
          </div>
          <p>
            <a className="text-button" href={`${prefix}/faq/`}>
              {t("See all shipping FAQs", "查看全部海运常见问题", "اطلع على جميع الأسئلة الشائعة المتعلقة بالشحن")}
              <ArrowRight size={15} />
            </a>
          </p>
        </section>
      </main>
      <footer className="wrap">
        <div className="footer-main">
          <a href={`${prefix}/`} className="brand">
            <BrandLogo />
          </a>
          <p>
            {t(
              "More than a rate. A straighter course.",
              "不止于运价，更是一条更直的航线。",
            "أكثر من مجرد سعر. مسار أكثر استقامة.",
            )}
          </p>
          <a href="#estimate">
            {t("Estimate a shipment", "估算运费", "تقدير تكلفة الشحن")}
            <ArrowUpRight size={14} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} RedSeaRate</span>
          <span>
            {t(
              "Operator details pending confirmation",
              "运营信息待确认",
            "تفاصيل المشغل قيد التأكيد",
            )}
          </span>
          <a className="text-button" href={`${prefix}/methodology/`}>
            {t("Methodology & data", "方法与数据", "المنهجية والبيانات")}
          </a>
          <a className="text-button" href="#newsletter">{t("Weekly brief", "每周运价简报", "نشرة أسبوعية")}</a>
          <a className="text-button" href={`${prefix}/privacy/`}>
            {t("Privacy & data", "隐私与数据", "الخصوصية والبيانات")}
          </a>
        </div>
      </footer>
      <div className={`mobile-bar${estimatorVisible ? " context-hidden" : ""}`}>
        <a href="#estimate" className="button dark">
          {t("Estimate freight", "估算海运费", "تقدير تكلفة الشحن")}
          <ArrowRight size={16} />
        </a>
        <button className="button coral" onClick={() => openInquiry("quote")}>
          {t("Get a quote", "获取报价", "احصل على عرض أسعار")}
          <ArrowUpRight size={16} />
        </button>
        {contact.whatsapp.length > 0 && (
          <button
            type="button"
            className="button whatsapp icon-only"
            aria-label="WhatsApp"
            onClick={() => {
              const url = whatsappUrl(pickWhatsapp(contact.whatsapp), inquiryText);
              if (url) window.open(url, "_blank", "noopener");
            }}
          >
            <MessageCircle size={18} />
          </button>
        )}
      </div>
      <InquiryDialog
        lang={lang}
        intent={intent}
        inquiryText={inquiryText}
        cargo={cargo}
        onCargo={setCargo}
        copied={copied}
        onCopy={() => copyInquiry()}
        whatsappLabel={whatsapp}
        whatsappNumber={whatsappNumber}
        dialogRef={dialog}
      />
    </div>
  );
}
