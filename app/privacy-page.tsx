import SubpageShell from "./subpage-shell";

export default function PrivacyPage({ lang }: { lang: "en" | "zh" | "ar" }) {
  const zh = lang === "zh";
  const prefix = lang === "zh" ? "/zh" : lang === "ar" ? "/ar" : "";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const home = `${prefix}/`;
  return (
    <SubpageShell lang={lang} className="guide-page" languageHref={lang === "en" ? "/zh/privacy/" : "/privacy/"}>
      <article className="guide-article wrap">
        <nav className="breadcrumbs" aria-label={t("Breadcrumb", "面包屑导航")}>
          <a href={home}>{t("Home", "首页", "الرئيسية")}</a>{" / "}<span>{t("Privacy & data", "隐私与数据", "الخصوصية والبيانات")}</span>
        </nav>
        <h1>{t("Privacy & data", "隐私与数据", "الخصوصية والبيانات")}</h1>
        <p className="guide-meta">{t("Updated", "更新日期", "آخر تحديث")} <time dateTime="2026-11-24">2026-11-24</time></p>
        <p>{t(
          "You can read rates, use the estimator and browse guides without an account or an email address. Newsletter signup is separate and optional.",
          "查看运价、估算运费和阅读指南都无需注册或提供邮箱。邮件周报单独订阅，不订阅也不影响使用网站。",
          "يمكنك قراءة الأسعار واستخدام أداة التقدير وتصفح الأدلة دون حساب أو بريد إلكتروني. والاشتراك في النشرة منفصل واختياري.",
        )}</p>

        <h2>{t("The weekly email", "关于邮件周报", "النشرة الأسبوعية عبر البريد")}</h2>
        <p>{t(
          "The subscribe button opens RedSeaRate's publication on Substack. Your email goes directly to Substack, which hosts the subscriber list and delivers our free weekly market brief. RedSeaRate can access subscriber details to manage this publication. Both site languages currently lead to the same English-language publication; using the Chinese site does not select a separate Chinese email edition.",
          "订阅按钮会带您前往 RedSeaRate 的 Substack 刊物。邮箱直接提交给 Substack，由该平台托管订阅名单并发送免费市场周报。RedSeaRate 可访问管理本刊所需的订阅资料。目前中英文网站入口均指向同一英文刊物，使用中文网站不会自动订阅独立的中文版邮件。",
          "يفتح زر الاشتراك نشرة RedSeaRate على Substack. ويذهب بريدك الإلكتروني مباشرة إلى Substack، التي تستضيف قائمة المشتركين وترسل نشرة السوق الأسبوعية المجانية. ويمكن لـ RedSeaRate الوصول إلى بيانات المشتركين لإدارة هذه النشرة. وتؤدي لغتا الموقع حاليًّا إلى النشرة نفسها باللغة الإنجليزية؛ واستخدام الموقع بالصينية لا يختار نسخة بريد صينية منفصلة.",
        )}</p>
        <p>{t(
          "By subscribing, you ask to receive our weekly market brief, including links to current rates and our quote service. Read the signup notices and complete any verification steps Substack shows or emails to you. We do not sell the subscriber list or use it to sign you up for unrelated marketing. Subscription addresses are not stored in this site's repository or static pages.",
          "订阅用于接收市场周报，邮件中会包含当前运价和本站询价服务的链接。请阅读订阅页说明，并按 Substack 页面或邮件提示完成验证。我们不出售订阅名单，也不将邮箱用于未经同意的无关营销。订阅邮箱不会写入本站代码仓库或静态页面。",
          "بالاشتراك، تطلب تلقي نشرة السوق الأسبوعية، بما فيها روابط إلى الأسعار الحالية وخدمة عروض الأسعار لدينا. اقرأ إشعارات التسجيل وأكمل أي خطوات تحقق تعرضها Substack أو ترسلها إليك بالبريد. ولا نبيع قائمة المشتركين ولا نستخدمها لتسجيلك في تسويق غير ذي صلة. ولا تُخزَّن عناوين الاشتراك في مستودع هذا الموقع أو صفحاته الثابتة.",
        )}</p>
        <p>{t(
          "Substack is based in the United States and uses service providers in the US and other countries, so subscription data may be processed outside China. Its service may collect technical and usage information, including IP addresses, cookies and email engagement data, under its own privacy policy. Read that policy and the signup notices before subscribing. No Substack script or form is loaded while you browse this site; you choose whether to visit the external signup page.",
          "Substack 总部位于美国，并使用美国及其他国家的服务商，订阅数据可能在中国境外处理。该平台可能按其隐私政策收集 IP 地址、Cookie 和邮件互动记录等技术及使用信息。订阅前请阅读平台隐私政策及页面提示。浏览本站时不会加载 Substack 的脚本或表单，由您自行选择是否前往外部订阅页。",
          "مقر Substack في الولايات المتحدة وتستخدم مقدمي خدمات في الولايات المتحدة ودول أخرى، لذا قد تُعالج بيانات الاشتراك خارج الصين. وقد تجمع خدمتها معلومات تقنية ومعلومات استخدام، بما فيها عناوين IP وملفات تعريف الارتباط وبيانات التفاعل مع البريد، بموجب سياسة الخصوصية الخاصة بها. اقرأ تلك السياسة وإشعارات التسجيل قبل الاشتراك. ولا يُحمَّل أي برنامج نصي أو نموذج من Substack أثناء تصفحك هذا الموقع؛ فأنت تختار ما إذا كنت ستزور صفحة التسجيل الخارجية.",
        )}</p>
        <p><a href="https://substack.com/privacy" rel="noreferrer">{t("Substack privacy policy", "Substack 隐私政策", "سياسة خصوصية Substack")}</a></p>

        <h2>{t("Unsubscribe or request deletion", "退订与删除资料", "إلغاء الاشتراك أو طلب الحذف")}</h2>
        <p>{t(
          "Every newsletter includes an unsubscribe link. You can also contact us through WeChat or WhatsApp from the homepage to request access, correction or deletion of your subscription data. We keep subscription information while you are subscribed; after an unsubscribe or deletion request, only records needed to respect your opt-out or meet applicable obligations may be retained. Unsubscribing does not restrict access to the website.",
          "每封周报都附有退订链接。您也可以通过首页的微信或 WhatsApp 联系我们，申请查看、更正或删除订阅资料。订阅期间保留发送周报所需的信息；退订或申请删除后，可能仅保留为遵守退订意愿或适用义务所必需的记录。退订不影响继续浏览本站。",
          "تتضمن كل نشرة رابط إلغاء الاشتراك. ويمكنك أيضًا التواصل معنا عبر WeChat أو WhatsApp من الصفحة الرئيسية لطلب الوصول إلى بيانات اشتراكك أو تصحيحها أو حذفها. ونحتفظ بمعلومات الاشتراك أثناء اشتراكك؛ وبعد طلب إلغاء الاشتراك أو الحذف، قد تُحتفظ فقط بالسجلات اللازمة لاحترام إلغاء اشتراكك أو الوفاء بالالتزامات المعمول بها. ولا يقيّد إلغاء الاشتراك الوصول إلى الموقع.",
        )}</p>

        <h2>{t("Browsing and freight inquiries", "浏览与海运询价", "التصفح واستفسارات الشحن")}</h2>
        <p>{t(
          "This site uses no analytics or advertising cookies. The hosting provider may process technical request logs to serve and secure the site. If you contact us, the conversation is handled in WeChat or WhatsApp under those services' terms. Public market prices do not identify their individual sources.",
          "本站不使用统计或广告 Cookie。托管服务商可能为提供和保护网站而处理技术访问日志。通过微信或 WhatsApp 联系我们时，消息由相应平台按其条款处理。公开市场运价不展示单条报价的来源身份。",
          "لا يستخدم هذا الموقع ملفات تعريف ارتباط للتحليلات أو الإعلانات. وقد يعالج مقدم الاستضافة سجلات الطلبات التقنية لتقديم الموقع وحمايته. وإذا تواصلت معنا، تُعالج المحادثة في WeChat أو WhatsApp بموجب شروط تلك الخدمات. ولا تُعرّف أسعار السوق العامة بمصادرها الفردية.",
        )}</p>
        <p><a className="text-button" href={`${home}#estimate`}>{t("Contact us about your data", "就个人资料问题联系我们", "تواصل معنا بشأن بياناتك")}</a></p>
      </article>
    </SubpageShell>
  );
}
