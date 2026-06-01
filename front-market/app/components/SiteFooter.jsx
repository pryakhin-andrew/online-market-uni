"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/app/lib/designSystem";

const COLS = [
  ["Каталог", ["Телефоны", "Дроны", "Планшеты", "Умные часы", "Аксессуары"]],
  ["Помощь", ["Доставка", "Оплата", "Гарантия", "Возврат", "FAQ"]],
  ["Компания", ["О нас", "Магазины", "Карьера", "Контакты"]],
];

export default function SiteFooter() {
  return (
    <footer
      style={{
        background: BRAND.navyDeep,
        color: "#D8DAE8",
        padding: "64px 56px 32px",
        fontFamily: "Manrope, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1.2fr",
          gap: 48,
          marginBottom: 48,
        }}
      >
        <div>
          <Link href="/" style={{ display: "inline-flex" }}>
            <Image
              src="/icons/logo_footer.svg"
              alt="Гаджетариум"
              width={180}
              height={32}
            />
          </Link>
          <p
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,.55)",
              marginTop: 16,
              lineHeight: 1.6,
              maxWidth: 280,
            }}
          >
            Подбираем лучшие гаджеты от ведущих брендов, чтобы порадовать наших
            покупателей качеством и инновациями.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {["IG", "TT", "TG", "WA"].map((s) => (
              <div
                key={s}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "rgba(255,255,255,.06)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: ".06em",
                  color: "#fff",
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
        {COLS.map(([title, items]) => (
          <div key={title}>
            <div
              style={{
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                marginBottom: 16,
              }}
            >
              {title}
            </div>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {items.map((it) => (
                <li
                  key={it}
                  style={{ fontSize: 13, color: "rgba(255,255,255,.6)" }}
                >
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <div
            style={{
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              marginBottom: 16,
            }}
          >
            Подписка
          </div>
          <p
            style={{
              fontSize: 12,
              color: "rgba(255,255,255,.5)",
              marginBottom: 14,
              lineHeight: 1.5,
            }}
          >
            Скидки, новые поступления и эксклюзивы — раз в неделю.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            style={{ display: "flex", gap: 8 }}
          >
            <input
              placeholder="email@почта.kz"
              style={{
                flex: 1,
                padding: "11px 14px",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,.1)",
                background: "rgba(255,255,255,.04)",
                color: "#fff",
                fontFamily: "inherit",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "11px 16px",
                borderRadius: 10,
                border: "none",
                background: BRAND.pink,
                color: "#fff",
                fontFamily: "inherit",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              OK
            </button>
          </form>
        </div>
      </div>
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,.08)",
          paddingTop: 24,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "rgba(255,255,255,.4)",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>© 2026 Гаджетариум. Все права защищены.</div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <Link
            href="/policy"
            style={{ color: "rgba(255,255,255,.4)", textDecoration: "none" }}
          >
            Политика конфиденциальности
          </Link>
          <span>Договор-оферта</span>
          <span>RU · KZ</span>
        </div>
      </div>
    </footer>
  );
}
