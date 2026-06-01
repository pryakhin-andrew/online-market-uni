"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  Breadcrumb,
  SectionHeader,
  ProductCard,
  formatPrice,
} from "@/app/lib/designSystem";
import { useCart } from "@/app/lib/CartContext";
import { useProducts } from "@/app/lib/ProductsContext";
import { useAuth } from "@/app/lib/AuthContext";
import { useToast, useConfirm } from "@/app/lib/FeedbackContext";
import { productsApi, reviewsApi } from "@/app/lib/api";
import {
  getAvailableQuantity,
  getMaxPurchasableQuantity,
  isInStock,
} from "@/app/lib/stock";

function Stars({ rating, size = 14, count }) {
  const r = Number(rating) || 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ display: "flex", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Icon
            key={i}
            d={Icons.star}
            size={size}
            fill={i <= Math.round(r) ? "#FFB400" : "#E7E9F2"}
            stroke={i <= Math.round(r) ? "#FFB400" : "#E7E9F2"}
          />
        ))}
      </div>
      {r > 0 && (
        <span style={{ fontWeight: 800, fontSize: size }}>{r.toFixed(1)}</span>
      )}
      {count != null && (
        <span style={{ color: BRAND.mute, fontSize: size - 1 }}>
          ({count} {count === 1 ? "отзыв" : "отзывов"})
        </span>
      )}
    </div>
  );
}

function Thumb({ active, src, name, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "1",
        borderRadius: 12,
        background: BRAND.lineSoft,
        padding: 12,
        cursor: "pointer",
        border: `2px solid ${active ? BRAND.pink : "transparent"}`,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
      }}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
        />
      ) : (
        <Icon d={Icons.phone} size={28} stroke={BRAND.mute} />
      )}
      {label && (
        <span
          style={{
            position: "absolute",
            bottom: 6,
            right: 6,
            fontSize: 10,
            fontWeight: 700,
            background: "rgba(255,255,255,.9)",
            padding: "3px 6px",
            borderRadius: 6,
            color: BRAND.ink2,
          }}
        >
          {label}
        </span>
      )}
    </button>
  );
}

function SpecRow({ k, v, hl }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "180px 1fr",
        gap: 16,
        padding: "12px 0",
        borderBottom: `1px dashed ${BRAND.line}`,
      }}
    >
      <span style={{ fontSize: 13, color: BRAND.mute }}>{k}</span>
      <span
        style={{
          fontSize: 13,
          color: BRAND.ink,
          fontWeight: hl ? 700 : 600,
        }}
      >
        {v}
      </span>
    </div>
  );
}

function FeatureCard({ icon, title, sub, color = BRAND.pink, bg = BRAND.pinkSoft }) {
  return (
    <div
      style={{
        padding: 16,
        borderRadius: 14,
        background: "#fff",
        border: `1px solid ${BRAND.line}`,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        height: "100%",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: bg,
          color,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon d={icon} size={18} stroke={color} />
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: BRAND.ink,
          lineHeight: 1.25,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 12, color: BRAND.mute, lineHeight: 1.5 }}>
        {sub}
      </div>
    </div>
  );
}

function RatingBar({ stars, count, total }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "40px 1fr 40px",
        gap: 10,
        alignItems: "center",
        fontSize: 12,
      }}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 3,
          color: BRAND.ink,
          fontWeight: 700,
        }}
      >
        {stars}
        <Icon d={Icons.star} size={11} fill="#FFB400" stroke="#FFB400" />
      </span>
      <div
        style={{
          height: 8,
          background: BRAND.lineSoft,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: "#FFB400",
          }}
        />
      </div>
      <span
        style={{ color: BRAND.mute, fontSize: 12, textAlign: "right" }}
      >
        {count}
      </span>
    </div>
  );
}

function ReviewCard({ review, canEdit, canDelete, onEdit, onDelete, deleting }) {
  const name = review.authorName || review.authorEmail || "Пользователь";
  const initials = name
    .split(/[\s.@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  const created = review.createdAt ? new Date(review.createdAt) : null;
  return (
    <article
      style={{
        padding: 24,
        background: "#fff",
        borderRadius: 16,
        border: `1px solid ${BRAND.line}`,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              background: `linear-gradient(135deg, ${BRAND.pink}, #7A5CFF)`,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            {initials || "U"}
          </div>
          <div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: BRAND.ink,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {name}
            </div>
            {created && (
              <div
                style={{ fontSize: 12, color: BRAND.mute, marginTop: 2 }}
              >
                {created.toLocaleDateString("ru-RU", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
            )}
          </div>
        </div>
        <Stars rating={review.rating} size={14} />
      </header>
      <p
        style={{
          fontSize: 13,
          color: BRAND.ink2,
          margin: 0,
          lineHeight: 1.6,
        }}
      >
        {review.text}
      </p>
      {(canEdit || canDelete) && (
        <footer
          style={{
            display: "flex",
            gap: 12,
            fontSize: 12,
            paddingTop: 8,
            borderTop: `1px dashed ${BRAND.line}`,
          }}
        >
          {canEdit && (
            <button
              type="button"
              onClick={onEdit}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                color: BRAND.ink2,
                padding: 0,
                fontWeight: 700,
              }}
            >
              Редактировать
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                color: BRAND.pink,
                padding: 0,
                fontWeight: 700,
              }}
            >
              Удалить
            </button>
          )}
        </footer>
      )}
    </article>
  );
}

const TABS = [
  { key: "description", label: "Описание" },
  { key: "specs", label: "Характеристики" },
  { key: "reviews", label: "Отзывы" },
  { key: "qa", label: "Вопросы" },
  { key: "warranty", label: "Гарантия" },
];

const FAQ = [
  [
    "Подойдёт ли к моему смартфону?",
    "Уточните модель у наших консультантов — мы поможем подобрать совместимый гаджет.",
  ],
  [
    "Можно ли вернуть товар?",
    "Да, в течение 14 дней с момента покупки без объяснения причин при сохранении товарного вида.",
  ],
  [
    "Доступна ли рассрочка?",
    "Да, рассрочка 0-0-12 от партнёрских банков. Оформление при заказе.",
  ],
];

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;
  const { addToCart, removeFromCart, isInCart } = useCart();
  const { products } = useProducts();
  const { user, token } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  const [productDetails, setProductDetails] = useState(null);
  const [comments, setComments] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [activeImage, setActiveImage] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const [commentText, setCommentText] = useState("");
  const [commentRating, setCommentRating] = useState(5);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [editingReviewId, setEditingReviewId] = useState(null);

  const product = productDetails || products.find((p) => p.id === id);
  const inCart = isInCart(id);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [productResp, reviewsResp] = await Promise.all([
          productsApi.getById(id),
          reviewsApi.getByProduct(id, { limit: 50 }),
        ]);
        if (cancelled) return;
        setProductDetails(productResp.data);
        setComments(reviewsResp.data || []);
        setAvgRating(productResp.data?.averageRating || 0);
      } catch {
        const fallback = products.find((p) => p.id === id);
        if (!cancelled && fallback) {
          setProductDetails(fallback);
          setComments([]);
          setAvgRating(fallback.averageRating || 0);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id, products]);

  const reloadReviews = async () => {
    const [productResp, reviewsResp] = await Promise.all([
      productsApi.getById(id),
      reviewsApi.getByProduct(id, { limit: 50 }),
    ]);
    setProductDetails(productResp.data);
    setComments(reviewsResp.data || []);
    setAvgRating(productResp.data?.averageRating || 0);
  };

  const canEditReview = (review) => {
    if (!user) return false;
    const reviewUserId =
      typeof review.user === "object"
        ? review.user?.id || review.user?._id
        : review.user;
    return (
      String(reviewUserId) === String(user.id) ||
      review.authorEmail === user.email
    );
  };

  const canDeleteReview = (review) =>
    canEditReview(review) ||
    user?.role === "moderator" ||
    user?.role === "admin";

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      toast.error("Введите текст отзыва");
      return;
    }
    setCommentSubmitting(true);
    setCommentError("");
    try {
      if (editingReviewId) {
        await reviewsApi.update(editingReviewId, {
          text: commentText,
          rating: commentRating,
        });
        toast.success("Отзыв обновлён");
      } else {
        await reviewsApi.create(id, {
          text: commentText,
          rating: commentRating,
        });
        toast.success("Спасибо за отзыв!");
      }
      await reloadReviews();
      setCommentText("");
      setCommentRating(5);
      setEditingReviewId(null);
    } catch (err) {
      toast.error(err.message || "Ошибка отправки");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const startEditReview = (review) => {
    setEditingReviewId(review.id);
    setCommentText(review.text || "");
    setCommentRating(Number(review.rating) || 5);
    setCommentError("");
    setActiveTab("reviews");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 600, behavior: "smooth" });
    }
  };

  const cancelEditReview = () => {
    setEditingReviewId(null);
    setCommentText("");
    setCommentRating(5);
    setCommentError("");
  };

  const deleteReview = async (reviewId) => {
    const ok = await confirm({
      title: "Удалить отзыв?",
      message: "Это действие нельзя отменить.",
      confirmText: "Удалить",
      cancelText: "Отмена",
      danger: true,
    });
    if (!ok) return;
    setCommentSubmitting(true);
    setCommentError("");
    try {
      await reviewsApi.remove(reviewId);
      await reloadReviews();
      if (editingReviewId === reviewId) cancelEditReview();
      toast.success("Отзыв удалён");
    } catch (err) {
      toast.error(err.message || "Не удалось удалить отзыв");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleAdd = () => {
    if (!product) return;
    if (!isInStock(product)) {
      toast.error("Товар закончился");
      return;
    }
    addToCart(product, quantity);
    setQuantity(1);
    toast.success(`«${product.name}» добавлен в корзину`);
  };

  const buyNow = () => {
    if (!product) return;
    if (!isInStock(product)) {
      toast.error("Товар закончился");
      return;
    }
    if (!inCart) addToCart(product, quantity);
    router.push("/checkout");
  };

  const ratingDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    comments.forEach((c) => {
      const r = Math.round(Number(c.rating) || 0);
      if (dist[r] !== undefined) dist[r] += 1;
    });
    return dist;
  }, [comments]);

  const similar = useMemo(
    () => products.filter((p) => p.id !== id).slice(0, 4),
    [products, id]
  );

  if (!product) {
    return (
      <main
        style={{
          padding: "64px 56px",
          textAlign: "center",
          color: BRAND.mute,
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <h2 style={{ color: BRAND.ink }}>Загружаем товар…</h2>
      </main>
    );
  }

  const price = Number(product.price || 0);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  const savings = oldPrice ? Math.max(0, oldPrice - price) : 0;
  const bonus = Math.round(price * 0.05);
  const brand = product.brand || product.tags?.[0]?.name || "Гаджетариум";
  const subtitle = [product.corpus, product.size, product.battery]
    .filter(Boolean)
    .join(" · ");
  const galleryImages = product.images?.length
    ? product.images
    : product.img
    ? [{ url: product.img, key: product.id }]
    : [];
  const availableQuantity = getAvailableQuantity(product);
  const inStock = isInStock(product);
  const maxQuantity = getMaxPurchasableQuantity(product);

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "24px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Breadcrumb
          trail={["Главная", "Каталог", brand, product.name]}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "90px 1.1fr 440px",
            gap: 28,
            alignItems: "start",
            marginTop: 16,
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: 10 }}
          >
            {galleryImages.slice(0, 5).map((img, i) => (
              <Thumb
                key={img.key || i}
                active={i === activeImage}
                src={img.url}
                name={product.name}
                onClick={() => setActiveImage(i)}
                label={
                  i === 4 && galleryImages.length > 5
                    ? `+${galleryImages.length - 5}`
                    : null
                }
              />
            ))}
          </div>

          <div
            style={{
              position: "relative",
              background: "#fff",
              borderRadius: 24,
              padding: 32,
              border: `1px solid ${BRAND.line}`,
              height: 600,
              display: "grid",
              placeItems: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 20,
                left: 20,
                display: "flex",
                gap: 8,
              }}
            >
              {savings > 0 && (
                <Tag color="#fff" bg={BRAND.pink}>
                  −{Math.round((savings / oldPrice) * 100)}%
                </Tag>
              )}
              {(product.tags || []).slice(0, 1).map((t, i) => (
                <Tag key={i} color={BRAND.blue} bg="#E5EDFE">
                  {t.name}
                </Tag>
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                display: "flex",
                gap: 8,
              }}
            >
              <button
                type="button"
                aria-label="В избранное"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: BRAND.bg,
                  border: "none",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  color: BRAND.ink2,
                }}
              >
                <Icon d={Icons.heart} size={18} />
              </button>
              <button
                type="button"
                aria-label="Поделиться"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.share) {
                    navigator.share({
                      title: product.name,
                      url: window.location.href,
                    });
                  } else if (typeof navigator !== "undefined") {
                    navigator.clipboard?.writeText(window.location.href);
                  }
                }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: BRAND.bg,
                  border: "none",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  color: BRAND.ink2,
                }}
              >
                <Icon d={Icons.copy} size={18} />
              </button>
            </div>
            {galleryImages[activeImage]?.url ? (
              <img
                src={galleryImages[activeImage].url}
                alt={product.name}
                style={{
                  width: "50%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <Icon d={Icons.phone} size={120} stroke={BRAND.mute} />
            )}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Предыдущее"
                  onClick={() =>
                    setActiveImage(
                      (i) =>
                        (i - 1 + galleryImages.length) % galleryImages.length
                    )
                  }
                  style={{
                    position: "absolute",
                    left: 20,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: "#fff",
                    border: `1px solid ${BRAND.line}`,
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    color: BRAND.ink2,
                  }}
                >
                  <Icon d={Icons.arrowL} size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Следующее"
                  onClick={() =>
                    setActiveImage((i) => (i + 1) % galleryImages.length)
                  }
                  style={{
                    position: "absolute",
                    right: 20,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: "#fff",
                    border: `1px solid ${BRAND.line}`,
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    color: BRAND.ink2,
                  }}
                >
                  <Icon d={Icons.arrow} size={18} />
                </button>
                <div
                  style={{
                    position: "absolute",
                    bottom: 20,
                    left: "50%",
                    transform: "translateX(-50%)",
                    display: "flex",
                    gap: 6,
                  }}
                >
                  {galleryImages.map((_, i) => (
                    <span
                      key={i}
                      style={{
                        width: i === activeImage ? 22 : 6,
                        height: 6,
                        borderRadius: 3,
                        background:
                          i === activeImage ? BRAND.pink : BRAND.line,
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <aside
            style={{
              position: "sticky",
              top: 24,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: BRAND.mute,
                  marginBottom: 6,
                }}
              >
                <span style={{ fontWeight: 700, color: BRAND.ink2 }}>
                  {brand}
                </span>
                <span
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: 2,
                    background: BRAND.line,
                  }}
                />
                <span>Артикул: {String(product.id).slice(-8).toUpperCase()}</span>
              </div>
              <h1
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  lineHeight: 1.1,
                  margin: "0 0 8px",
                  letterSpacing: "-.01em",
                  color: BRAND.ink,
                }}
              >
                {product.name}
              </h1>
              {subtitle && (
                <div style={{ fontSize: 14, color: BRAND.mute }}>
                  {subtitle}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginTop: 12,
                  flexWrap: "wrap",
                }}
              >
                <Stars
                  rating={avgRating || product.averageRating || 0}
                  size={15}
                  count={comments.length}
                />
                {comments.length > 0 && (
                  <>
                    <span
                      style={{
                        width: 1,
                        height: 14,
                        background: BRAND.line,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 12,
                        color: BRAND.mute,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Icon d={Icons.spark} size={13} stroke={BRAND.pink} />{" "}
                      {comments.length}+ оценок
                    </span>
                  </>
                )}
              </div>
            </div>

            <div
              style={{
                padding: 20,
                background: "#fff",
                borderRadius: 18,
                border: `1px solid ${BRAND.line}`,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{ fontSize: 32, fontWeight: 800, color: BRAND.ink }}
                >
                  {formatPrice(price)} ₸
                </span>
                {oldPrice && (
                  <span
                    style={{
                      fontSize: 16,
                      color: BRAND.mute,
                      textDecoration: "line-through",
                    }}
                  >
                    {formatPrice(oldPrice)} ₸
                  </span>
                )}
                {savings > 0 && (
                  <Tag color="#fff" bg={BRAND.pink}>
                    −{formatPrice(savings)} ₸
                  </Tag>
                )}
              </div>
              <div style={{ fontSize: 13, color: BRAND.ink2 }}>
                или{" "}
                <strong>
                  {formatPrice(Math.round(price / 12))} ₸ × 12 мес
                </strong>{" "}
                <span style={{ color: BRAND.mute }}>· рассрочка 0-0-12</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  background:
                    "linear-gradient(90deg, #FFF4F8, #FFEFE4)",
                  borderRadius: 10,
                }}
              >
                <Icon
                  d={Icons.star}
                  size={16}
                  stroke={BRAND.pink}
                  fill={BRAND.pink}
                />
                <span style={{ fontSize: 12, color: BRAND.ink2 }}>
                  +{" "}
                  <strong style={{ color: BRAND.ink }}>
                    {formatPrice(bonus)} бонусов
                  </strong>{" "}
                  на следующую покупку
                </span>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: BRAND.bg,
                    borderRadius: 12,
                    padding: 4,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!inStock || quantity <= 1}
                    style={{
                      width: 36,
                      height: 40,
                      borderRadius: 8,
                      border: "none",
                      background: "#fff",
                      cursor:
                        !inStock || quantity <= 1 ? "not-allowed" : "pointer",
                      display: "grid",
                      placeItems: "center",
                      color: BRAND.ink2,
                    }}
                    aria-label="Уменьшить"
                  >
                    <Icon d={Icons.minus} size={14} />
                  </button>
                  <span
                    style={{
                      width: 36,
                      textAlign: "center",
                      fontWeight: 800,
                      fontSize: 15,
                    }}
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                    disabled={!inStock || quantity >= maxQuantity}
                    style={{
                      width: 36,
                      height: 40,
                      borderRadius: 8,
                      border: "none",
                      background: "#fff",
                      cursor:
                        !inStock || quantity >= maxQuantity
                          ? "not-allowed"
                          : "pointer",
                      display: "grid",
                      placeItems: "center",
                      color: BRAND.ink2,
                    }}
                    aria-label="Увеличить"
                  >
                    <Icon d={Icons.plus} size={14} />
                  </button>
                </div>
                {!inCart ? (
                  <Btn
                    kind="primary"
                    size="lg"
                    icon={Icons.cart}
                    style={{ flex: 1 }}
                    onClick={handleAdd}
                    disabled={!inStock}
                  >
                    {inStock ? "В корзину" : "Нет в наличии"}
                  </Btn>
                ) : (
                  <Btn
                    kind="light"
                    size="lg"
                    icon={Icons.trash}
                    style={{ flex: 1 }}
                    onClick={() => removeFromCart(id)}
                  >
                    Убрать из корзины
                  </Btn>
                )}
              </div>
              <Btn
                kind="dark"
                size="lg"
                full
                iconRight={Icons.arrow}
                onClick={buyNow}
                disabled={!inStock}
              >
                Купить в 1 клик
              </Btn>
            </div>

            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                border: `1px solid ${BRAND.line}`,
                overflow: "hidden",
              }}
            >
              {[
                {
                  icon: Icons.truck,
                  iconColor: BRAND.pink,
                  iconBg: BRAND.pinkSoft,
                  title: "Бесплатная доставка завтра",
                  sub: "10:00–13:00 · курьер по Алматы",
                  right: (
                    <span
                      style={{
                        color: BRAND.ok,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      0 ₸
                    </span>
                  ),
                },
                {
                  icon: Icons.shop,
                  iconColor: BRAND.ink2,
                  iconBg: BRAND.bg,
                  title: "Самовывоз сегодня",
                  sub: "4 точки в Алматы · ближайшая 1.2 км",
                  right: (
                    <span
                      style={{
                        color: BRAND.pink,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      На карте →
                    </span>
                  ),
                },
                {
                  icon: Icons.shield,
                  iconColor: BRAND.ink2,
                  iconBg: BRAND.bg,
                  title: "Гарантия 2 года + возврат 14 дней",
                  sub: "Официальная гарантия",
                  right: null,
                },
              ].map((row, i, arr) => (
                <div
                  key={i}
                  style={{
                    padding: "16px 18px",
                    display: "flex",
                    gap: 12,
                    alignItems: "start",
                    borderBottom:
                      i < arr.length - 1 ? `1px solid ${BRAND.line}` : "none",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      background: row.iconBg,
                      color: row.iconColor,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon d={row.icon} size={18} stroke={row.iconColor} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: BRAND.ink,
                      }}
                    >
                      {row.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: BRAND.mute,
                        marginTop: 2,
                      }}
                    >
                      {row.sub}
                    </div>
                  </div>
                  {row.right}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 13,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: inStock ? BRAND.ok : BRAND.pink,
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: inStock ? BRAND.ok : BRAND.pink,
                  }}
                />{" "}
                {inStock
                  ? availableQuantity === null
                    ? "В наличии"
                    : `В наличии ${availableQuantity} шт.`
                  : "Нет в наличии"}
              </span>
              <span style={{ color: BRAND.mute }}>
                · последняя покупка несколько минут назад
              </span>
            </div>
          </aside>
        </div>

        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: "0 0 18px" }}>
            Преимущества
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
            }}
          >
            <FeatureCard
              icon={Icons.spark}
              title="Новое поколение"
              sub="Современные технологии и материалы для максимальной производительности."
              bg="#EFE6FF"
              color={BRAND.violet}
            />
            <FeatureCard
              icon={Icons.shield}
              title="Надёжная защита"
              sub="Качественная сборка и сертифицированные материалы для долгой службы."
              bg="#E5EDFE"
              color={BRAND.blue}
            />
            <FeatureCard
              icon={Icons.clock}
              title="Долгая автономность"
              sub="Заряжается быстро, работает дольше — комфорт каждый день."
            />
            <FeatureCard
              icon={Icons.bell}
              title="Умные уведомления"
              sub="Не пропустите важное — звонки, сообщения и встречи."
              bg="#DEF6E2"
              color={BRAND.ok}
            />
          </div>
        </section>

        <section style={{ marginTop: 48 }}>
          <div
            style={{
              display: "flex",
              gap: 6,
              padding: 6,
              background: "#fff",
              borderRadius: 14,
              border: `1px solid ${BRAND.line}`,
              marginBottom: 20,
              width: "fit-content",
              flexWrap: "wrap",
            }}
          >
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  background: activeTab === t.key ? BRAND.ink : "transparent",
                  color: activeTab === t.key ? "#fff" : BRAND.ink2,
                  fontWeight: 700,
                  fontSize: 13,
                  fontFamily: "inherit",
                }}
              >
                {t.label}
                {t.key === "reviews" && comments.length > 0 && (
                  <span style={{ opacity: 0.7, marginLeft: 6 }}>
                    {comments.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {activeTab === "description" && (
            <div
              style={{
                background: "#fff",
                padding: 32,
                borderRadius: 18,
                border: `1px solid ${BRAND.line}`,
                fontSize: 14,
                lineHeight: 1.7,
                color: BRAND.ink2,
              }}
            >
              {product.description ? (
                <p style={{ margin: 0, whiteSpace: "pre-line" }}>
                  {product.description}
                </p>
              ) : (
                <p style={{ margin: 0, color: BRAND.mute }}>
                  Описание скоро появится. Свяжитесь с нашим консультантом, чтобы
                  узнать подробнее об этом товаре.
                </p>
              )}
            </div>
          )}

          {activeTab === "specs" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 32,
                background: "#fff",
                padding: 32,
                borderRadius: 18,
                border: `1px solid ${BRAND.line}`,
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: BRAND.ink,
                    margin: "0 0 8px",
                  }}
                >
                  Основные характеристики
                </h3>
                <SpecRow k="Бренд" v={brand} />
                {product.corpus && (
                  <SpecRow k="Корпус" v={product.corpus} hl />
                )}
                {product.size && <SpecRow k="Размер" v={product.size} />}
                {product.tips && <SpecRow k="Цвет" v={product.tips} />}
                {Array.isArray(product.option) && product.option.length > 0 && (
                  <SpecRow k="Опции" v={product.option.join(", ")} />
                )}
              </div>
              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: BRAND.ink,
                    margin: "0 0 8px",
                  }}
                >
                  Питание и связь
                </h3>
                {product.battery && (
                  <SpecRow k="Батарея" v={product.battery} hl />
                )}
                <SpecRow k="Гарантия" v="2 года" />
                <SpecRow k="Доставка" v="Завтра, бесплатно" />
                <SpecRow
                  k="В наличии"
                  v={
                    inStock
                      ? availableQuantity === null
                        ? "Да"
                        : `${availableQuantity} шт.`
                      : "Нет"
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "end",
                  marginBottom: 20,
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <h2 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>
                  Отзывы покупателей · {comments.length}
                </h2>
                {token && user && !editingReviewId && (
                  <Btn
                    kind="primary"
                    size="md"
                    onClick={() => {
                      const el = document.getElementById("review-form");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Написать отзыв
                  </Btn>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "320px 1fr",
                  gap: 24,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    padding: 24,
                    background: "#fff",
                    borderRadius: 18,
                    border: `1px solid ${BRAND.line}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 12,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 52,
                        fontWeight: 800,
                        color: BRAND.ink,
                        lineHeight: 1,
                      }}
                    >
                      {avgRating > 0 ? Number(avgRating).toFixed(1) : "—"}
                    </span>
                    <span style={{ fontSize: 16, color: BRAND.mute }}>/ 5</span>
                  </div>
                  <Stars rating={avgRating} size={18} />
                  <div
                    style={{ fontSize: 12, color: BRAND.mute, marginTop: 6 }}
                  >
                    На основе {comments.length}{" "}
                    {comments.length === 1 ? "отзыва" : "отзывов"}
                  </div>
                  <div
                    style={{
                      marginTop: 16,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {[5, 4, 3, 2, 1].map((s) => (
                      <RatingBar
                        key={s}
                        stars={s}
                        count={ratingDistribution[s]}
                        total={comments.length || 1}
                      />
                    ))}
                  </div>
                </div>

                <div id="review-form">
                  {token && user ? (
                    <form
                      onSubmit={submitComment}
                      style={{
                        padding: 24,
                        background: "#fff",
                        borderRadius: 18,
                        border: `1px solid ${BRAND.line}`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: BRAND.ink,
                        }}
                      >
                        {editingReviewId
                          ? "Редактировать отзыв"
                          : "Оставьте отзыв"}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            color: BRAND.mute,
                            fontWeight: 600,
                          }}
                        >
                          Оценка:
                        </span>
                        <div style={{ display: "flex", gap: 4 }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setCommentRating(s)}
                              aria-label={`${s} звёзд`}
                              style={{
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                padding: 0,
                              }}
                            >
                              <Icon
                                d={Icons.star}
                                size={26}
                                fill={
                                  s <= commentRating ? "#FFB400" : "#E7E9F2"
                                }
                                stroke={
                                  s <= commentRating ? "#FFB400" : "#E7E9F2"
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Поделитесь впечатлением о товаре…"
                        rows={4}
                        style={{
                          padding: "14px 16px",
                          borderRadius: 12,
                          border: `1.5px solid ${BRAND.line}`,
                          background: "#fff",
                          fontFamily: "inherit",
                          fontSize: 14,
                          color: BRAND.ink,
                          outline: "none",
                          resize: "vertical",
                        }}
                      />
                      {commentError && (
                        <div
                          style={{
                            color: BRAND.pink,
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          {commentError}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 10 }}>
                        <Btn
                          kind="primary"
                          size="md"
                          type="submit"
                          disabled={commentSubmitting}
                        >
                          {commentSubmitting
                            ? "Сохраняем…"
                            : editingReviewId
                            ? "Сохранить"
                            : "Отправить отзыв"}
                        </Btn>
                        {editingReviewId && (
                          <Btn
                            kind="light"
                            size="md"
                            onClick={cancelEditReview}
                          >
                            Отмена
                          </Btn>
                        )}
                      </div>
                    </form>
                  ) : (
                    <div
                      style={{
                        padding: 24,
                        background: "#fff",
                        borderRadius: 18,
                        border: `1px solid ${BRAND.line}`,
                        textAlign: "center",
                        color: BRAND.mute,
                      }}
                    >
                      Войдите в аккаунт, чтобы оставить отзыв
                    </div>
                  )}
                </div>
              </div>

              {comments.length === 0 ? (
                <div
                  style={{
                    padding: 32,
                    background: "#fff",
                    borderRadius: 18,
                    border: `1px solid ${BRAND.line}`,
                    textAlign: "center",
                    color: BRAND.mute,
                  }}
                >
                  Пока нет отзывов. Будьте первым!
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  {comments.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      canEdit={canEditReview(review)}
                      canDelete={canDeleteReview(review)}
                      onEdit={() => startEditReview(review)}
                      onDelete={() => deleteReview(review.id)}
                      deleting={commentSubmitting}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "qa" && (
            <div
              style={{
                padding: 32,
                background: "#fff",
                borderRadius: 18,
                border: `1px solid ${BRAND.line}`,
              }}
            >
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 18px" }}>
                Частые вопросы
              </h2>
              {FAQ.map(([q, a], i) => (
                <div
                  key={i}
                  style={{
                    padding: "16px 0",
                    borderBottom:
                      i < FAQ.length - 1 ? `1px solid ${BRAND.line}` : "none",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 16,
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: BRAND.ink,
                      }}
                    >
                      {q}
                    </span>
                    <Icon
                      d={openFaq === i ? Icons.chevD : Icons.chevR}
                      size={18}
                      stroke={BRAND.mute}
                    />
                  </button>
                  {openFaq === i && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 14,
                        background: BRAND.bg,
                        borderRadius: 10,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          color: BRAND.ink2,
                          lineHeight: 1.55,
                        }}
                      >
                        {a}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: BRAND.mute,
                          marginTop: 8,
                          fontWeight: 700,
                        }}
                      >
                        Менеджер Гаджетариум
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "warranty" && (
            <div
              style={{
                padding: 32,
                background: "#fff",
                borderRadius: 18,
                border: `1px solid ${BRAND.line}`,
                fontSize: 14,
                lineHeight: 1.7,
                color: BRAND.ink2,
              }}
            >
              <h3
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: BRAND.ink,
                  margin: "0 0 12px",
                }}
              >
                Гарантия 2 года
              </h3>
              <p style={{ margin: "0 0 12px" }}>
                Официальная гарантия производителя. Бесплатное обслуживание в
                случае заводского брака.
              </p>
              <h3
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: BRAND.ink,
                  margin: "16px 0 12px",
                }}
              >
                Возврат и обмен
              </h3>
              <p style={{ margin: 0 }}>
                Вы можете вернуть товар в течение 14 дней без объяснения причин
                при условии сохранения товарного вида.
              </p>
            </div>
          )}
        </section>

        {similar.length > 0 && (
          <section style={{ marginTop: 48 }}>
            <SectionHeader
              title="Похожие товары"
              kicker="Сравните"
              link="Все товары"
              onLink={() => router.push("/")}
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 16,
              }}
            >
              {similar.map((p) => (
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
      </main>
    </div>
  );
}
