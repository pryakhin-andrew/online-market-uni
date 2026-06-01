"use client";

import { useEffect, useState } from "react";
import { BRAND, Btn, Icon, Icons } from "@/app/lib/designSystem";
import { useToast } from "@/app/lib/FeedbackContext";

export default function CallbackModal({ open, onClose }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setName("");
      setPhone("");
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Укажите имя");
      return;
    }
    if (!phone.trim()) {
      toast.error("Укажите номер телефона");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    setSubmitting(false);
    onClose?.();
    toast.success(`${name}, мы свяжемся с вами в течение часа`);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(11,14,26,.55)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 9998,
        fontFamily: "Manrope, system-ui, sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          background: "#fff",
          borderRadius: 20,
          width: "min(460px, 92vw)",
          boxShadow: "0 24px 60px rgba(17,22,43,.22)",
          border: `1px solid ${BRAND.line}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background:
              "linear-gradient(135deg, #1B3B7E 0%, #0A1E4D 60%, #211042 100%)",
            color: "#fff",
            padding: "24px 28px",
            position: "relative",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              width: 32,
              height: 32,
              borderRadius: 8,
              border: "none",
              background: "rgba(255,255,255,.12)",
              color: "#fff",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon d={Icons.close} size={16} stroke="#fff" />
          </button>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: BRAND.pink,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              marginBottom: 14,
              boxShadow: "0 10px 24px rgba(238,44,92,.4)",
            }}
          >
            <Icon d={Icons.phone} size={22} stroke="#fff" />
          </div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              margin: "0 0 6px",
              letterSpacing: "-.01em",
            }}
          >
            Заказать звонок
          </h2>
          <p
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,.7)",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            Оставьте номер — наш менеджер свяжется с вами в течение часа,
            ежедневно с 10:00 до 22:00.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14 }}
        >
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 12, color: BRAND.mute, fontWeight: 600 }}>
              Ваше имя
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Айдар"
              autoComplete="given-name"
              required
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                border: `1.5px solid ${BRAND.line}`,
                fontSize: 14,
                fontWeight: 600,
                color: BRAND.ink,
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 12, color: BRAND.mute, fontWeight: 600 }}>
              Номер телефона
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+7 707 245 12 90"
              autoComplete="tel"
              required
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                border: `1.5px solid ${BRAND.line}`,
                fontSize: 14,
                fontWeight: 600,
                color: BRAND.ink,
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          </label>

          <Btn
            kind="primary"
            size="lg"
            full
            type="submit"
            iconRight={Icons.arrow}
            disabled={submitting}
          >
            {submitting ? "Отправляем…" : "Перезвоните мне"}
          </Btn>

          <p
            style={{
              fontSize: 11,
              color: BRAND.mute,
              margin: 0,
              textAlign: "center",
              lineHeight: 1.5,
            }}
          >
            Нажимая кнопку, вы соглашаетесь с{" "}
            <span style={{ color: BRAND.pink, fontWeight: 700 }}>
              политикой обработки данных
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
