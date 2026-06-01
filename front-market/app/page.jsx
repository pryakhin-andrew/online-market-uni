"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  ProductCard,
  SectionHeader,
  formatPrice,
} from "./lib/designSystem";
import { useProducts } from "./lib/ProductsContext";
import { useCart } from "./lib/CartContext";
import CallbackModal from "./components/CallbackModal";

const CATEGORIES = [
  { label: "Телефоны", icon: Icons.phone, bg: "#FFE8DC", color: "#E26A2C", href: "/phones", match: "phone" },
  { label: "Дроны", icon: Icons.drone, bg: "#E5EDFE", color: BRAND.blue, href: "/drones", match: "drone" },
  { label: "Планшеты", icon: Icons.tablet, bg: "#EFE6FF", color: BRAND.violet, href: "/ipades", match: "tablet|ipad" },
  { label: "Умные часы", icon: Icons.watch, bg: "#DEF6E2", color: BRAND.ok, href: "/watches", match: "watch" },
  { label: "Аксессуары", icon: Icons.spark, bg: "#FFE6EE", color: BRAND.pink, href: "/", match: "accessor" },
  { label: "Игры", icon: Icons.shop, bg: "#FFF6D6", color: "#B27A00", href: "/", match: "game" },
];

const TRUST = [
  { i: Icons.truck, t: "Бесплатная доставка", s: "По Казахстану от 50 000 ₸" },
  { i: Icons.shield, t: "Гарантия 2 года", s: "Официальная гарантия" },
  { i: Icons.spark, t: "Только оригинал", s: "Сертифицированный товар" },
  { i: Icons.clock, t: "Поддержка 24/7", s: "Чат, телефон, WhatsApp" },
];

function countByTag(products, match) {
  const re = new RegExp(match, "i");
  return products.filter(
    (p) =>
      re.test(p.name || "") ||
      (p.tags || []).some((t) => re.test(t.name || "") || re.test(t.slug || ""))
  ).length;
}

function HeroProductSlider({ products }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = products.length;
  const timerRef = useRef(null);

  useEffect(() => {
    if (paused || total <= 1) return undefined;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, 4500);
    return () => clearInterval(timerRef.current);
  }, [paused, total]);

  useEffect(() => {
    if (index >= total && total > 0) setIndex(0);
  }, [total, index]);

  if (total === 0) return null;

  const current = products[index];
  const specs = [current.corpus, current.size, current.battery, current.tips]
    .filter(Boolean)
    .slice(0, 4)
    .join(" · ");

  const go = (delta) => setIndex((i) => (i + delta + total) % total);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        position: "relative",
        height: "100%",
        minHeight: 380,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "20px -40px 20px 20px",
          background:
            "radial-gradient(circle at 50% 50%, rgba(123,184,255,.35), transparent 65%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 12px",
          background: "rgba(255,255,255,.12)",
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 700,
          color: "#fff",
          letterSpacing: ".06em",
          textTransform: "uppercase",
        }}
      >
        <Icon d={Icons.spark} size={12} stroke="#fff" /> Свежие поступления
      </div>

      <div
        onClick={() => router.push(`/product/${current.id}`)}
        style={{
          position: "relative",
          flex: 1,
          display: "grid",
          placeItems: "center",
          padding: "56px 32px 96px",
          cursor: "pointer",
          minHeight: 260,
        }}
      >
        {current.img ? (
          <img
            key={current.id}
            src={current.img}
            alt={current.name}
            style={{
              maxWidth: "82%",
              maxHeight: 240,
              objectFit: "contain",
              filter: "drop-shadow(0 24px 48px rgba(0,0,0,.4))",
              transition: "opacity .3s ease",
              animation: "heroFadeIn .45s ease",
            }}
          />
        ) : (
          <Icon d={Icons.phone} size={96} stroke="rgba(255,255,255,.4)" />
        )}
      </div>

      <div
        style={{
          position: "relative",
          background: "rgba(255,255,255,.08)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,.16)",
          borderRadius: 16,
          padding: 16,
          marginRight: 24,
          marginBottom: 8,
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,.55)",
            letterSpacing: ".06em",
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          В фокусе
        </div>
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            marginTop: 4,
            color: "#fff",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {current.name}
        </div>
        {specs && (
          <div
            style={{
              fontSize: 12,
              color: "rgba(255,255,255,.65)",
              marginTop: 4,
              lineHeight: 1.45,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {specs}
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            marginTop: 12,
            gap: 12,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>
            {formatPrice(current.price)} ₸
          </div>
          <Btn
            size="sm"
            kind="primary"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/product/${current.id}`);
            }}
          >
            К товару →
          </Btn>
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Назад"
            onClick={() => go(-1)}
            style={{
              position: "absolute",
              left: -22,
              top: "42%",
              transform: "translateY(-50%)",
              width: 44,
              height: 44,
              borderRadius: 22,
              background: "rgba(255,255,255,.08)",
              border: "1px solid rgba(255,255,255,.18)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <Icon d={Icons.arrowL} size={18} />
          </button>
          <button
            type="button"
            aria-label="Вперёд"
            onClick={() => go(1)}
            style={{
              position: "absolute",
              right: -22,
              top: "42%",
              transform: "translateY(-50%)",
              width: 44,
              height: 44,
              borderRadius: 22,
              background: BRAND.pink,
              border: "none",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: "0 10px 24px rgba(238,44,92,.4)",
            }}
          >
            <Icon d={Icons.arrow} size={18} />
          </button>

          <div
            style={{
              position: "absolute",
              bottom: -28,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 6,
            }}
          >
            {products.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Слайд ${i + 1}`}
                onClick={() => setIndex(i)}
                style={{
                  width: i === index ? 28 : 8,
                  height: 8,
                  borderRadius: 4,
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  background:
                    i === index ? BRAND.pink : "rgba(255,255,255,.3)",
                  transition: "width .25s ease",
                }}
              />
            ))}
          </div>
        </>
      )}

      <style jsx>{`
        @keyframes heroFadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

function HeroSlide({ freshProducts = [], onCallback }) {
  const router = useRouter();
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 24,
        background:
          "linear-gradient(135deg, #1B3B7E 0%, #0A1E4D 60%, #211042 100%)",
        color: "#fff",
        padding: "56px 64px",
        display: "grid",
        gridTemplateColumns: "1.05fr .95fr",
        gap: 32,
        minHeight: 420,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.25,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse at 70% 30%, #000 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 70% 30%, #000 30%, transparent 75%)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <Tag color="#fff" bg="rgba(255,255,255,.12)">
          ★ Featured · Drones
        </Tag>
        <h1
          style={{
            fontSize: 56,
            lineHeight: 1.02,
            fontWeight: 800,
            margin: 0,
            letterSpacing: "-.02em",
          }}
        >
          Яркие гаджеты
          <br />
          на любой вкус
          <br />
          <span
            style={{
              background: `linear-gradient(90deg, ${BRAND.pink}, #FF9F6B)`,
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            и день.
          </span>
        </h1>
        <p
          style={{
            fontSize: 15,
            color: "rgba(255,255,255,.7)",
            maxWidth: 440,
            lineHeight: 1.55,
            margin: 0,
          }}
        >
          Подбираем лучшие гаджеты от ведущих брендов, чтобы порадовать наших
          покупателей качеством и инновациями digital-эпохи.
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
          <Btn
            size="lg"
            iconRight={Icons.arrow}
            onClick={() => router.push("/catalog")}
          >
            Смотреть каталог
          </Btn>
          <Btn
            size="lg"
            kind="light"
            onClick={onCallback}
            style={{
              background: "rgba(255,255,255,.08)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,.18)",
            }}
          >
            Заказать звонок
          </Btn>
        </div>
        <div
          style={{
            display: "flex",
            gap: 32,
            marginTop: 12,
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,.1)",
            flexWrap: "wrap",
          }}
        >
          {[
            ["58", "городов"],
            ["100+", "товаров"],
            ["4688", "покупателей"],
            ["12 ч", "доставка"],
          ].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{n}</div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.5)",
                  textTransform: "uppercase",
                  letterSpacing: ".08em",
                }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </div>

      <HeroProductSlider products={freshProducts} />
    </section>
  );
}

function CategoryStrip({ products }) {
  const router = useRouter();
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(6, 1fr)",
        gap: 12,
      }}
    >
      {CATEGORIES.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={() => router.push(c.href)}
          style={{
            background: "#fff",
            padding: "18px",
            borderRadius: 16,
            border: `1px solid ${BRAND.line}`,
            display: "flex",
            alignItems: "center",
            gap: 12,
            cursor: "pointer",
            textAlign: "left",
            fontFamily: "inherit",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: c.bg,
              color: c.color,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon d={c.icon} size={22} stroke={c.color} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: BRAND.ink }}>
              {c.label}
            </div>
            <div style={{ fontSize: 12, color: BRAND.mute }}>
              {countByTag(products, c.match)} товаров
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

function PromoBanner({ kicker, title, sub, gradient, onClick }) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 20,
        padding: 32,
        background: gradient,
        color: "#fff",
        minHeight: 220,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <Tag color="#fff" bg="rgba(255,255,255,.18)">
          {kicker}
        </Tag>
        <h3
          style={{
            fontSize: 26,
            fontWeight: 800,
            margin: "12px 0 6px",
            maxWidth: 280,
            lineHeight: 1.15,
          }}
        >
          {title}
        </h3>
        <p
          style={{
            fontSize: 13,
            color: "rgba(255,255,255,.75)",
            maxWidth: 320,
            margin: 0,
          }}
        >
          {sub}
        </p>
      </div>
      <Btn
        kind="light"
        size="md"
        iconRight={Icons.arrow}
        onClick={onClick}
        style={{ alignSelf: "flex-start" }}
      >
        Подробнее
      </Btn>
    </div>
  );
}

const CATEGORY_FILTERS = [
  { label: "Все", value: "all" },
  { label: "Телефоны", value: "phones", keywords: ["phone", "iphone", "телефон"] },
  { label: "Дроны", value: "drones", keywords: ["drone", "mavic", "dji", "дрон"] },
  { label: "Планшеты", value: "ipads", keywords: ["ipad", "tablet", "планшет"] },
  { label: "Часы", value: "watches", keywords: ["watch", "часы"] },
];

function Toolbar({ filter, onFilter, sort, onSort }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        padding: "12px 16px",
        borderRadius: 16,
        border: `1px solid ${BRAND.line}`,
        marginBottom: 20,
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {CATEGORY_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => onFilter(f.value)}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              background: f.value === filter ? BRAND.ink : "transparent",
              color: f.value === filter ? "#fff" : BRAND.ink2,
              fontWeight: 700,
              fontSize: 13,
              fontFamily: "inherit",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: BRAND.mute }}>Сортировка:</span>
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value)}
          style={{
            padding: "8px 12px",
            background: BRAND.bg,
            border: "none",
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            color: BRAND.ink,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          <option value="popular">По популярности</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="rating">По рейтингу</option>
        </select>
      </div>
    </div>
  );
}

function TrustStrip() {
  return (
    <section
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 12,
        padding: "24px 0",
      }}
    >
      {TRUST.map((x, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: 14,
            alignItems: "center",
            padding: 18,
            background: "#fff",
            borderRadius: 16,
            border: `1px solid ${BRAND.line}`,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: BRAND.pinkSoft,
              color: BRAND.pink,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon d={x.i} size={22} stroke={BRAND.pink} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.ink }}>
              {x.t}
            </div>
            <div style={{ fontSize: 12, color: BRAND.mute }}>{x.s}</div>
          </div>
        </div>
      ))}
    </section>
  );
}

function StatsBlock() {
  return (
    <section
      style={{
        background: BRAND.navy,
        borderRadius: 24,
        padding: "56px 64px",
        color: "#fff",
        backgroundImage:
          "radial-gradient(circle at 90% 10%, rgba(238,44,92,.18), transparent 50%)",
        margin: "24px 0",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: 48,
          alignItems: "center",
        }}
      >
        <div>
          <Tag color="#fff" bg="rgba(255,255,255,.14)">
            О "Гаджетариуме"
          </Tag>
          <h2
            style={{
              fontSize: 40,
              lineHeight: 1.08,
              margin: "14px 0 12px",
              fontWeight: 800,
            }}
          >
            Магазин инноваций
            <br />в цифрах
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,.65)",
              margin: 0,
              lineHeight: 1.55,
              maxWidth: 360,
            }}
          >
            С 2018 года мы помогли тысячам покупателей по всему Казахстану
            выбрать гаджеты, которые действительно того стоят.
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 24,
          }}
        >
          {[
            ["58", "городов", "по всей стране"],
            ["100+", "товаров", "в каталоге"],
            ["4 688", "покупателей", "и мы продолжаем расти"],
            ["12 ч", "доставка", "по товарам"],
          ].map(([n, l, s]) => (
            <div
              key={l}
              style={{
                borderLeft: "1px solid rgba(255,255,255,.14)",
                paddingLeft: 18,
              }}
            >
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 800,
                  color: BRAND.pink,
                  lineHeight: 1,
                }}
              >
                {n}
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#fff",
                  marginTop: 6,
                }}
              >
                {l}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,.55)",
                  marginTop: 2,
                }}
              >
                {s}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("popular");
  const [visible, setVisible] = useState(8);
  const [callbackOpen, setCallbackOpen] = useState(false);

  const filtered = useMemo(() => {
    let arr = products;
    if (filter !== "all") {
      const meta = CATEGORY_FILTERS.find((f) => f.value === filter);
      arr = products.filter((p) => {
        if (p.category === filter) return true;
        if (!meta?.keywords) return false;
        const haystack = [
          p.name,
          p.description,
          ...(p.tags || []).map((t) => t.name || t.slug || ""),
        ]
          .join(" ")
          .toLowerCase();
        return meta.keywords.some((kw) => haystack.includes(kw));
      });
    }
    arr = [...arr];
    if (sort === "price-asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr.sort((a, b) => b.price - a.price);
    if (sort === "rating")
      arr.sort(
        (a, b) =>
          (b.rating ?? b.averageRating ?? 0) - (a.rating ?? a.averageRating ?? 0)
      );
    return arr;
  }, [products, filter, sort]);

  const hotArrivals = useMemo(() => products.slice(0, 4), [products]);

  const freshProducts = useMemo(() => {
    const withImages = products.filter((p) => p?.img);
    const sorted = [...withImages].sort((a, b) => {
      const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bd - ad;
    });
    return sorted.slice(0, 5);
  }, [products]);

  return (
    <div
      style={{ background: BRAND.bg, color: BRAND.ink, minHeight: "100vh" }}
    >
      <main
        style={{
          padding: "32px 56px 56px",
          display: "flex",
          flexDirection: "column",
          gap: 48,
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <HeroSlide
          freshProducts={freshProducts}
          onCallback={() => setCallbackOpen(true)}
        />

        <section style={{ marginTop: 16 }}>
          <CategoryStrip products={products} />
        </section>

        {hotArrivals.length > 0 && (
          <section>
            <SectionHeader
              kicker="🔥 Trending"
              title="Горячие поступления"
              count={`всего товаров: ${products.length}`}
              link="Смотреть все"
              onLink={() => router.push("/phones")}
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 16,
              }}
            >
              {hotArrivals.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onClick={() => router.push(`/product/${p.id}`)}
                  onAdd={() => addToCart(p)}
                />
              ))}
            </div>
          </section>
        )}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          <PromoBanner
            kicker="Новое поступление"
            title="Поступление новых дронов"
            sub="Каталог авиадронов с обновлениями от ведущих брендов"
            gradient="linear-gradient(135deg, #5E2BC5 0%, #8B3DEF 100%)"
            onClick={() => router.push("/drones")}
          />
          <PromoBanner
            kicker="iPad Pro"
            title="Поступление iPad Pro M2"
            sub="Профессиональная производительность для творчества"
            gradient="linear-gradient(135deg, #1B4F9E 0%, #3370D3 100%)"
            onClick={() => router.push("/ipades")}
          />
        </section>

        <TrustStrip />

        <section>
          <SectionHeader
            title="Каталог товаров"
            kicker={`${products.length}+ моделей`}
            count={`показано ${Math.min(visible, filtered.length)} из ${
              filtered.length
            }`}
          />
          <Toolbar
            filter={filter}
            onFilter={(value) => {
              setFilter(value);
              setVisible(8);
            }}
            sort={sort}
            onSort={setSort}
          />
          {loading ? (
            <div
              style={{
                padding: 64,
                textAlign: "center",
                color: BRAND.mute,
                background: "#fff",
                borderRadius: 16,
              }}
            >
              Загружаем каталог…
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 16,
                }}
              >
                {filtered.slice(0, visible).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onClick={() => router.push(`/product/${p.id}`)}
                    onAdd={() => addToCart(p)}
                  />
                ))}
              </div>
              {visible < filtered.length && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: 28,
                  }}
                >
                  <Btn
                    kind="light"
                    size="lg"
                    iconRight={Icons.arrow}
                    onClick={() => setVisible((v) => v + 8)}
                  >
                    Показать ещё
                  </Btn>
                </div>
              )}
            </>
          )}
        </section>

        <StatsBlock />
      </main>

      <CallbackModal
        open={callbackOpen}
        onClose={() => setCallbackOpen(false)}
      />
    </div>
  );
}
