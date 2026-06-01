"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  Breadcrumb,
  formatPrice,
} from "../lib/designSystem";
import { useAuth } from "@/app/lib/AuthContext";
import { ordersApi } from "@/app/lib/api";

const STATUS_META = {
  new: { label: "Новый", color: BRAND.blue, bg: "#E5EDFE" },
  processing: { label: "В обработке", color: "#B27A00", bg: "#FFF6D6" },
  completed: { label: "Выполнен", color: BRAND.ok, bg: "#DEF6E2" },
  cancelled: { label: "Отменён", color: BRAND.pink, bg: BRAND.pinkSoft },
};

function StatusTag({ status }) {
  const meta = STATUS_META[status] || {
    label: status,
    color: BRAND.ink2,
    bg: BRAND.lineSoft,
  };
  return (
    <Tag color={meta.color} bg={meta.bg}>
      {meta.label}
    </Tag>
  );
}

function OrderCard({ order }) {
  const created = order.createdAt ? new Date(order.createdAt) : null;
  return (
    <article
      style={{
        background: "#fff",
        borderRadius: 18,
        border: `1px solid ${BRAND.line}`,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: BRAND.mute,
              textTransform: "uppercase",
              letterSpacing: ".06em",
              fontWeight: 700,
            }}
          >
            Заказ № {order.id?.slice(-8) || order.id}
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: BRAND.ink,
              marginTop: 4,
            }}
          >
            {formatPrice(order.total)} ₸
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <StatusTag status={order.status} />
          {created && (
            <span style={{ fontSize: 13, color: BRAND.mute }}>
              {created.toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          padding: "14px 0",
          borderTop: `1px dashed ${BRAND.line}`,
          borderBottom: `1px dashed ${BRAND.line}`,
          fontSize: 13,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              color: BRAND.mute,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".06em",
              marginBottom: 4,
            }}
          >
            Телефон
          </div>
          <div style={{ color: BRAND.ink, fontWeight: 600 }}>
            {order.contact?.phone || "—"}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11,
              color: BRAND.mute,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".06em",
              marginBottom: 4,
            }}
          >
            Email
          </div>
          <div style={{ color: BRAND.ink, fontWeight: 600 }}>
            {order.contact?.email || "—"}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(order.items || []).map((item, idx) => (
          <div
            key={item.product || idx}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 13,
              gap: 12,
            }}
          >
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: BRAND.lineSoft,
                  color: BRAND.ink2,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                {item.quantity}
              </span>
              <span style={{ color: BRAND.ink, fontWeight: 600 }}>
                {item.productName || item.product}
              </span>
            </div>
            <span style={{ color: BRAND.mute, fontWeight: 600 }}>
              {formatPrice(Number(item.price) * item.quantity)} ₸
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    ordersApi
      .getMine({ limit: 50 })
      .then((data) => setOrders(data.data || []))
      .catch((err) =>
        setError(err.message || "Не удалось загрузить заказы")
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (authLoading) return null;

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Breadcrumb trail={["Главная", "Мои заказы"]} />
        <h1
          style={{
            fontSize: 40,
            fontWeight: 800,
            margin: "0 0 24px",
            letterSpacing: "-.01em",
            color: BRAND.ink,
          }}
        >
          Мои заказы
          {orders.length > 0 && (
            <span
              style={{ color: BRAND.mute, fontWeight: 600, fontSize: 22 }}
            >
              {" "}
              · {orders.length}
            </span>
          )}
        </h1>

        {!user ? (
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              padding: 48,
              border: `1px solid ${BRAND.line}`,
              textAlign: "center",
              color: BRAND.mute,
            }}
          >
            <h2 style={{ color: BRAND.ink, marginBottom: 12 }}>
              Войдите в аккаунт
            </h2>
            <p style={{ marginBottom: 20 }}>
              Чтобы посмотреть историю заказов, войдите в свой аккаунт.
            </p>
            <Btn
              kind="primary"
              size="lg"
              onClick={() => router.push("/")}
            >
              На главную
            </Btn>
          </div>
        ) : loading ? (
          <div
            style={{
              padding: 48,
              textAlign: "center",
              color: BRAND.mute,
              background: "#fff",
              borderRadius: 18,
              border: `1px solid ${BRAND.line}`,
            }}
          >
            Загружаем заказы…
          </div>
        ) : error ? (
          <div
            style={{
              padding: 24,
              borderRadius: 14,
              background: "#FFE6EE",
              color: BRAND.pink,
              fontWeight: 700,
            }}
          >
            {error}
          </div>
        ) : orders.length === 0 ? (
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
            <Icon d={Icons.cart} size={48} stroke={BRAND.mute} />
            <h2
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: BRAND.ink,
                margin: "16px 0 8px",
              }}
            >
              Заказов пока нет
            </h2>
            <p style={{ marginBottom: 24 }}>
              Сделайте первый заказ — это просто и быстро.
            </p>
            <Btn
              kind="primary"
              size="lg"
              iconRight={Icons.arrow}
              onClick={() => router.push("/")}
            >
              К каталогу
            </Btn>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 16,
            }}
          >
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
