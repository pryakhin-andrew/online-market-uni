"use client";

import React from "react";
import { getAvailableQuantity, isInStock } from "./stock";

export const BRAND = {
  pink: "#EE2C5C",
  pinkSoft: "#FFE6EE",
  pinkHover: "#D81F4D",
  navy: "#162244",
  navyDeep: "#0F1A36",
  bg: "#F4F5F9",
  card: "#FFFFFF",
  ink: "#11162B",
  ink2: "#3A4060",
  mute: "#7A8194",
  line: "#E7E9F2",
  lineSoft: "#F0F2F8",
  ok: "#1F9D55",
  blue: "#3563E9",
  violet: "#7A5CFF",
};

export const FONT_STACK = "Manrope, system-ui, -apple-system, sans-serif";

export const Icon = ({
  d,
  size = 20,
  stroke = "currentColor",
  fill = "none",
  sw = 1.6,
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    {typeof d === "string" ? <path d={d} /> : d}
  </svg>
);

export const Icons = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  heart: <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" />,
  cart: (
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
      <path d="M3 4h2l2.4 11.3a2 2 0 0 0 2 1.7h7.6a2 2 0 0 0 2-1.5L21 8H6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  phone: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M11 18h2" />
    </>
  ),
  drone: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <rect x="9" y="9" width="6" height="6" rx="1.2" />
      <path d="M8 8l1.5 1.5M16 8l-1.5 1.5M8 16l1.5-1.5M16 16l-1.5-1.5" />
    </>
  ),
  watch: (
    <>
      <rect x="7" y="6" width="10" height="12" rx="2.5" />
      <path d="M9 6V3h6v3M9 18v3h6v-3M17 11h1.5v2H17" />
    </>
  ),
  tablet: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  arrowL: <path d="M19 12H5m6 6-6-6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
      <path d="M10 11v7M14 11v7" />
    </>
  ),
  check: <path d="m5 12 5 5 9-11" />,
  truck: (
    <>
      <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  shield: <path d="M12 3 5 6v6c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" />,
  spark: (
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
  ),
  pin: (
    <>
      <path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13Z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 9v.01M18 15v.01" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M16 12.5h3M3 9h15a3 3 0 0 1 3 3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  shop: (
    <>
      <path d="M4 9V7l2-4h12l2 4v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0Z" />
      <path d="M5 11v9h14v-9" />
    </>
  ),
  star: <path d="m12 3 2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9L12 3Z" />,
  filter: <path d="M4 5h16M7 12h10M10 19h4" />,
  chevR: <path d="m9 6 6 6-6 6" />,
  chevD: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" />
      <circle cx="12" cy="16.5" r=".6" fill="currentColor" stroke="none" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6" />
      <circle cx="12" cy="8" r=".7" fill="currentColor" stroke="none" />
    </>
  ),
};

export const Btn = ({
  children,
  kind = "primary",
  size = "md",
  icon,
  iconRight,
  full,
  onClick,
  type,
  disabled,
  style,
  as: As = "button",
  href,
  ...rest
}) => {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontFamily: "inherit",
    fontWeight: 700,
    borderRadius: 12,
    cursor: disabled ? "not-allowed" : "pointer",
    border: "none",
    transition: "all .15s ease",
    whiteSpace: "nowrap",
    textDecoration: "none",
    opacity: disabled ? 0.7 : 1,
    ...(full ? { width: "100%" } : {}),
  };
  const sizes = {
    sm: { padding: "8px 14px", fontSize: 13 },
    md: { padding: "12px 22px", fontSize: 14 },
    lg: { padding: "16px 28px", fontSize: 15 },
    xl: { padding: "18px 32px", fontSize: 16 },
  };
  const kinds = {
    primary: { background: BRAND.pink, color: "#fff" },
    dark: { background: BRAND.navy, color: "#fff" },
    light: { background: "#fff", color: BRAND.ink, border: `1px solid ${BRAND.line}` },
    ghost: { background: "transparent", color: BRAND.ink },
    soft: { background: BRAND.pinkSoft, color: BRAND.pink },
  };
  return (
    <As
      type={As === "button" ? type || "button" : undefined}
      onClick={onClick}
      disabled={As === "button" ? disabled : undefined}
      href={href}
      style={{ ...base, ...sizes[size], ...kinds[kind], ...style }}
      {...rest}
    >
      {icon && <Icon d={icon} size={size === "sm" ? 16 : 18} />}
      <span>{children}</span>
      {iconRight && <Icon d={iconRight} size={size === "sm" ? 16 : 18} />}
    </As>
  );
};

export const Tag = ({ children, color = BRAND.ink, bg = BRAND.lineSoft, style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "5px 10px",
      borderRadius: 999,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: ".04em",
      textTransform: "uppercase",
      color,
      background: bg,
      ...style,
    }}
  >
    {children}
  </span>
);

export const Badge = ({ children, brand }) => (
  <span
    style={{
      position: "absolute",
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      padding: "0 5px",
      borderRadius: 9,
      fontSize: 10,
      fontWeight: 800,
      background: brand ? BRAND.pink : BRAND.navy,
      color: "#fff",
      display: "grid",
      placeItems: "center",
      border: "2px solid #fff",
    }}
  >
    {children}
  </span>
);

export const Breadcrumb = ({ trail }) => (
  <div
    style={{
      display: "flex",
      gap: 8,
      alignItems: "center",
      fontSize: 13,
      color: BRAND.mute,
      marginBottom: 8,
    }}
  >
    {trail.map((t, i) => (
      <React.Fragment key={i}>
        <span
          style={{
            color: i === trail.length - 1 ? BRAND.ink : BRAND.mute,
            fontWeight: i === trail.length - 1 ? 600 : 500,
          }}
        >
          {t}
        </span>
        {i < trail.length - 1 && <Icon d={Icons.chevR} size={14} stroke={BRAND.line} />}
      </React.Fragment>
    ))}
  </div>
);

export const SummaryRow = ({ label, value, big, accent, strike }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      fontSize: big ? 16 : 14,
      padding: big ? "14px 0 0" : "6px 0",
      color: BRAND.ink,
    }}
  >
    <span style={{ color: big ? BRAND.ink : BRAND.mute, fontWeight: big ? 700 : 500 }}>
      {label}
    </span>
    <span
      style={{
        fontSize: big ? 26 : 14,
        fontWeight: big ? 800 : 600,
        color: accent ? BRAND.pink : BRAND.ink,
        textDecoration: strike ? "line-through" : "none",
      }}
    >
      {value}
    </span>
  </div>
);

export const StepBadge = ({ n, done, active }) => (
  <div
    style={{
      width: 32,
      height: 32,
      borderRadius: 16,
      background: done ? BRAND.ok : active ? BRAND.pink : BRAND.bg,
      color: done || active ? "#fff" : BRAND.mute,
      display: "grid",
      placeItems: "center",
      fontWeight: 800,
      fontSize: 13,
      flexShrink: 0,
    }}
  >
    {done ? <Icon d={Icons.check} size={16} stroke="#fff" /> : n}
  </div>
);

export const ProgressSteps = ({ current = 1 }) => {
  const steps = [
    [1, "Корзина"],
    [2, "Оформление"],
    [3, "Оплата"],
    [4, "Готово"],
  ];
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        background: "#fff",
        padding: 12,
        borderRadius: 14,
        border: `1px solid ${BRAND.line}`,
        marginBottom: 24,
        alignItems: "center",
      }}
    >
      {steps.map(([n, l], i) => {
        const done = n < current;
        const active = n === current;
        return (
          <React.Fragment key={n}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <StepBadge n={n} done={done} active={active} />
              <span
                style={{
                  fontWeight: active ? 700 : 600,
                  color: active ? BRAND.ink : done ? BRAND.ink2 : BRAND.mute,
                  fontSize: 14,
                }}
              >
                {l}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  background: done ? BRAND.ok : BRAND.lineSoft,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const SectionCard = ({
  n,
  title,
  status,
  done,
  active = true,
  children,
  edit,
  onEdit,
}) => (
  <section
    style={{
      background: "#fff",
      borderRadius: 18,
      border: `1px solid ${BRAND.line}`,
      overflow: "hidden",
    }}
  >
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "20px 24px",
        borderBottom: active ? `1px solid ${BRAND.line}` : "none",
      }}
    >
      <StepBadge n={n} done={done} active={active && !done} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: BRAND.ink }}>{title}</div>
        {status && (
          <div style={{ fontSize: 13, color: BRAND.mute, marginTop: 2 }}>{status}</div>
        )}
      </div>
      {edit && (
        <button
          type="button"
          onClick={onEdit}
          style={{
            background: "transparent",
            border: "none",
            color: BRAND.pink,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Изменить
        </button>
      )}
    </header>
    {active && <div style={{ padding: 24 }}>{children}</div>}
  </section>
);

export const Field = ({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  required,
  wide,
  autoComplete,
}) => (
  <label
    style={{
      display: "flex",
      flexDirection: "column",
      gap: 6,
      gridColumn: wide ? "1 / -1" : "auto",
    }}
  >
    <span style={{ fontSize: 12, color: BRAND.mute, fontWeight: 600 }}>{label}</span>
    <input
      type={type}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      autoComplete={autoComplete}
      style={{
        padding: "14px 16px",
        borderRadius: 12,
        fontSize: 14,
        fontWeight: 600,
        background: "#fff",
        border: `1.5px solid ${BRAND.line}`,
        color: BRAND.ink,
        outline: "none",
        fontFamily: "inherit",
      }}
      onFocus={(e) => {
        e.target.style.borderColor = BRAND.pink;
        e.target.style.boxShadow = `0 0 0 4px ${BRAND.pinkSoft}`;
      }}
      onBlur={(e) => {
        e.target.style.borderColor = BRAND.line;
        e.target.style.boxShadow = "none";
      }}
    />
    {hint && <span style={{ fontSize: 11, color: BRAND.mute }}>{hint}</span>}
  </label>
);

export const RadioCard = ({ checked, onChange, title, sub, icon, tag, kicker }) => (
  <label
    onClick={onChange}
    style={{
      display: "flex",
      gap: 14,
      padding: 18,
      borderRadius: 14,
      cursor: "pointer",
      border: `1.5px solid ${checked ? BRAND.pink : BRAND.line}`,
      background: checked ? BRAND.pinkSoft : "#fff",
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        marginTop: 2,
        border: `2px solid ${checked ? BRAND.pink : BRAND.line}`,
        background: "#fff",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      {checked && (
        <span style={{ width: 10, height: 10, borderRadius: 5, background: BRAND.pink }} />
      )}
    </div>
    {icon && (
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          flexShrink: 0,
          background: checked ? "#fff" : BRAND.bg,
          color: checked ? BRAND.pink : BRAND.ink2,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon d={icon} size={20} stroke={checked ? BRAND.pink : BRAND.ink2} />
      </div>
    )}
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 15, fontWeight: 800, color: BRAND.ink }}>{title}</span>
        {tag && (
          <Tag color={BRAND.ok} bg="#DEF6E2">
            {tag}
          </Tag>
        )}
      </div>
      {sub && <div style={{ fontSize: 13, color: BRAND.mute, marginTop: 4 }}>{sub}</div>}
      {kicker && (
        <div style={{ fontSize: 13, color: BRAND.ink, marginTop: 6, fontWeight: 700 }}>
          {kicker}
        </div>
      )}
    </div>
  </label>
);

export const SectionHeader = ({ title, kicker, link, count, onLink }) => (
  <div
    style={{
      display: "flex",
      alignItems: "end",
      justifyContent: "space-between",
      marginBottom: 22,
      gap: 12,
      flexWrap: "wrap",
    }}
  >
    <div>
      {kicker && (
        <Tag color={BRAND.pink} bg={BRAND.pinkSoft}>
          {kicker}
        </Tag>
      )}
      <h2
        style={{
          fontSize: 36,
          fontWeight: 800,
          color: BRAND.ink,
          margin: "8px 0 0",
          letterSpacing: "-.01em",
        }}
      >
        {title}
      </h2>
    </div>
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      {count && <div style={{ fontSize: 13, color: BRAND.mute }}>{count}</div>}
      {link && (
        <Btn kind="light" iconRight={Icons.arrow} onClick={onLink}>
          {link}
        </Btn>
      )}
    </div>
  </div>
);

const formatPrice = (n) => Number(n || 0).toLocaleString("ru-RU");

export const ProductCard = ({ product, onClick, onAdd, onFavorite }) => {
  if (!product) return null;
  const price = Number(product.price || 0);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  const rating = product.rating ?? product.averageRating ?? 4.8;
  const brand = product.brand || product.tags?.[0]?.name || "Гаджетариум";
  const availableQuantity = getAvailableQuantity(product);
  const inStock = isInStock(product);
  const specs = [
    ["Корпус", product.corpus],
    ["Размер", product.size],
    ["Батарея", product.battery],
    ["Цвет", product.tips],
  ].filter(([, v]) => Boolean(v));
  return (
    <article
      style={{
        background: "#fff",
        borderRadius: 18,
        padding: 18,
        border: `1px solid ${BRAND.line}`,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        position: "relative",
        transition: "all .2s",
      }}
    >
      {product.tags?.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            display: "flex",
            gap: 6,
            zIndex: 2,
          }}
        >
          <Tag color={product.tags[0]?.color || BRAND.pink} bg={BRAND.pinkSoft}>
            {product.tags[0]?.name || "Хит"}
          </Tag>
        </div>
      )}
      <button
        type="button"
        onClick={onFavorite}
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          width: 34,
          height: 34,
          borderRadius: 10,
          background: BRAND.bg,
          border: "none",
          display: "grid",
          placeItems: "center",
          color: BRAND.mute,
          cursor: "pointer",
          zIndex: 2,
        }}
        aria-label="В избранное"
      >
        <Icon d={Icons.heart} size={16} />
      </button>

      <div
        onClick={onClick}
        style={{
          height: 200,
          background: BRAND.lineSoft,
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
          padding: 16,
          cursor: onClick ? "pointer" : "default",
          overflow: "hidden",
        }}
      >
        {product.img ? (
          <img
            src={product.img}
            alt={product.name}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <Icon d={Icons.phone} size={64} stroke={BRAND.mute} />
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 11,
          color: BRAND.mute,
          fontWeight: 600,
          letterSpacing: ".06em",
          textTransform: "uppercase",
        }}
      >
        <span>{brand}</span>
        <span style={{ width: 3, height: 3, borderRadius: 2, background: BRAND.line }} />
        <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Icon d={Icons.star} size={11} fill={BRAND.pink} stroke={BRAND.pink} />
          {Number(rating).toFixed(1)}
        </span>
      </div>

      <h3
        onClick={onClick}
        style={{
          fontSize: 16,
          fontWeight: 800,
          color: BRAND.ink,
          margin: 0,
          lineHeight: 1.2,
          cursor: onClick ? "pointer" : "default",
        }}
      >
        {product.name}
      </h3>

      {specs.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "6px 14px",
            fontSize: 12,
            padding: "10px 0",
            borderTop: `1px dashed ${BRAND.line}`,
            borderBottom: `1px dashed ${BRAND.line}`,
          }}
        >
          {specs.slice(0, 4).map(([k, v], i) => (
            <div
              key={i}
              style={{ display: "flex", justifyContent: "space-between", gap: 8 }}
            >
              <span style={{ color: BRAND.mute }}>{k}</span>
              <span
                style={{
                  color: BRAND.ink,
                  fontWeight: 600,
                  textAlign: "right",
                  maxWidth: "60%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {v}
              </span>
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
          fontWeight: 700,
          color: inStock ? BRAND.ok : BRAND.pink,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: inStock ? BRAND.ok : BRAND.pink,
          }}
        />
        {inStock
          ? availableQuantity === null
            ? "В наличии"
            : `В наличии ${availableQuantity} шт.`
          : "Нет в наличии"}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "end",
          justifyContent: "space-between",
          marginTop: "auto",
        }}
      >
        <div>
          {oldPrice && (
            <div
              style={{
                fontSize: 12,
                color: BRAND.mute,
                textDecoration: "line-through",
              }}
            >
              {formatPrice(oldPrice)} ₸
            </div>
          )}
          <div style={{ fontSize: 22, fontWeight: 800, color: BRAND.ink }}>
            {formatPrice(price)}{" "}
            <span style={{ fontSize: 14, color: BRAND.mute }}>₸</span>
          </div>
        </div>
        <button
          type="button"
          onClick={inStock ? onAdd : undefined}
          disabled={!inStock}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            border: "none",
            cursor: inStock ? "pointer" : "not-allowed",
            background: inStock ? BRAND.ink : BRAND.mute,
            color: "#fff",
            display: "grid",
            placeItems: "center",
          }}
          aria-label={inStock ? "В корзину" : "Нет в наличии"}
        >
          <Icon d={Icons.cart} size={18} />
        </button>
      </div>
    </article>
  );
};

export { formatPrice };
