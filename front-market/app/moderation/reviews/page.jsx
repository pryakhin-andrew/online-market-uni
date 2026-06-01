"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Breadcrumb,
  Tag,
} from "@/app/lib/designSystem";
import { useAuth } from "@/app/lib/AuthContext";
import { reviewsApi } from "@/app/lib/api";
import { useToast, useConfirm } from "@/app/lib/FeedbackContext";

const PAGE_SIZE = 20;

function getEntityId(entity) {
  if (!entity) return "";
  return typeof entity === "object" ? entity.id || entity._id || "" : entity;
}

function Rating({ value }) {
  const rating = Number(value) || 0;
  return (
    <div style={{ display: "flex", gap: 3 }} aria-label={`Оценка ${rating}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          d={Icons.star}
          size={15}
          fill={star <= rating ? "#FFB400" : BRAND.line}
          stroke={star <= rating ? "#FFB400" : BRAND.line}
        />
      ))}
    </div>
  );
}

export function ReviewCard({ review, onDelete, deleting }) {
  const created = review.createdAt ? new Date(review.createdAt) : null;
  const productId = getEntityId(review.product);
  const productName =
    review.product && typeof review.product === "object"
      ? review.product.name
      : productId
        ? `Товар ${String(productId).slice(-8)}`
        : "Товар удалён";
  const author =
    review.authorName ||
    (review.user && typeof review.user === "object"
      ? [review.user.name, review.user.surname].filter(Boolean).join(" ")
      : "") ||
    review.authorEmail ||
    "Пользователь";

  return (
    <article
      style={{
        background: "#fff",
        border: `1px solid ${BRAND.line}`,
        borderRadius: 18,
        padding: 22,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "start",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: BRAND.ink,
              marginBottom: 5,
            }}
          >
            {author}
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
              fontSize: 13,
              color: BRAND.mute,
            }}
          >
            {productId ? (
              <Link
                href={`/product/${productId}`}
                style={{ color: BRAND.blue, fontWeight: 700 }}
              >
                {productName}
              </Link>
            ) : (
              <span>{productName}</span>
            )}
            <span>·</span>
            <span>{review.authorEmail || "email не указан"}</span>
            {created && (
              <>
                <span>·</span>
                <span>
                  {created.toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </>
            )}
          </div>
        </div>
        <Rating value={review.rating} />
      </header>

      <p
        style={{
          margin: 0,
          color: BRAND.ink2,
          fontSize: 14,
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
        }}
      >
        {review.text}
      </p>

      <footer
        style={{
          borderTop: `1px dashed ${BRAND.line}`,
          paddingTop: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <Tag color={BRAND.mute} bg={BRAND.bg}>
          ID {review.id?.slice(-8) || review.id}
        </Tag>
        <Btn
          kind="soft"
          size="sm"
          icon={Icons.trash}
          onClick={() => onDelete(review.id)}
          disabled={deleting}
        >
          Удалить отзыв
        </Btn>
      </footer>
    </article>
  );
}

export default function ReviewModerationPage() {
  const { user, token, loading: authLoading } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const canModerate =
    user?.role === "admin" || user?.role === "moderator";

  const loadReviews = async (nextPage = page) => {
    if (!token || !canModerate) return;
    setLoading(true);
    setError("");
    try {
      const response = await reviewsApi.getAll({
        page: nextPage,
        limit: PAGE_SIZE,
      });
      setReviews(response.data || []);
      setPage(response.page || nextPage);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError(err.message || "Не удалось загрузить отзывы");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews(1);
  }, [token, user?.role]);

  const visibleReviews = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return reviews;

    return reviews.filter((review) => {
      const productName =
        review.product && typeof review.product === "object"
          ? review.product.name
          : "";
      const haystack = [
        review.authorName,
        review.authorEmail,
        productName,
        review.text,
        review.rating,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [reviews, search]);

  const handleDelete = async (reviewId) => {
    const ok = await confirm({
      title: "Удалить отзыв?",
      message: "Отзыв исчезнет у товара, а рейтинг будет пересчитан.",
      confirmText: "Удалить",
      cancelText: "Отмена",
      danger: true,
    });
    if (!ok) return;

    setDeletingId(reviewId);
    try {
      await reviewsApi.remove(reviewId);
      toast.success("Отзыв удалён");
      const nextPage =
        reviews.length === 1 && page > 1 ? Math.max(1, page - 1) : page;
      await loadReviews(nextPage);
    } catch (err) {
      toast.error(err.message || "Не удалось удалить отзыв");
    } finally {
      setDeletingId("");
    }
  };

  if (authLoading) return null;

  if (!canModerate) {
    return (
      <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
        <main style={{ padding: "64px 56px", maxWidth: 960, margin: "0 auto" }}>
          <h1 style={{ color: BRAND.ink }}>Нет доступа</h1>
          <p style={{ color: BRAND.mute }}>
            Страница доступна только модератору и администратору.
          </p>
          <Btn kind="primary" as={Link} href="/">
            На главную
          </Btn>
        </main>
      </div>
    );
  }

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1200,
          margin: "0 auto",
        }}
      >
        <Breadcrumb trail={["Главная", "Модерация", "Отзывы"]} />

        <div
          style={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 22,
          }}
        >
          <div>
            <Tag color={BRAND.blue} bg="#E5EDFE">
              {user.role}
            </Tag>
            <h1
              style={{
                margin: "8px 0 4px",
                color: BRAND.ink,
                fontSize: 38,
                fontWeight: 800,
              }}
            >
              Модерация отзывов
            </h1>
            <div style={{ color: BRAND.mute, fontSize: 14 }}>
              Всего отзывов: {total}
            </div>
          </div>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск по автору, товару или тексту…"
            style={{
              width: "min(360px, 100%)",
              padding: "13px 15px",
              borderRadius: 12,
              border: `1px solid ${BRAND.line}`,
              background: "#fff",
              fontFamily: "inherit",
              fontSize: 14,
              outline: "none",
            }}
          />
        </div>

        {error && (
          <div
            style={{
              background: BRAND.pinkSoft,
              color: BRAND.pink,
              borderRadius: 14,
              padding: 16,
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ color: BRAND.mute, padding: "32px 0" }}>
            Загружаем отзывы…
          </div>
        ) : visibleReviews.length === 0 ? (
          <div
            style={{
              background: "#fff",
              border: `1px solid ${BRAND.line}`,
              borderRadius: 18,
              padding: 36,
              color: BRAND.mute,
            }}
          >
            {search ? "По вашему запросу ничего не найдено." : "Отзывов пока нет."}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {visibleReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                deleting={deletingId === review.id}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              marginTop: 24,
            }}
          >
            <Btn
              kind="light"
              onClick={() => loadReviews(page - 1)}
              disabled={page <= 1 || loading}
            >
              Назад
            </Btn>
            <span style={{ color: BRAND.mute, fontSize: 14 }}>
              Страница {page} из {totalPages}
            </span>
            <Btn
              kind="light"
              onClick={() => loadReviews(page + 1)}
              disabled={page >= totalPages || loading}
            >
              Вперёд
            </Btn>
          </div>
        )}
      </main>
    </div>
  );
}
