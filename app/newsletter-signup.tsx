import { ArrowRight, ArrowUpRight } from "lucide-react";
import { newsletterUrl } from "../lib/newsletter";

export default function NewsletterSignup({ lang }: { lang: "en" | "zh" | "ar" }) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const signup = newsletterUrl(lang);
  const archive = `${prefix}/market-brief/`;
  return (
    <section id="newsletter" className="newsletter-signup wrap" aria-labelledby="newsletter-title">
      <div className="newsletter-panel">
        <div className="newsletter-copy">
          <h2 id="newsletter-title">{t("The Red Sea, once a week.", "红海运价，每周看清。", "البحر الأحمر، مرة واحدة في الأسبوع.")}</h2>
          <p>{t(
            "Five ports. Rate movements, quote counts and what they mean for your next shipment. A free weekly brief, in English.",
            "吉达、苏赫纳、亚喀巴、吉布提、苏丹港。看运价涨跌、报价样本和出运时该留意的变化，每周整理成一封英文简报，免费订阅。",
          "خمسة موانئ. تحركات الأسعار، وعدد عروض الأسعار، وما تعنيه بالنسبة لشحنتك القادمة. نشرة أسبوعية مجانية باللغة الإنجليزية.",
          )}</p>
        </div>
        <div className="newsletter-actions">
          {signup ? (
            <>
              <a className="button coral" href={signup} rel="noreferrer">
                {t("Subscribe free on Substack", "前往 Substack 免费订阅", "اشترك مجانًا على Substack")}<ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <p>{t(
                "One English-language brief a week. Follow any email confirmation steps on Substack. Unsubscribe anytime.",
                "在 Substack 填写邮箱，按提示完成订阅。中英文入口均订阅同一英文刊物，可随时退订。",
              "نشرة إخبارية واحدة باللغة الإنجليزية أسبوعيًا. اتبع خطوات التأكيد عبر البريد الإلكتروني على Substack. يمكنك إلغاء الاشتراك في أي وقت.",
              )}</p>
            </>
          ) : (
            <p className="newsletter-pending">{t(
              "Email subscriptions are not open yet. Read the weekly brief online for now.",
              "邮件订阅即将开放，您可以先在线阅读每周简报。",
            "لم يتم فتح باب الاشتراك عبر البريد الإلكتروني بعد. يمكنك قراءة النشرة الأسبوعية عبر الإنترنت في الوقت الحالي.",
            )}</p>
          )}
          <div className="newsletter-links">
            <a href={archive}>{t("Read past issues", "先看往期简报", "اقرأ الأعداد السابقة")}<ArrowRight size={14} aria-hidden="true" /></a>
            <a href={`${prefix}/privacy/`}>{t("Privacy & data", "隐私与数据", "الخصوصية والبيانات")}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
