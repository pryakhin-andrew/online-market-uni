"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Breadcrumb,
  SummaryRow,
  ProgressSteps,
  formatPrice,
} from "../lib/designSystem";
import { useCart } from "@/app/lib/CartContext";
import { useAuth } from "@/app/lib/AuthContext";
import { useToast, useConfirm } from "@/app/lib/FeedbackContext";
import { useProducts } from "@/app/lib/ProductsContext";
import {
  getAvailableQuantity,
  getMaxPurchasableQuantity,
  isInStock,
} from "@/app/lib/stock";

function CartLine({ item, onInc, onDec, onRemove }) {
  const { product, quantity } = item;
  const price = Number(product?.price || 0);
  const oldPrice = product?.oldPrice ? Number(product.oldPrice) : null;
  const specs = [
    ["Цвет", product?.color || product?.tips],
    ["Размер", product?.size],
    ["Корпус", product?.corpus],
  ].filter(([, v]) => Boolean(v));
  const availableQuantity = getAvailableQuantity(product);
  const inStock = isInStock(product);
  const maxQuantity = getMaxPurchasableQuantity(product);
  const canIncrease = inStock && quantity < maxQuantity;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "120px 1fr auto auto auto",
        gap: 20,
        alignItems: "center",
        padding: 20,
        background: "#fff",
        borderRadius: 16,
        border: `1px solid ${BRAND.line}`,
      }}
    >
      <div
        style={{
          height: 110,
          background: BRAND.lineSoft,
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
          padding: 8,
          overflow: "hidden",
        }}
      >
        {product?.img ? (
          <img
            src={product.img}
            alt={product.name}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
          />
        ) : (
          <Icon d={Icons.phone} size={48} stroke={BRAND.mute} />
        )}
      </div>
      <div>
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: inStock ? BRAND.ok : BRAND.pink,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                background: inStock ? BRAND.ok : BRAND.pink,
              }}
            />
            {inStock
              ? availableQuantity === null
                ? "В наличии"
                : `В наличии ${availableQuantity} шт.`
              : "Нет в наличии"}
          </span>
        </div>
        <h3
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: BRAND.ink,
            margin: "0 0 8px",
          }}
        >
          {product?.name}
        </h3>
        {specs.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 14,
              fontSize: 12,
              color: BRAND.mute,
              flexWrap: "wrap",
            }}
          >
            {specs.map(([k, v], i) => (
              <span key={i}>
                <span style={{ color: BRAND.mute }}>{k}: </span>
                <span style={{ color: BRAND.ink, fontWeight: 600 }}>{v}</span>
              </span>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <button
            type="button"
            onClick={onRemove}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              gap: 6,
              alignItems: "center",
              fontSize: 12,
              color: BRAND.mute,
              fontFamily: "inherit",
              padding: 0,
            }}
          >
            <Icon d={Icons.trash} size={14} /> Удалить
          </button>
        </div>
      </div>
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
          onClick={onDec}
          disabled={quantity <= 1}
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: "none",
            background: "#fff",
            cursor: quantity <= 1 ? "not-allowed" : "pointer",
            display: "grid",
            placeItems: "center",
            color: BRAND.ink2,
            opacity: quantity <= 1 ? 0.5 : 1,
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
            color: BRAND.ink,
          }}
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={onInc}
          disabled={!canIncrease}
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: "none",
            background: "#fff",
            cursor: canIncrease ? "pointer" : "not-allowed",
            display: "grid",
            placeItems: "center",
            color: BRAND.ink2,
            opacity: canIncrease ? 1 : 0.5,
          }}
          aria-label="Увеличить"
        >
          <Icon d={Icons.plus} size={14} />
        </button>
      </div>

      <div style={{ textAlign: "right", minWidth: 140 }}>
        {oldPrice && (
          <div
            style={{
              fontSize: 12,
              color: BRAND.mute,
              textDecoration: "line-through",
            }}
          >
            {formatPrice(oldPrice * quantity)} ₸
          </div>
        )}
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: BRAND.ink,
            whiteSpace: "nowrap",
          }}
        >
          {formatPrice(price * quantity)}{" "}
          <span style={{ fontSize: 14, color: BRAND.mute, fontWeight: 600 }}>
            ₸
          </span>
        </div>
        {quantity > 1 && (
          <div style={{ fontSize: 11, color: BRAND.mute, marginTop: 2 }}>
            {formatPrice(price)} ₸ × {quantity}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: BRAND.bg,
          border: "none",
          cursor: "pointer",
          color: BRAND.mute,
          display: "grid",
          placeItems: "center",
        }}
        aria-label="Удалить"
      >
        <Icon d={Icons.close} size={16} />
      </button>
    </div>
  );
}

function CartSummary({ items, onCheckout, canCheckout, hint }) {
  const subtotal = items.reduce(
    (s, item) => s + Number(item.product?.price || 0) * item.quantity,
    0
  );
  const oldSubtotal = items.reduce(
    (s, item) =>
      s +
      Number(item.product?.oldPrice || item.product?.price || 0) * item.quantity,
    0
  );
  const discount = Math.max(0, oldSubtotal - subtotal);
  const delivery = 0;
  const bonus = items.length > 0 ? 5000 : 0;
  const total = Math.max(0, subtotal + delivery - bonus);

  return (
    <div
      style={{
        position: "sticky",
        top: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 18,
          padding: 24,
          border: `1px solid ${BRAND.line}`,
        }}
      >
        <h3
          style={{
            fontSize: 20,
            fontWeight: 800,
            margin: "0 0 16px",
            color: BRAND.ink,
          }}
        >
          Ваш заказ
        </h3>
        <SummaryRow
          label={`Товары (${items.reduce((s, i) => s + i.quantity, 0)} шт.)`}
          value={`${formatPrice(subtotal)} ₸`}
        />
        {discount > 0 && (
          <SummaryRow
            label="Скидка"
            value={`−${formatPrice(discount)} ₸`}
            accent
          />
        )}
        <SummaryRow
          label="Доставка"
          value={delivery === 0 ? "Бесплатно" : `${formatPrice(delivery)} ₸`}
        />
        {bonus > 0 && (
          <SummaryRow
            label="Бонусами Гадж-Клуб"
            value={`−${formatPrice(bonus)} ₸`}
          />
        )}
        <div
          style={{
            borderTop: `1px dashed ${BRAND.line}`,
            marginTop: 12,
          }}
        />
        <SummaryRow label="Итого" value={`${formatPrice(total)} ₸`} big />
        <div
          style={{
            fontSize: 12,
            color: BRAND.mute,
            marginTop: 4,
            textAlign: "right",
          }}
        >
          или {formatPrice(Math.round(total / 12))} ₸/мес в рассрочку 0-0-12
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
          <input
            placeholder="Промокод"
            style={{
              flex: 1,
              padding: "12px 14px",
              borderRadius: 10,
              border: `1px solid ${BRAND.line}`,
              fontSize: 13,
              fontFamily: "inherit",
              outline: "none",
            }}
          />
          <Btn kind="dark" size="md">
            Применить
          </Btn>
        </div>

        <Btn
          kind="primary"
          size="xl"
          full
          iconRight={Icons.arrow}
          style={{ marginTop: 16 }}
          onClick={onCheckout}
          disabled={!canCheckout}
        >
          Перейти к оформлению
        </Btn>

        {hint && (
          <div
            style={{
              marginTop: 10,
              fontSize: 12,
              color: BRAND.pink,
              textAlign: "center",
              fontWeight: 600,
            }}
          >
            {hint}
          </div>
        )}

        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 14,
            fontSize: 12,
            color: BRAND.mute,
            alignItems: "start",
          }}
        >
          <Icon d={Icons.lock} size={16} stroke={BRAND.mute} />
          <span>
            Безопасная оплата · Возврат в течение 14 дней без объяснения причин
          </span>
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 18,
          padding: 20,
          border: `1px solid ${BRAND.line}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: BRAND.pinkSoft,
              color: BRAND.pink,
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon d={Icons.truck} size={20} stroke={BRAND.pink} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: BRAND.ink }}>
              Бесплатная доставка
            </div>
            <div style={{ fontSize: 12, color: BRAND.mute }}>
              Завтра, 10:00–13:00
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 18,
          padding: 20,
          border: `1px solid ${BRAND.line}`,
        }}
      >
        <div
          style={{
            fontSize: 12,
            color: BRAND.mute,
            marginBottom: 12,
            fontWeight: 600,
          }}
        >
          Принимаем к оплате
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["VISA", "MC", "KaspiPay", "HalykBank", "Cash", "Рассрочка"].map(
            (m) => (
              <span
                key={m}
                style={{
                  padding: "6px 10px",
                  background: BRAND.bg,
                  borderRadius: 8,
                  fontSize: 11,
                  fontWeight: 700,
                  color: BRAND.ink2,
                  letterSpacing: ".02em",
                }}
              >
                {m}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const {
    cartItems,
    deleteCartItem,
    updateQuantity,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const { products } = useProducts();
  const [loginHint, setLoginHint] = useState(false);
  const currentProductsById = new Map(products.map((product) => [product.id, product]));
  const items = cartItems.map((item) => {
    const currentProduct = currentProductsById.get(item.product_id);
    return currentProduct
      ? { ...item, product: { ...item.product, ...currentProduct } }
      : item;
  });

  const handleCheckout = () => {
    if (!user) {
      setLoginHint(true);
      toast.info("Войдите в аккаунт, чтобы оформить заказ");
      return;
    }
    router.push("/checkout");
  };

  const handleClearCart = async () => {
    const ok = await confirm({
      title: "Очистить корзину?",
      message: "Все товары будут удалены из корзины.",
      confirmText: "Очистить",
      cancelText: "Оставить",
      danger: true,
    });
    if (ok) {
      clearCart();
      toast.info("Корзина очищена");
    }
  };

  const hasItems = items.length > 0;
  const hasUnavailableItems = items.some((item) => !isInStock(item.product));
  const hasTooManyItems = items.some(
    (item) => item.quantity > getMaxPurchasableQuantity(item.product)
  );
  const stockHint = hasUnavailableItems
    ? "Удалите товары, которых нет в наличии"
    : hasTooManyItems
      ? "Уменьшите количество до доступного остатка"
      : loginHint
        ? "Войдите в аккаунт, чтобы оформить заказ"
        : "";

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Breadcrumb trail={["Главная", "Каталог", "Корзина"]} />
        <div
          style={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
            marginBottom: 24,
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <h1
            style={{
              fontSize: 40,
              fontWeight: 800,
              margin: 0,
              letterSpacing: "-.01em",
              color: BRAND.ink,
            }}
          >
            Корзина{" "}
            <span
              style={{ color: BRAND.mute, fontWeight: 600, fontSize: 24 }}
            >
              · {items.length} товара
            </span>
          </h1>
          {hasItems && (
            <div style={{ display: "flex", gap: 12 }}>
              <Btn kind="light" icon={Icons.trash} onClick={handleClearCart}>
                Очистить
              </Btn>
            </div>
          )}
        </div>

        <ProgressSteps current={1} />

        {!hasItems ? (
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
              Корзина пуста
            </h2>
            <p style={{ marginBottom: 24 }}>
              Добавьте товары из каталога, чтобы оформить заказ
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
              gridTemplateColumns: "1fr 400px",
              gap: 24,
              alignItems: "start",
            }}
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              {items.map((item) => (
                <CartLine
                  key={item.id}
                  item={item}
                  onInc={() => updateQuantity(item.id, item.quantity + 1)}
                  onDec={() => updateQuantity(item.id, item.quantity - 1)}
                  onRemove={() => deleteCartItem(item.id)}
                />
              ))}

              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  border: `1px dashed ${BRAND.pink}`,
                  background: BRAND.pinkSoft,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: BRAND.pink,
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon d={Icons.spark} size={20} stroke="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: BRAND.ink,
                    }}
                  >
                    Добавьте ещё 50 000 ₸ — получите подарок
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: BRAND.ink2,
                      marginTop: 2,
                    }}
                  >
                    Чехол MagSafe или защитное стекло в подарок к покупке
                  </div>
                </div>
              </div>
            </div>

            <CartSummary
              items={items}
              onCheckout={handleCheckout}
              canCheckout={hasItems && !hasUnavailableItems && !hasTooManyItems}
              hint={stockHint}
            />
          </div>
        )}
      </main>
    </div>
  );
}
