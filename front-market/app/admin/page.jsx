"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import { normalizeProduct, productsApi } from "@/app/lib/api";
import { UploadButton } from "@/app/lib/uploadthing";
import {
  BRAND,
  Icon,
  Icons,
  Btn,
  Tag,
  Field,
  formatPrice,
} from "@/app/lib/designSystem";
import { useToast, useConfirm } from "@/app/lib/FeedbackContext";

const CATEGORIES = [
  { value: "phones", label: "Телефоны" },
  { value: "ipads", label: "Планшеты" },
  { value: "watches", label: "Часы" },
  { value: "drones", label: "Дроны" },
  { value: "other", label: "Прочее" },
];

const EMPTY = {
  name: "",
  price: "",
  quantity: "",
  description: "",
  category: "phones",
  color: "",
  optionsText: "",
  corpus: "",
  size: "",
  battery: "",
  tips: "",
  tagsText: "",
};

function FormSection({ title, hint, children }) {
  return (
    <section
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
      <div>
        <h3
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: BRAND.ink,
            margin: 0,
          }}
        >
          {title}
        </h3>
        {hint && (
          <div style={{ fontSize: 12, color: BRAND.mute, marginTop: 4 }}>
            {hint}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

export default function AdminPage() {
  const { user, token } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [imageAsset, setImageAsset] = useState(null);
  const [galleryAssets, setGalleryAssets] = useState([]);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const fetchProducts = () => {
    setLoading(true);
    productsApi
      .getAll({ limit: 50 })
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data ?? [];
        setProducts(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY);
    setImageAsset(null);
    setGalleryAssets([]);
  };

  const startEdit = (product) => {
    const normalized = normalizeProduct(product);
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      description: product.description || "",
      category: product.category || "phones",
      color: product.color || "",
      optionsText: Array.isArray(normalized.option)
        ? normalized.option.join(", ")
        : "",
      corpus: normalized.corpus || "",
      size: normalized.size || "",
      battery: normalized.battery || "",
      tips: normalized.tips || "",
      tagsText: (product.tags || [])
        .map((tag) => tag.name || tag)
        .join(", "),
    });
    setImageAsset(
      product.image?.url
        ? product.image
        : normalized.img
        ? { key: "", url: normalized.img }
        : null
    );
    setGalleryAssets(
      Array.isArray(product.images)
        ? product.images.map((img) => ({ key: img.key || "", url: img.url }))
        : []
    );
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Войдите в аккаунт");
      return;
    }
    if (!form.name || !form.price) {
      toast.error("Название и цена обязательны");
      return;
    }
    if (!imageAsset?.url && !editingId) {
      toast.error("Загрузите главное изображение");
      return;
    }

    const priceNum = Number(form.price);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Цена должна быть положительным числом");
      return;
    }
    const quantityNum =
      form.quantity === "" ? 0 : Number(form.quantity);
    if (Number.isNaN(quantityNum) || quantityNum < 0) {
      toast.error("Количество не может быть отрицательным");
      return;
    }

    setSubmitting(true);

    const optionList = form.optionsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const tagList = form.tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      description: form.description,
      price: priceNum,
      quantity: quantityNum,
      image: imageAsset || { key: "", url: "" },
      images: galleryAssets,
      category: form.category,
      color: form.color,
      option: optionList,
      corpus: form.corpus,
      size: form.size,
      battery: form.battery,
      tips: form.tips,
      tags: tagList,
    };

    try {
      if (editingId) {
        await productsApi.update(editingId, payload);
        toast.success("Товар обновлён");
      } else {
        await productsApi.create(payload);
        toast.success("Товар добавлен");
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      toast.error(err.message || "Не удалось сохранить");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId, productName) => {
    if (!token) return;
    const ok = await confirm({
      title: "Удалить товар?",
      message: productName
        ? `«${productName}» будет удалён без возможности восстановления.`
        : "Это действие нельзя отменить.",
      confirmText: "Удалить",
      cancelText: "Отмена",
      danger: true,
    });
    if (!ok) return;
    try {
      await productsApi.remove(productId);
      if (editingId === productId) resetForm();
      fetchProducts();
      toast.success("Товар удалён");
    } catch (err) {
      toast.error(err.message || "Не удалось удалить");
    }
  };

  const removeGalleryImage = (idx) => {
    setGalleryAssets((prev) => prev.filter((_, i) => i !== idx));
  };

  if (!user) {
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
        <h2 style={{ color: BRAND.ink }}>Войдите в аккаунт</h2>
        <p>Для доступа к панели администратора необходима авторизация.</p>
      </main>
    );
  }

  if (user.role !== "admin") {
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
        <h2 style={{ color: BRAND.ink }}>Недостаточно прав</h2>
        <p>Только администраторы могут управлять товарами.</p>
      </main>
    );
  }

  return (
    <main
      style={{
        padding: "32px 56px 56px",
        maxWidth: 1440,
        margin: "0 auto",
      }}
    >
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
        <div>
          <Tag color={BRAND.pink} bg={BRAND.pinkSoft}>
            Админ-панель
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
            {editingId ? "Редактирование товара" : "Добавление товара"}
          </h1>
          <div style={{ fontSize: 13, color: BRAND.mute, marginTop: 6 }}>
            {user.email}
          </div>
        </div>
        {editingId && (
          <Btn kind="light" icon={Icons.close} onClick={resetForm}>
            Создать новый
          </Btn>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 400px",
          gap: 24,
          alignItems: "start",
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <FormSection
            title="Основная информация"
            hint="Название, цена и количество — обязательные поля"
          >
            <Field
              label="Название *"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder="iPhone 15 Pro"
              required
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
              }}
            >
              <Field
                label="Цена, ₸ *"
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                placeholder="550000"
                type="number"
                required
              />
              <Field
                label="Количество *"
                value={form.quantity}
                onChange={(e) => setField("quantity", e.target.value)}
                placeholder="10"
                type="number"
                required
              />
              <label
                style={{ display: "flex", flexDirection: "column", gap: 6 }}
              >
                <span
                  style={{
                    fontSize: 12,
                    color: BRAND.mute,
                    fontWeight: 600,
                  }}
                >
                  Категория
                </span>
                <select
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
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
                    cursor: "pointer",
                  }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label
              style={{ display: "flex", flexDirection: "column", gap: 6 }}
            >
              <span
                style={{ fontSize: 12, color: BRAND.mute, fontWeight: 600 }}
              >
                Описание
              </span>
              <textarea
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Краткое описание товара, его особенности и преимущества…"
                rows={4}
                style={{
                  padding: "14px 16px",
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: 500,
                  background: "#fff",
                  border: `1.5px solid ${BRAND.line}`,
                  color: BRAND.ink,
                  outline: "none",
                  fontFamily: "inherit",
                  resize: "vertical",
                  lineHeight: 1.5,
                }}
              />
            </label>
            <Field
              label="Цвет"
              value={form.color}
              onChange={(e) => setField("color", e.target.value)}
              placeholder="Чёрный"
            />
            <Field
              label="Теги"
              value={form.tagsText}
              onChange={(e) => setField("tagsText", e.target.value)}
              placeholder="apple, flagship, sale"
              hint="Перечислите через запятую. Новые теги создаются автоматически."
            />
          </FormSection>

          <FormSection
            title="Характеристики"
            hint="Поля сохраняются в specs.* — отображаются в карточке товара"
          >
            <Field
              label="Опции"
              value={form.optionsText}
              onChange={(e) => setField("optionsText", e.target.value)}
              placeholder="128 GB, 256 GB, 512 GB"
              hint="Через запятую — будут сохранены как массив"
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              <Field
                label="Корпус"
                value={form.corpus}
                onChange={(e) => setField("corpus", e.target.value)}
                placeholder="Титан / Алюминий"
              />
              <Field
                label="Размер"
                value={form.size}
                onChange={(e) => setField("size", e.target.value)}
                placeholder="6.1″ / 44 мм"
              />
              <Field
                label="Аккумулятор"
                value={form.battery}
                onChange={(e) => setField("battery", e.target.value)}
                placeholder="до 18 часов"
              />
              <Field
                label="Дополнительно"
                value={form.tips}
                onChange={(e) => setField("tips", e.target.value)}
                placeholder="Ocean Blue, M2 chip…"
              />
            </div>
          </FormSection>

          <FormSection
            title="Главное изображение *"
            hint="Используется в каталоге и при превью. До 4 МБ."
          >
            {imageAsset?.url ? (
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  alignItems: "center",
                  padding: 16,
                  background: BRAND.bg,
                  borderRadius: 12,
                }}
              >
                <div
                  style={{
                    width: 120,
                    height: 120,
                    background: "#fff",
                    borderRadius: 10,
                    padding: 8,
                    display: "grid",
                    placeItems: "center",
                    overflow: "hidden",
                    border: `1px solid ${BRAND.line}`,
                  }}
                >
                  <img
                    src={imageAsset.url}
                    alt="preview"
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
                <Btn
                  kind="light"
                  size="sm"
                  icon={Icons.trash}
                  onClick={() => setImageAsset(null)}
                >
                  Удалить
                </Btn>
              </div>
            ) : (
              <UploadButton
                endpoint="productImageUploader"
                onClientUploadComplete={(res) => {
                  if (res && res[0]) {
                    setImageAsset({
                      key: res[0].key || "",
                      url: res[0].url || res[0].ufsUrl || "",
                    });
                  }
                }}
                onUploadError={(err) => {
                  showMessage(`Ошибка загрузки: ${err.message}`, "error");
                }}
              />
            )}
          </FormSection>

          <FormSection
            title="Галерея"
            hint="До 5 изображений. Показываются на странице товара."
          >
            {galleryAssets.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 1fr)",
                  gap: 8,
                }}
              >
                {galleryAssets.map((img, idx) => (
                  <div
                    key={img.key || idx}
                    style={{
                      position: "relative",
                      aspectRatio: "1",
                      background: "#fff",
                      borderRadius: 10,
                      padding: 8,
                      border: `1px solid ${BRAND.line}`,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={img.url}
                      alt={`gallery ${idx + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      aria-label="Удалить"
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        background: BRAND.ink,
                        color: "#fff",
                        border: "none",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Icon d={Icons.close} size={12} stroke="#fff" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {galleryAssets.length < 5 && (
              <UploadButton
                endpoint="productImageUploader"
                onClientUploadComplete={(res) => {
                  if (!res) return;
                  const fresh = res.map((r) => ({
                    key: r.key || "",
                    url: r.url || r.ufsUrl || "",
                  }));
                  setGalleryAssets((prev) =>
                    [...prev, ...fresh].slice(0, 5)
                  );
                }}
                onUploadError={(err) => {
                  showMessage(`Ошибка загрузки: ${err.message}`, "error");
                }}
              />
            )}
          </FormSection>

          <div style={{ display: "flex", gap: 12 }}>
            <Btn
              kind="primary"
              size="lg"
              type="submit"
              disabled={submitting}
              iconRight={Icons.arrow}
            >
              {submitting
                ? editingId
                  ? "Обновляем…"
                  : "Добавляем…"
                : editingId
                ? "Сохранить изменения"
                : "Добавить товар"}
            </Btn>
            {editingId && (
              <Btn kind="light" size="lg" onClick={resetForm}>
                Отмена
              </Btn>
            )}
          </div>
        </form>

        <aside
          style={{
            position: "sticky",
            top: 24,
            background: "#fff",
            borderRadius: 18,
            border: `1px solid ${BRAND.line}`,
            padding: 20,
            maxHeight: "calc(100vh - 48px)",
            overflow: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 16,
            }}
          >
            <h2
              style={{ fontSize: 18, fontWeight: 800, margin: 0 }}
            >
              Товары
            </h2>
            <span style={{ fontSize: 13, color: BRAND.mute }}>
              {products.length}
            </span>
          </div>

          {loading ? (
            <div style={{ color: BRAND.mute, padding: 24, textAlign: "center" }}>
              Загрузка…
            </div>
          ) : products.length === 0 ? (
            <div style={{ color: BRAND.mute, padding: 24, textAlign: "center" }}>
              Пока нет товаров
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {products.map((p) => {
                const normalized = normalizeProduct(p);
                const isEditing = editingId === p.id;
                return (
                  <div
                    key={p.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "60px 1fr auto",
                      gap: 12,
                      alignItems: "center",
                      padding: 12,
                      borderRadius: 12,
                      background: isEditing ? BRAND.pinkSoft : BRAND.bg,
                      border: `1px solid ${
                        isEditing ? BRAND.pink : BRAND.line
                      }`,
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        background: "#fff",
                        borderRadius: 10,
                        padding: 6,
                        display: "grid",
                        placeItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      {normalized.img ? (
                        <img
                          src={normalized.img}
                          alt={p.name}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                          }}
                        />
                      ) : (
                        <Icon
                          d={Icons.phone}
                          size={24}
                          stroke={BRAND.mute}
                        />
                      )}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: BRAND.ink,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.name}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: BRAND.mute,
                          marginTop: 2,
                        }}
                      >
                        {formatPrice(p.price)} ₸ · {p.category || "—"} ·{" "}
                        {p.quantity ?? 0} шт.
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        aria-label="Редактировать"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: "none",
                          background: "#fff",
                          color: BRAND.ink2,
                          cursor: "pointer",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.name)}
                        aria-label="Удалить"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: "none",
                          background: "#fff",
                          color: BRAND.pink,
                          cursor: "pointer",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        <Icon d={Icons.trash} size={14} stroke={BRAND.pink} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
