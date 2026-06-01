"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  Breadcrumb,
  ProductCard,
} from "@/app/lib/designSystem";
import { useProducts } from "@/app/lib/ProductsContext";
import { useCart } from "@/app/lib/CartContext";

const CATEGORY_FILTERS = [
  { label: "Все", value: "all" },
  { label: "Телефоны", value: "phones", keywords: ["phone", "iphone", "телефон"] },
  { label: "Дроны", value: "drones", keywords: ["drone", "mavic", "dji", "дрон"] },
  { label: "Планшеты", value: "ipads", keywords: ["ipad", "tablet", "планшет"] },
  { label: "Часы", value: "watches", keywords: ["watch", "часы"] },
];

function CatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, loading } = useProducts();
  const { addToCart } = useCart();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "all";

  const [search, setSearch] = useState(initialSearch);
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("popular");
  const [visible, setVisible] = useState(12);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setDraftSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "all");
    setVisible(12);
  }, [searchParams]);

  const filtered = useMemo(() => {
    let arr = products;

    if (category !== "all") {
      const meta = CATEGORY_FILTERS.find((f) => f.value === category);
      arr = arr.filter((p) => {
        if (p.category === category) return true;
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

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      arr = arr.filter((p) => {
        const haystack = [
          p.name,
          p.description,
          p.color,
          p.corpus,
          p.size,
          p.battery,
          p.tips,
          ...(p.tags || []).map((t) => t.name || t.slug || ""),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    arr = [...arr];
    if (sort === "price-asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr.sort((a, b) => b.price - a.price);
    if (sort === "rating")
      arr.sort(
        (a, b) =>
          (b.rating ?? b.averageRating ?? 0) -
          (a.rating ?? a.averageRating ?? 0)
      );
    return arr;
  }, [products, category, search, sort]);

  const updateUrl = (next) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search !== undefined) {
      if (next.search) params.set("search", next.search);
      else params.delete("search");
    }
    if (next.category !== undefined) {
      if (next.category && next.category !== "all")
        params.set("category", next.category);
      else params.delete("category");
    }
    const qs = params.toString();
    router.replace(qs ? `/catalog?${qs}` : "/catalog");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = draftSearch.trim();
    setSearch(trimmed);
    updateUrl({ search: trimmed });
    setVisible(12);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setVisible(12);
    updateUrl({ category: value });
  };

  const resetFilters = () => {
    setDraftSearch("");
    setSearch("");
    setCategory("all");
    setVisible(12);
    router.replace("/catalog");
  };

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Breadcrumb
          trail={[
            "Главная",
            search ? `Поиск: «${search}»` : "Каталог",
          ]}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <Tag color={BRAND.pink} bg={BRAND.pinkSoft}>
              {products.length}+ моделей
            </Tag>
            <h1
              style={{
                fontSize: 40,
                fontWeight: 800,
                margin: "8px 0 0",
                letterSpacing: "-.01em",
                color: BRAND.ink,
              }}
            >
              {search ? `Поиск: «${search}»` : "Каталог товаров"}
            </h1>
            <div style={{ fontSize: 14, color: BRAND.mute, marginTop: 6 }}>
              Найдено {filtered.length}{" "}
              {filtered.length === 1 ? "товар" : "товаров"}
              {category !== "all" &&
                ` в категории «${
                  CATEGORY_FILTERS.find((f) => f.value === category)?.label
                }»`}
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              padding: "10px 16px",
              background: "#fff",
              border: `1px solid ${BRAND.line}`,
              borderRadius: 12,
              minWidth: 320,
            }}
          >
            <Icon d={Icons.search} size={18} stroke={BRAND.mute} />
            <input
              value={draftSearch}
              onChange={(e) => setDraftSearch(e.target.value)}
              placeholder="iPhone, DJI, Apple Watch…"
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                flex: 1,
                fontSize: 14,
                color: BRAND.ink,
                fontFamily: "inherit",
              }}
            />
            {draftSearch && (
              <button
                type="button"
                onClick={() => {
                  setDraftSearch("");
                  setSearch("");
                  updateUrl({ search: "" });
                }}
                aria-label="Очистить"
                style={{
                  width: 24,
                  height: 24,
                  border: "none",
                  background: BRAND.bg,
                  borderRadius: 6,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <Icon d={Icons.close} size={12} stroke={BRAND.mute} />
              </button>
            )}
          </form>
        </div>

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
                onClick={() => handleCategory(f.value)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  background:
                    category === f.value ? BRAND.ink : "transparent",
                  color: category === f.value ? "#fff" : BRAND.ink2,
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

        {loading ? (
          <div
            style={{
              padding: 64,
              textAlign: "center",
              color: BRAND.mute,
              background: "#fff",
              borderRadius: 16,
              border: `1px solid ${BRAND.line}`,
            }}
          >
            Загружаем каталог…
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              padding: 64,
              border: `1px solid ${BRAND.line}`,
              textAlign: "center",
              color: BRAND.mute,
            }}
          >
            <Icon d={Icons.search} size={48} stroke={BRAND.mute} />
            <h2
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: BRAND.ink,
                margin: "16px 0 8px",
              }}
            >
              Ничего не нашлось
            </h2>
            <p style={{ marginBottom: 24 }}>
              {search
                ? `По запросу «${search}» товаров не нашлось`
                : "В этой категории пока нет товаров"}
            </p>
            <Btn
              kind="primary"
              size="lg"
              iconRight={Icons.arrow}
              onClick={resetFilters}
            >
              Сбросить фильтры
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
                  onClick={() => setVisible((v) => v + 12)}
                >
                  Показать ещё
                </Btn>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            padding: 64,
            textAlign: "center",
            color: BRAND.mute,
            maxWidth: 1440,
            margin: "0 auto",
          }}
        >
          Загрузка…
        </main>
      }
    >
      <CatalogInner />
    </Suspense>
  );
}
