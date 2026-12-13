import { ArrowRight } from "lucide-react";
import { getGuides } from "../lib/content-store";
import { countries, type Country, type CountryStats } from "../lib/countries";
import { countryFaqs, countryJsonLd } from "../lib/seo";
import { destinations, extraOriginArNames, extraOriginNames, origins } from "../lib/rates";
import { JsonLd } from "./json-ld";
import SubpageShell from "./subpage-shell";

export default function CountryPage({
  lang, country, stats, today, laneSlugs = {}, routeLinks = [],
}: {
  lang: "en" | "zh" | "ar";
  country: Country;
  stats: CountryStats;
  today: string;
  laneSlugs?: Record<string, string>;
  routeLinks?: { slug: string; en: string; zh: string; ar?: string }[];
}) {
  const zh = lang === "zh";
  const ar = lang === "ar";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const pick = (text: { en: string; zh: string; ar?: string }) => (lang === "zh" ? text.zh : lang === "ar" ? (text.ar ?? text.en) : text.en);
  const home = `${prefix}/`;
  const href = (slug: string, inZh = zh) => `${inZh ? "/zh" : ""}/${slug}/`;
  const port = destinations.find((d) => d.id === country.destination)!;
  const portName = zh ? port.zh : ar ? port.ar : port.id;
  const originName = (id: string) =>
    zh ? origins.find((o) => o.id === id)?.zh ?? extraOriginNames[id] ?? id
    : ar ? origins.find((o) => o.id === id)?.ar ?? extraOriginArNames[id] ?? id
    : id;
  const money = (n: number) => `US$${n.toLocaleString("en-US")}`;
  const cell = (s?: { median: number; count: number }) =>
    s ? `${money(s.median)} (${s.count})` : "—";
  const faqs = countryFaqs(country, stats, today, lang);
  const publishedGuides = new Set(getGuides().map((guide) => guide.slug));
  const hasFreeDays = stats.origins.some((o) => o.freeDays);
  const hq = stats.containers["40HC"];
  const transitRange = country.transit ? pick(country.transit.range) : "";
  return (
    <SubpageShell lang={lang} className="guide-page country-page" languageHref={href(country.slug, lang === "en")}>
      <JsonLd data={countryJsonLd(country, stats, today, lang)} />
      <article className="guide-article country-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航", "مسار التنقل")}>
          <a href={home}>RedSeaRate</a> / <a href={`${prefix}/rates/`}>{t("Rates", "航线运价", "الأسعار")}</a>
        </nav>
        <span className="article-tag">{t(`CHINA → ${port.id.toUpperCase()} · ${port.code}`, `中国 → ${port.zh} · ${port.code}`, `الصين إلى ${port.ar} · ${port.code}`)}</span>
        <h1>{pick(country.title)}</h1>
        <p className="guide-meta">
          RedSeaRate · {t("Prices updated", "价格更新于", "آخر تحديث للأسعار")} <time dateTime={today}>{today}</time>
        </p>

        {country.summary && <p className="country-summary">{pick(country.summary)}</p>}
        {country.slug === "shipping-from-china-to-saudi-arabia" && hq && (
          <p className="country-summary">
            {t(
              `China to Saudi Arabia shipping price (ocean freight, port-to-port to Jeddah): 40HQ median ${money(hq.median)} per container, ${hq.count} quotes, as of ${today}. Transit ${transitRange}. Excludes origin and destination charges, duty and VAT.`,
              `中国到沙特海运价格（海运费，港到港，至吉达）：40HQ 中位数 ${money(hq.median)} /柜，${hq.count} 条报价，截至 ${today}。航程 ${transitRange}。不含起运港和目的港费用、关税和增值税。`,
              `سعر الشحن من الصين إلى السعودية (الشحن البحري، من ميناء إلى ميناء إلى جدة): وسيط 40HQ هو ${money(hq.median)} للحاوية، ${hq.count} عرض سعر، حتى ${today}. مدة النقل ${transitRange}. لا يشمل رسوم المنشأ والمقصد والرسوم الجمركية وضريبة القيمة المضافة.`,
            )}
          </p>
        )}

        <div className="answer-box">
          {faqs.slice(0, 2).map((f) => <p key={f.q}>{f.a}</p>)}
        </div>

        <h2>{t(`Current ${portName} rates by China origin port`, `中国各起运港到${portName}的当前运价`, `أسعار ${portName} الحالية حسب ميناء الشحن في الصين`)}</h2>
        {stats.origins.length ? (
          <div className="rates-scroll" tabIndex={0} role="region" aria-label={t("Rates by origin port", "各起运港运价", "الأسعار حسب ميناء الشحن")}>
            <table className="country-table">
              <thead>
                <tr>
                  <th scope="col">{t("Origin port", "起运港", "ميناء الشحن")}</th>
                  <th scope="col">{t("20GP median (quotes)", "20GP 中位数（报价数）", "وسيط 20GP (عدد العروض)")}</th>
                  <th scope="col">{t("40HQ median (quotes)", "40HQ 中位数（报价数）", "وسيط 40HQ (عدد العروض)")}</th>
                  <th scope="col">{t("Carriers", "船公司", "شركات الشحن")}</th>
                  {hasFreeDays && <th scope="col">{t("Free time", "免柜期", "فترة الإعفاء")}</th>}
                </tr>
              </thead>
              <tbody>
                {stats.origins.map((o) => (
                  <tr key={o.origin}>
                    <th scope="row">{laneSlugs[o.origin] ? <a href={`${prefix}/${laneSlugs[o.origin]}/`}>{originName(o.origin)}</a> : originName(o.origin)}</th>
                    <td>{cell(o.containers["20GP"])}</td>
                    <td>{cell(o.containers["40HC"])}</td>
                    <td>{o.carriers.join(", ") || "—"}</td>
                    {hasFreeDays && <td>{o.freeDays ? (o.freeDays[0] === o.freeDays[1] ? t(`${o.freeDays[0]} days`, `${o.freeDays[0]} 天`, `${o.freeDays[0]} يومًا`) : t(`${o.freeDays[0]}–${o.freeDays[1]} days`, `${o.freeDays[0]}–${o.freeDays[1]} 天`, `${o.freeDays[0]}–${o.freeDays[1]} يومًا`)) : "—"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>{t("No market quotes collected for this port in the last 28 days.", "近 28 天暂未收集到该港口的市场报价。", "لم تُجمع أي عروض أسعار سوقية لهذا الميناء خلال آخر 28 يومًا.")}</p>
        )}
        <p className="platform-note">
          {t(
            `Port-to-port ocean freight in USD per container, median of market quotes collected in the last 28 days (${stats.quotes} quotes in total). Origin charges, destination charges, duty and inland transport are not included. A market reading, not a bookable offer.`,
            `港到港海运费，美元/柜，近 28 天收集的市场报价中位数（共 ${stats.quotes} 条）。不含起运港费用、目的港费用、关税和内陆运输。这是市场读数，不是可订舱报价。`,
            `الشحن البحري من ميناء إلى ميناء بالدولار الأمريكي لكل حاوية، وهو وسيط عروض الأسعار السوقية التي جُمعت خلال آخر 28 يومًا (إجمالي ${stats.quotes} عرض سعر). لا يشمل رسوم المنشأ ورسوم الوصول والرسوم الجمركية والنقل الداخلي. هذه قراءة للسوق، وليست عرضًا قابلًا للحجز.`,
          )}
        </p>

        {routeLinks.length > 0 && (
          <>
            <h2>{t(`Routes from China to ${portName}`, `中国到${portName}的各条航线`, `مسارات الشحن من الصين إلى ${portName}`)}</h2>
            <ul>
              {routeLinks.map((route) => (
                <li key={route.slug}>
                  <a href={`${prefix}/${route.slug}/`}>{zh ? route.zh : ar ? (route.ar ?? route.en) : route.en}</a>
                </li>
              ))}
            </ul>
          </>
        )}

        <h2>{t(`How long does shipping from China to ${pick(country.name)} take?`, `中国到${pick(country.name)}海运要多久？`, `كم تستغرق مدة الشحن من الصين إلى ${pick(country.name)}؟`)}</h2>
        {country.transit ? (
          <p><strong>{pick(country.transit.range)}{t(".", "。")}</strong>{t(" ", "")}{pick(country.transit.note)}</p>
        ) : (
          <p>{t(
            "Direct sailings are limited and many services tranship, so transit depends on the connection. Ask for the routing and connection port with every quote.",
            "直航有限，很多航线需要中转，时效取决于衔接情况。每次询价请确认航线和中转港。",
            "الرحلات المباشرة محدودة، وكثير من الخدمات يعيد الشحن، لذا تعتمد مدة النقل على الربط. اطلب مسار الشحن وميناء التحويل مع كل عرض سعر.",
          )}</p>
        )}

        <h2>{t("Documents and customs", "单证与清关", "المستندات والجمارك")}</h2>
        <ul>{country.documents.map((d) => <li key={d.en}>{pick(d)}</li>)}</ul>
        {country.slug === "shipping-from-china-to-saudi-arabia" && publishedGuides.has("shipping-to-jeddah-saber") && (
          <p><a href={`${prefix}/guides/shipping-to-jeddah-saber/`}>{t("Jeddah: SABER in 5 steps", "吉达：SABER 分五步", "جدة: شهادة سابر في 5 خطوات")}</a></p>
        )}
        {country.slug === "shipping-from-china-to-egypt" && publishedGuides.has("shipping-to-sokhna-acid") && (
          <p><a href={`${prefix}/guides/shipping-to-sokhna-acid/`}>{t("Sokhna: the ACID number in 3 steps", "苏赫纳：ACID 编号分三步", "السخنة: رقم ACID في 3 خطوات")}</a></p>
        )}
        {country.slug === "shipping-from-china-to-jordan" && publishedGuides.has("jordan-import-clearance-aqaba") && (
          <p><a href={`${prefix}/guides/jordan-import-clearance-aqaba/`}>{t("Jordan: Aqaba import clearance", "约旦：亚喀巴进口清关", "الأردن: التخليص الجمركي في العقبة")}</a></p>
        )}
        {country.slug === "shipping-from-china-to-djibouti" && publishedGuides.has("djibouti-import-clearance-ethiopia-transit") && (
          <p><a href={`${prefix}/guides/djibouti-import-clearance-ethiopia-transit/`}>{t("Djibouti: ECTN and Ethiopia transit", "吉布提：ECTN 与埃塞过境", "جيبوتي: شهادة ECTN والعبور إلى إثيوبيا")}</a></p>
        )}
        {country.slug === "shipping-from-china-to-sudan" && publishedGuides.has("sudan-import-clearance-port-sudan") && (
          <p><a href={`${prefix}/guides/sudan-import-clearance-port-sudan/`}>{t("Sudan: ACD and Port Sudan clearance", "苏丹：ACD 与苏丹港清关", "السودان: شهادة ACD والتخليص في بورتسودان")}</a></p>
        )}
        {country.taxes && <p>{pick(country.taxes)}</p>}

        <h2>{t("Current situation", "当前航线状况", "الوضع الحالي")}</h2>
        <p>{pick(country.situation)}</p>

        <h2>{t("What a port-to-port rate leaves out", "港到港运价不包含什么", "ما الذي لا يشمله سعر الشحن من ميناء إلى ميناء")}</h2>
        <p>{t(
          "Quotes on this page cover ocean freight only. Budget separately for origin charges in China (terminal handling, document and seal fees), destination port charges, any drop-off or war-risk surcharge the carrier bills at destination, customs duty and taxes, and delivery from the port.",
          "本页报价只含海运费。请另行预算中国起运港费用（码头操作费、单证费、封条费）、目的港港杂、船公司在目的港收取的还箱费或战争风险附加费、关税和税费，以及从港口到仓库的派送。",
          "تشمل الأسعار الواردة في هذه الصفحة الشحن البحري فقط. خصص ميزانية منفصلة لرسوم الشحن في الصين (المناولة في المحطة، ورسوم المستندات والأختام)، ورسوم ميناء الوصول، وأي رسوم إعادة حاوية أو رسوم إضافية لمخاطر الحرب يفرضها الناقل في ميناء الوصول، والرسوم الجمركية والضرائب، والتوصيل من الميناء.",
        )}</p>

        <h2>{t("Frequently asked questions", "常见问题", "الأسئلة الشائعة")}</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>

        <div className="guide-cta">
          <a className="button coral" href={`${home}#estimate`}>
            {t("Get a quote for your shipment", "获取我的出运报价", "احصل على عرض سعر لشحنتك")}<ArrowRight size={16} />
          </a>
          <a className="text-button" href={`${prefix}/rates/`}>
            {t("All Red Sea rates", "全部红海运价", "جميع أسعار البحر الأحمر")}<ArrowRight size={15} />
          </a>
        </div>

        <aside className="related-guides" aria-labelledby="countries-title">
          <h2 id="countries-title">{t("Other Red Sea destinations", "其他红海目的地", "وجهات أخرى على البحر الأحمر")}</h2>
          <ul>
            {countries.filter((c) => c.slug !== country.slug).map((c) => (
              <li key={c.slug}><a href={`${prefix}/${c.slug}/`}>{pick(c.title)}</a></li>
            ))}
          </ul>
          <h2>{t("Sources", "资料来源", "المصادر")}</h2>
          <ul className="sources">
            {country.sources.map((s) => (
              <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.title}</a></li>
            ))}
          </ul>
        </aside>
      </article>
    </SubpageShell>
  );
}
