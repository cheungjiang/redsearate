"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, Globe2, Menu, X } from "lucide-react";
import { platformNavigation } from "../lib/platform";
import BrandLogo from "./brand-logo";

export default function SubpageShell({
  lang, className, current, languageHref, children,
}: {
  lang: "en" | "zh" | "ar";
  className: string;
  current?: string;
  languageHref: string;
  children: ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const home = `${prefix}/`;
  return (
    <div className={`editorial-site ${className}`}>
      <a className="skip" href="#main">{t("Skip to content", "跳至正文", "الانتقال إلى المحتوى")}</a>
      <header className="header wrap">
        <a href={home} className="brand" aria-label="RedSeaRate home">
          <BrandLogo />
        </a>
        <nav id="main-navigation" className={menu ? "navigation open" : "navigation"} aria-label={t("Main navigation", "主导航", "التنقل الرئيسي")}>
          {platformNavigation.map((item) => (
            <a key={item.id} aria-current={item.id === current ? "page" : undefined}
              href={item.id === "rates" ? (`${prefix}/rates/`) : `${home}#${item.id}`}
              onClick={() => setMenu(false)}>{t(item.en, item.zh, item.ar)}</a>
          ))}
          <div className="mobile-menu-actions">
            <a className="button small join-button" href={`${home}#join`}>{t("Join", "加入", "انضم إلينا")}</a>
            <a className="button small coral" href={`${home}#estimate`}>{t("Get a quote", "获取报价", "احصل على عرض أسعار")}</a>
          </div>
        </nav>
        <div className="header-actions">
          <a className="language" href={languageHref} lang={lang === "en" ? "zh-CN" : "en"}><Globe2 size={16} />{lang === "en" ? "中文" : "EN"}</a>
          <a className="button small join-button header-join" href={`${home}#join`}>{t("Join", "加入", "انضم إلينا")}</a>
          <a className="button small coral header-quote" href={`${home}#estimate`}>{t("Get a quote", "获取报价", "احصل على عرض أسعار")}<ArrowUpRight size={15} /></a>
          <button className="menu-toggle" aria-controls="main-navigation" aria-expanded={menu}
            aria-label={t("Toggle navigation", "展开导航", "تبديل التنقل")} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="wrap">
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} RedSeaRate</span>
          <span>{t("Operator details pending confirmation", "运营信息待确认", "تفاصيل المشغل قيد التأكيد")}</span>
          <a className="text-button" href={`${prefix}/faq/`}>{t("FAQ", "常见问题", "الأسئلة الشائعة")}</a>
          <a className="text-button" href={`${prefix}/methodology/`}>{t("Methodology", "方法与数据", "المنهجية")}</a>
          <a className="text-button" href={`${prefix}/market-brief/`}>{t("Market brief archive", "市场简报归档", "أرشيف ملخصات السوق")}</a>
          <a className="text-button" href={`${home}#newsletter`}>{t("Weekly email", "邮件周报", "النشرة الأسبوعية")}</a>
          <a className="text-button" href={`${prefix}/privacy/`}>{t("Privacy & data", "隐私与数据", "الخصوصية والبيانات")}</a>
          <a className="text-button" href={home}>{t("Back to homepage", "返回首页", "العودة إلى الصفحة الرئيسية")}<ArrowUpRight size={14} /></a>
        </div>
      </footer>
    </div>
  );
}
