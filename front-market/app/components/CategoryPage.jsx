"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  ProductCard,
  Breadcrumb,
} from "@/app/lib/designSystem";
import { useCart } from "@/app/lib/CartContext";

const MONTSERRAT = "'Montserrat', system-ui, sans-serif";

export default function CategoryPage({
  title,
  subtitle,
  kicker,
  image,
  gradient = "linear-gradient(135deg, #1B3B7E 0%, #0A1E4D 60%, #211042 100%)",
  trail = [],
  products = [],
}) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [sort, setSort] = useState("popular");
  const [visible, setVisible] = useState(10);

  const sorted = useMemo(() => {
    const arr = [...products];
    if (sort === "price-asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr.sort((a, b) => b.price - a.price);
    if (sort === "rating")
      arr.sort(
        (a, b) =>
          (b.rating ?? b.averageRating ?? 0) -
          (a.rating ?? a.averageRating ?? 0)
      );
    return arr;
  }, [products, sort]);

  return (
    <div
      style={{
        background: BRAND.bg,
        minHeight: "100vh",
        fontFamily: MONTSERRAT,
      }}
    >
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <Breadcrumb trail={["Главная", "Каталог", ...trail]} />

        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 24,
            background: gradient,
            color: "#fff",
            padding: "48px 56px",
            display: "grid",
            gridTemplateColumns: "1.1fr .9fr",
            gap: 32,
            minHeight: 320,
            fontFamily: MONTSERRAT,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.2,
              backgroundImage:
                "radial-gradient(rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              maskImage:
                "radial-gradient(ellipse at 80% 30%, #000 30%, transparent 75%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at 80% 30%, #000 30%, transparent 75%)",
            }}
          />
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 18,
            }}
          >
            {kicker && (
              <Tag color="#fff" bg="rgba(255,255,255,.14)">
                {kicker}
              </Tag>
            )}
            <h1
              style={{
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.05,
                margin: 0,
                letterSpacing: "-.01em",
                fontFamily: MONTSERRAT,
              }}
            >
              {title}
            </h1>
            <p
              style={{
                fontSize: 16,
                color: "rgba(255,255,255,.75)",
                maxWidth: 480,
                lineHeight: 1.55,
                margin: 0,
                fontWeight: 400,
              }}
            >
              {subtitle}
            </p>
            <div
              style={{
                display: "flex",
                gap: 32,
                marginTop: 12,
                paddingTop: 18,
                borderTop: "1px solid rgba(255,255,255,.12)",
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>
                  {products.length}+
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,.55)",
                    textTransform: "uppercase",
                    letterSpacing: ".08em",
                    fontWeight: 700,
                  }}
                >
                  моделей
                </div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>2 года</div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,.55)",
                    textTransform: "uppercase",
                    letterSpacing: ".08em",
                    fontWeight: 700,
                  }}
                >
                  гарантия
                </div>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>12 ч</div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,.55)",
                    textTransform: "uppercase",
                    letterSpacing: ".08em",
                    fontWeight: 700,
                  }}
                >
                  доставка
                </div>
              </div>
            </div>
          </div>

          {image && (
            <div
              style={{
                position: "relative",
                display: "grid",
                placeItems: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(circle at 50% 50%, rgba(123,184,255,.35), transparent 65%)",
                }}
              />
              <img
                src={image}
                alt={title}
                style={{
                  position: "relative",
                  maxWidth: "100%",
                  maxHeight: 280,
                  objectFit: "contain",
                  filter: "drop-shadow(0 24px 48px rgba(0,0,0,.35))",
                }}
              />
            </div>
          )}
        </section>

        <section>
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
              fontFamily: MONTSERRAT,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: BRAND.ink,
              }}
            >
              Найдено {products.length}{" "}
              {products.length === 1 ? "товар" : "товаров"}
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                fontFamily: MONTSERRAT,
              }}
            >
              <span style={{ fontSize: 13, color: BRAND.mute }}>
                Сортировка:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={{
                  padding: "8px 12px",
                  background: BRAND.bg,
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 13,
                  color: BRAND.ink,
                  fontFamily: MONTSERRAT,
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

          {sorted.length === 0 ? (
            <div
              style={{
                background: "#fff",
                borderRadius: 18,
                padding: 64,
                border: `1px solid ${BRAND.line}`,
                textAlign: "center",
                color: BRAND.mute,
                fontFamily: MONTSERRAT,
              }}
            >
              <Icon d={Icons.cart} size={48} stroke={BRAND.mute} />
              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: BRAND.ink,
                  margin: "16px 0 8px",
                  fontFamily: MONTSERRAT,
                }}
              >
                В этой категории пока ничего нет
              </h2>
              <p style={{ marginBottom: 24, fontFamily: MONTSERRAT }}>
                Загляните позже или посмотрите другие разделы
              </p>
              <Btn
                kind="primary"
                size="lg"
                iconRight={Icons.arrow}
                onClick={() => router.push("/")}
              >
                На главную
              </Btn>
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
                {sorted.slice(0, visible).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onClick={() => router.push(`/product/${p.id}`)}
                    onAdd={() => addToCart(p)}
                  />
                ))}
              </div>
              {visible < sorted.length && (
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
                    onClick={() => setVisible((v) => v + 10)}
                  >
                    Показать ещё
                  </Btn>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
