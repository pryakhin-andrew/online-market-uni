"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Breadcrumb,
  SummaryRow,
  ProgressSteps,
  SectionCard,
  Field,
  RadioCard,
  Tag,
  formatPrice,
} from "../lib/designSystem";
import { useCart } from "@/app/lib/CartContext";
import { useAuth } from "@/app/lib/AuthContext";
import { useToast } from "@/app/lib/FeedbackContext";
import { useProducts } from "@/app/lib/ProductsContext";
import { getMaxPurchasableQuantity, isInStock } from "@/app/lib/stock";

function OrderSummaryItem({ item }) {
  const { product, quantity } = item;
  const price = Number(product?.price || 0);
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        padding: "12px 0",
        borderBottom: `1px dashed ${BRAND.line}`,
      }}
    >
      <div
        style={{
          width: 54,
          height: 54,
          background: BRAND.lineSoft,
          borderRadius: 10,
          padding: 6,
          position: "relative",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {product?.img ? (
          <img
            src={product.img}
            alt={product.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <Icon d={Icons.phone} size={32} stroke={BRAND.mute} />
        )}
        <span
          style={{
            position: "absolute",
            top: -6,
            right: -6,
            minWidth: 20,
            height: 20,
            background: BRAND.ink,
            color: "#fff",
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 800,
            display: "grid",
            placeItems: "center",
            padding: "0 6px",
            border: "2px solid #fff",
          }}
        >
          {quantity}
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: BRAND.ink,
            marginTop: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {product?.name}
        </div>
        {(product?.color || product?.size) && (
          <div style={{ fontSize: 11, color: BRAND.mute, marginTop: 2 }}>
            {[product?.color, product?.size].filter(Boolean).join(" · ")}
          </div>
        )}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: BRAND.ink,
          whiteSpace: "nowrap",
        }}
      >
        {formatPrice(price * quantity)} ₸
      </div>
    </div>
  );
}

const DELIVERY_OPTIONS = [
  {
    id: "courier",
    icon: Icons.truck,
    title: "Курьерская доставка",
    sub: "Завтра · 10:00–13:00",
    kicker: "Бесплатно",
    tag: "Рекомендуем",
  },
  {
    id: "pickup",
    icon: Icons.shop,
    title: "Самовывоз",
    sub: "Сегодня после 18:00 · 4 точки",
    kicker: "Бесплатно",
  },
  {
    id: "postamat",
    icon: Icons.pin,
    title: "Постамат",
    sub: "Завтра · ближайший за 600 м",
    kicker: "900 ₸",
  },
  {
    id: "express",
    icon: Icons.spark,
    title: "Доставка день-в-день",
    sub: "Сегодня до 22:00 · только Алматы",
    kicker: "2 500 ₸",
  },
];

const PAYMENT_OPTIONS = [
  {
    id: "card",
    icon: Icons.card,
    title: "Картой онлайн",
    sub: "Visa, Mastercard, МИР",
    kicker: "Безопасный платёж",
  },
  {
    id: "kaspi",
    icon: Icons.wallet,
    title: "Kaspi Pay",
    sub: "Оплата через приложение Kaspi.kz",
  },
  {
    id: "installment",
    icon: Icons.clock,
    title: "Рассрочка 0-0-12",
    sub: "12 платежей без переплат",
    tag: "Без %",
  },
  {
    id: "cash",
    icon: Icons.cash,
    title: "Наличными при получении",
    sub: "Курьеру или в пункте выдачи",
  },
];

const DELIVERY_FEE = {
  courier: 0,
  pickup: 0,
  postamat: 900,
  express: 2500,
};

export default function CheckoutPage() {
  const router = useRouter();
  const toast = useToast();
  const { user, loading: authLoading } = useAuth();
  const { cartItems, createOrder } = useCart();
  const { products } = useProducts();

  const [contactEditing, setContactEditing] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [delivery, setDelivery] = useState("courier");
  const [city, setCity] = useState("Алматы");
  const [street, setStreet] = useState("");
  const [apartment, setApartment] = useState("");
  const [entrance, setEntrance] = useState("");
  const [floor, setFloor] = useState("");
  const [intercom, setIntercom] = useState("");
  const [comment, setComment] = useState("");

  const [payment, setPayment] = useState("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const currentProductsById = new Map(products.map((product) => [product.id, product]));
  const checkoutItems = cartItems.map((item) => {
    const currentProduct = currentProductsById.get(item.product_id);
    return currentProduct
      ? { ...item, product: { ...item.product, ...currentProduct } }
      : item;
  });

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setSurname(user.surname || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/cart");
    }
  }, [authLoading, user, router]);

  const subtotal = useMemo(
    () =>
      checkoutItems.reduce(
        (s, item) => s + Number(item.product?.price || 0) * item.quantity,
        0
      ),
    [checkoutItems]
  );
  const discount = useMemo(
    () =>
      checkoutItems.reduce(
        (s, item) =>
          s +
          (Number(item.product?.oldPrice || item.product?.price || 0) -
            Number(item.product?.price || 0)) *
            item.quantity,
        0
      ),
    [checkoutItems]
  );
  const deliveryFee = DELIVERY_FEE[delivery] ?? 0;
  const bonus = checkoutItems.length > 0 ? 5000 : 0;
  const total = Math.max(0, subtotal + deliveryFee - bonus);

  const contactStatus = `${[name, surname].filter(Boolean).join(" ") || "—"} · ${
    phone || "—"
  } · ${email || "—"}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!phone || !email) {
      toast.error("Укажите телефон и email");
      return;
    }
    if (delivery === "courier" && !street) {
      toast.error("Укажите адрес доставки");
      return;
    }
    if (!agreed) {
      toast.error("Необходимо согласиться с условиями");
      return;
    }
    if (checkoutItems.length === 0) {
      toast.error("Корзина пуста");
      return;
    }
    if (checkoutItems.some((item) => !isInStock(item.product))) {
      const message = "В корзине есть товары, которых нет в наличии";
      setError(message);
      toast.error(message);
      return;
    }
    if (
      checkoutItems.some(
        (item) => item.quantity > getMaxPurchasableQuantity(item.product)
      )
    ) {
      const message = "Количество некоторых товаров превышает остаток";
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      await createOrder({ phone, email });
      toast.success("Заказ оформлен! Мы свяжемся с вами для подтверждения.");
      router.push("/orders");
    } catch (err) {
      toast.error(err.message || "Не удалось оформить заказ");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
        <main
          style={{
            padding: "64px 56px",
            textAlign: "center",
            color: BRAND.mute,
            maxWidth: 1440,
            margin: "0 auto",
          }}
        >
          <h2 style={{ color: BRAND.ink }}>
            Войдите в аккаунт, чтобы оформить заказ
          </h2>
        </main>
      </div>
    );
  }

  return (
    <div style={{ background: BRAND.bg, minHeight: "100vh" }}>
      <main
        style={{
          padding: "32px 56px 56px",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Breadcrumb trail={["Главная", "Корзина", "Оформление заказа"]} />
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
            Оформление заказа
          </h1>
          <div style={{ fontSize: 14, color: BRAND.mute }}>
            {checkoutItems.length}{" "}
            {checkoutItems.length === 1 ? "товар" : "товара"}
          </div>
        </div>

        <ProgressSteps current={2} />

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 400px",
              gap: 24,
              alignItems: "start",
            }}
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <SectionCard
                n="1"
                title="Контактные данные"
                status={!contactEditing ? contactStatus : null}
                done={!contactEditing && phone && email}
                active={contactEditing}
                edit={!contactEditing}
                onEdit={() => setContactEditing(true)}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  <Field
                    label="Имя"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Айдар"
                    autoComplete="given-name"
                  />
                  <Field
                    label="Фамилия"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    placeholder="Турсынов"
                    autoComplete="family-name"
                  />
                  <Field
                    label="Телефон"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 707 245 12 90"
                    type="tel"
                    autoComplete="tel"
                    required
                  />
                  <Field
                    label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@mail.kz"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </div>
                <div
                  style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}
                >
                  <Btn
                    kind="dark"
                    size="md"
                    onClick={() => setContactEditing(false)}
                  >
                    Сохранить
                  </Btn>
                </div>
              </SectionCard>

              <SectionCard n="2" title="Способ получения">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                    marginBottom: 20,
                  }}
                >
                  {DELIVERY_OPTIONS.map((opt) => (
                    <RadioCard
                      key={opt.id}
                      checked={delivery === opt.id}
                      onChange={() => setDelivery(opt.id)}
                      icon={opt.icon}
                      title={opt.title}
                      sub={opt.sub}
                      kicker={opt.kicker}
                      tag={opt.tag}
                    />
                  ))}
                </div>

                {(delivery === "courier" || delivery === "express") && (
                  <>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: BRAND.ink,
                        marginBottom: 12,
                      }}
                    >
                      Адрес доставки
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr 1fr",
                        gap: 12,
                      }}
                    >
                      <Field
                        label="Город"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Алматы"
                      />
                      <Field
                        label="Улица, дом"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="Достык, 16"
                      />
                      <Field
                        label="Квартира"
                        value={apartment}
                        onChange={(e) => setApartment(e.target.value)}
                        placeholder="42"
                      />
                      <Field
                        label="Подъезд"
                        value={entrance}
                        onChange={(e) => setEntrance(e.target.value)}
                        placeholder="2"
                      />
                      <Field
                        label="Этаж"
                        value={floor}
                        onChange={(e) => setFloor(e.target.value)}
                        placeholder="5"
                      />
                      <Field
                        label="Домофон"
                        value={intercom}
                        onChange={(e) => setIntercom(e.target.value)}
                        placeholder="42К"
                      />
                    </div>
                    <div style={{ marginTop: 16 }}>
                      <Field
                        wide
                        label="Комментарий курьеру (необязательно)"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Звонок не работает, постучите в дверь"
                      />
                    </div>
                  </>
                )}
              </SectionCard>

              <SectionCard n="3" title="Способ оплаты">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {PAYMENT_OPTIONS.map((opt) => (
                    <RadioCard
                      key={opt.id}
                      checked={payment === opt.id}
                      onChange={() => setPayment(opt.id)}
                      icon={opt.icon}
                      title={opt.title}
                      sub={opt.sub}
                      tag={opt.tag}
                    />
                  ))}
                </div>

                {payment === "card" && (
                  <div
                    style={{
                      marginTop: 16,
                      padding: 20,
                      borderRadius: 14,
                      background: BRAND.bg,
                      display: "grid",
                      gridTemplateColumns: "1fr 100px 100px",
                      gap: 12,
                    }}
                  >
                    <Field
                      label="Номер карты"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="•••• •••• •••• ••••"
                      autoComplete="cc-number"
                    />
                    <Field
                      label="Срок"
                      value={cardExp}
                      onChange={(e) => setCardExp(e.target.value)}
                      placeholder="MM / YY"
                      autoComplete="cc-exp"
                    />
                    <Field
                      label="CVC"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="•••"
                      autoComplete="cc-csc"
                    />
                  </div>
                )}
              </SectionCard>

              <label
                style={{
                  display: "flex",
                  gap: 12,
                  padding: "14px 16px",
                  borderRadius: 12,
                  background: "#fff",
                  border: `1px solid ${BRAND.line}`,
                  fontSize: 13,
                  color: BRAND.ink2,
                  alignItems: "start",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  style={{ marginTop: 3, accentColor: BRAND.pink }}
                />
                <span>
                  Согласен с{" "}
                  <span style={{ color: BRAND.pink, fontWeight: 700 }}>
                    Договором-офертой
                  </span>{" "}
                  и{" "}
                  <span style={{ color: BRAND.pink, fontWeight: 700 }}>
                    Политикой конфиденциальности
                  </span>{" "}
                  Гаджетариума.
                </span>
              </label>

              {error && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "#FFE6EE",
                    color: BRAND.pink,
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}
            </div>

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
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                  }}
                >
                  <h3
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      margin: 0,
                      color: BRAND.ink,
                    }}
                  >
                    Ваш заказ
                  </h3>
                  <span style={{ fontSize: 12, color: BRAND.mute }}>
                    {checkoutItems.reduce((s, i) => s + i.quantity, 0)} шт.
                  </span>
                </div>

                <div style={{ marginTop: 8 }}>
                  {checkoutItems.map((item) => (
                    <OrderSummaryItem key={item.id} item={item} />
                  ))}
                </div>

                <div style={{ marginTop: 12 }}>
                  <SummaryRow
                    label="Подытог"
                    value={`${formatPrice(subtotal)} ₸`}
                  />
                  {discount > 0 && (
                    <SummaryRow
                      label="Скидка"
                      value={`−${formatPrice(discount)} ₸`}
                      accent
                    />
                  )}
                  {bonus > 0 && (
                    <SummaryRow
                      label="Бонусы Гадж-Клуб"
                      value={`−${formatPrice(bonus)} ₸`}
                      accent
                    />
                  )}
                  <SummaryRow
                    label="Доставка"
                    value={
                      deliveryFee === 0
                        ? "Бесплатно"
                        : `${formatPrice(deliveryFee)} ₸`
                    }
                  />
                </div>

                <div
                  style={{
                    borderTop: `1px dashed ${BRAND.line}`,
                    marginTop: 12,
                  }}
                />
                <SummaryRow
                  label="К оплате"
                  value={`${formatPrice(total)} ₸`}
                  big
                />
                <div
                  style={{
                    fontSize: 12,
                    color: BRAND.mute,
                    textAlign: "right",
                  }}
                >
                  Включая НДС 12%
                </div>

                <Btn
                  kind="primary"
                  size="xl"
                  full
                  iconRight={Icons.arrow}
                  style={{ marginTop: 18 }}
                  type="submit"
                  disabled={
                    submitting ||
                    checkoutItems.length === 0 ||
                    checkoutItems.some((item) => !isInStock(item.product)) ||
                    checkoutItems.some(
                      (item) =>
                        item.quantity > getMaxPurchasableQuantity(item.product)
                    )
                  }
                >
                  {submitting ? "Оформляем…" : "Подтвердить и оплатить"}
                </Btn>

                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    background:
                      "linear-gradient(90deg, #FFF4F8, #FFEFE4)",
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: BRAND.pink,
                      color: "#fff",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon
                      d={Icons.star}
                      size={18}
                      stroke="#fff"
                      fill="#fff"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: BRAND.ink,
                      }}
                    >
                      + {formatPrice(Math.round(total * 0.05))} бонусов
                    </div>
                    <div style={{ fontSize: 11, color: BRAND.ink2 }}>
                      зачислим после получения заказа
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: "#fff",
                  borderRadius: 18,
                  padding: 18,
                  border: `1px solid ${BRAND.line}`,
                  display: "flex",
                  gap: 12,
                  alignItems: "start",
                }}
              >
                <Icon d={Icons.shield} size={22} stroke={BRAND.ok} />
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: BRAND.ink,
                    }}
                  >
                    Защищённый платёж
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: BRAND.mute,
                      marginTop: 2,
                      lineHeight: 1.5,
                    }}
                  >
                    3-D Secure, шифрование TLS 1.3. Деньги списываются после
                    подтверждения заказа.
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: BRAND.navy,
                  color: "#fff",
                  borderRadius: 18,
                  padding: 18,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "rgba(255,255,255,.1)",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon d={Icons.bell} size={20} stroke="#fff" />
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: 12,
                    color: "rgba(255,255,255,.85)",
                    lineHeight: 1.5,
                  }}
                >
                  Получите SMS и push, когда курьер выедет к вам
                </div>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
