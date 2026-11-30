"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { jebelAliInquiryText } from "../lib/inquiry";
import { pickWhatsapp } from "../lib/whatsapp";
import { InquiryDialog } from "./inquiry-dialog";

export function JebelAliCta({
  lang,
  transitDays,
  direct,
  carrier,
  whatsapp,
}: {
  lang: "en" | "zh" | "ar";
  transitDays: number;
  direct: boolean;
  carrier: string;
  whatsapp: string[];
}) {
  const zh = lang === "zh";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  const [cargo, setCargo] = useState("");
  const [copied, setCopied] = useState("");
  const [assigned, setAssigned] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const inquiryText = jebelAliInquiryText(lang, cargo, { transitDays, direct, carrier });
  const whatsappNumber = assigned.replace(/\D/g, "");
  async function copyInquiry() {
    try {
      await navigator.clipboard.writeText(inquiryText);
      setCopied(t("Copied. Paste it into WeChat.", "已复制，粘贴到微信发给我们。", "تم النسخ. الصقه في WeChat."));
    } catch {
      setCopied(t("Copy failed. Select the text above.", "复制失败，请手动选择上方文字。", "فشلت عملية النسخ. حدد النص أعلاه."));
    }
  }
  return (
    <>
      <section className="cta-section wrap">
        <div>
          <div className="eyebrow">{t("ASK ABOUT THIS SAILING", "问这一水船期", "استفسر عن هذه الرحلة البحرية")}</div>
          <h2>{t("Ask about this sailing.", "问这一水船期。", "استفسر عن هذه الرحلة البحرية.")}</h2>
          <p>
            {t(
              "WeChat and WhatsApp use the same number. Send the origin port and the cargo-ready date. Space is confirmed only after we reply.",
              "微信和 WhatsApp 是同一个号码。把起运港和货好时间发过来。舱位以确认后为准。",
            "يستخدم كل من WeChat وWhatsApp الرقم نفسه. يرجى إرسال ميناء الشحن وتاريخ جاهزية الشحنة. ولا يتم تأكيد المساحة إلا بعد ردنا.",
            )}
          </p>
        </div>
        <div>
          <button
            className="button coral"
            onClick={() => {
              flushSync(() => {
                setAssigned(pickWhatsapp(whatsapp));
                setCopied("");
              });
              dialog.current?.showModal();
            }}
          >
            {t("Get a quote for this sailing", "获取这一水的报价", "احصل على عرض أسعار لهذه الرحلة البحرية")}
            <ArrowUpRight size={18} />
          </button>
          <span>{t("Nothing is held before we confirm.", "确认前不锁舱。", "لا تُحجز أي مساحة قبل أن نؤكد.")}</span>
        </div>
      </section>
      <InquiryDialog
        lang={lang}
        intent="quote"
        inquiryText={inquiryText}
        cargo={cargo}
        onCargo={setCargo}
        copied={copied}
        onCopy={() => void copyInquiry()}
        whatsappLabel={assigned}
        whatsappNumber={whatsappNumber}
        dialogRef={dialog}
      />
    </>
  );
}
