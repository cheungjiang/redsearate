"use client";

import type { ReactNode, RefObject } from "react";
import { Copy, MessageCircle, X } from "lucide-react";

export function InquiryDialog({
  lang,
  intent,
  inquiryText,
  cargo,
  onCargo,
  copied,
  onCopy,
  whatsappLabel,
  whatsappNumber,
  children,
  dialogRef,
}: {
  lang: "en" | "zh" | "ar";
  intent: "quote" | "booking";
  inquiryText: string;
  cargo: string;
  onCargo: (value: string) => void;
  copied: string;
  onCopy: () => void;
  whatsappLabel: string;
  whatsappNumber: string;
  children?: ReactNode;
  dialogRef: RefObject<HTMLDialogElement | null>;
}) {
  const zh = lang === "zh";
  const t = (en: string, cn: string, ar?: string) => (lang === "zh" ? cn : lang === "ar" ? (ar ?? en) : en);
  return (
    <dialog
      ref={dialogRef}
      className="inquiry-dialog"
      aria-labelledby="inquiry-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close();
      }}
    >
      <button
        className="dialog-close"
        aria-label={t("Close dialog", "关闭窗口", "إغلاق مربع الحوار")}
        onClick={() => dialogRef.current?.close()}
      >
        <X size={21} />
      </button>
      <div className="eyebrow">
        {t("LET’S TALK FREIGHT", "聊聊您的出运计划", "لنتحدث عن الشحن")}
      </div>
      <h2 id="inquiry-title">
        {intent === "quote"
          ? t("Send us your inquiry.", "把询价发给我们。", "أرسل إلينا استفسارك.")
          : t("Send us your booking request.", "把订舱需求发给我们。", "أرسل إلينا طلب الحجز الخاص بك.")}
      </h2>
      <p className="dialog-intro">
        {t(
          "Share your shipment details on WeChat or WhatsApp for a tailored quote.",
          "通过微信或 WhatsApp 发送出运信息，与团队确认专属报价。",
        "شارك تفاصيل شحنتك عبر WeChat أو WhatsApp للحصول على عرض أسعار مخصص.",
        )}
      </p>
      {children}
      <label>
        {t("Cargo (optional)", "品名（选填）", "اسم البضاعة (اختياري)")}
        <input
          value={cargo}
          maxLength={120}
          onChange={(e) => onCargo(e.target.value)}
          placeholder={t("e.g. furniture, 18 t", "例如：办公家具，18 吨", "على سبيل المثال: أثاث، 18 طنًا")}
        />
      </label>
      <pre className="inquiry-text">{inquiryText}</pre>
      <p className="dialog-intro">
        {t(
          "WeChat and WhatsApp use this same number.",
          "微信和 WhatsApp 是同一个号码。",
        "يستخدم كل من WeChat وWhatsApp هذا الرقم نفسه.",
        )}
      </p>
      <div className="contact-actions">
        <div className="contact-option">
          <span>
            {t("WeChat", "微信", "WeChat")} <b>{whatsappLabel}</b>
          </span>
          <button className="button dark" onClick={onCopy}>
            <Copy size={16} />
            {t("Copy for WeChat", "复制发微信", "انسخ للإرسال عبر WeChat")}
          </button>
        </div>
        {whatsappNumber && (
          <div className="contact-option">
            <span>
              WhatsApp <b>{whatsappLabel}</b>
            </span>
            <a
              className="button whatsapp"
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(inquiryText)}`}
              target="_blank"
              rel="noopener"
            >
              <MessageCircle size={16} />
              {t("Open WhatsApp", "打开 WhatsApp", "افتح WhatsApp")}
            </a>
          </div>
        )}
      </div>
      <p className="copy-status" role="status">
        {copied}
      </p>
      <p className="fine-print">
        {t(
          "Nothing is sent or stored by this website. Space is reserved only after we confirm with you.",
          "本网站不发送也不保存任何信息。我们与您确认后，舱位才算预留。",
        "لا يرسل هذا الموقع أي شيء ولا يخزن أي شيء. ولا تُحجز المساحة إلا بعد أن نؤكد لك.",
        )}
      </p>
    </dialog>
  );
}
