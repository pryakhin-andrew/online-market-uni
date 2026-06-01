"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Modal from "./Modal";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { useAuth } from "@/app/lib/AuthContext";
import { useCart } from "@/app/lib/CartContext";
import { useToast } from "@/app/lib/FeedbackContext";
import { useRealtime } from "@/app/lib/RealtimeContext";
import { BRAND, Icon, Icons, Badge } from "@/app/lib/designSystem";
import CallbackModal from "./CallbackModal";

const NAV = [
  { label: "Телефоны", href: "/phones", key: "phone" },
  { label: "Дроны", href: "/drones", key: "drone" },
  { label: "Планшеты", href: "/ipades", key: "tablet" },
  { label: "Часы", href: "/watches", key: "watch" },
];

function IconBtn({ icon, badge, highlight, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={{
        position: "relative",
        width: 40,
        height: 40,
        borderRadius: 10,
        background: highlight ? BRAND.pinkSoft : BRAND.bg,
        color: highlight ? BRAND.pink : BRAND.ink2,
        border: "none",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      <Icon d={icon} size={18} />
      {badge ? <Badge brand={highlight}>{badge}</Badge> : null}
    </button>
  );
}

export default function SiteHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const {
    onlineUsers,
    notifications,
    connected,
    canViewPanel,
    canViewOnlineUsers,
    canViewOrderNotifications,
    canViewReviewNotifications,
    clearNotifications,
  } = useRealtime();
  const toast = useToast();
  const [modalType, setModalType] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [realtimeOpen, setRealtimeOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [callbackOpen, setCallbackOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/catalog?search=${encodeURIComponent(q)}` : "/catalog");
  };

  return (
    <>
        <div
          style={{
            position: "relative",
            zIndex: 200,
            background: BRAND.navyDeep,
            color: "rgba(255,255,255,.65)",
            fontSize: 12,
            padding: "8px 56px",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            fontFamily: "Manrope, system-ui, sans-serif",
          }}
        >
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon d={Icons.pin} size={13} stroke="#fff" /> Алматы - Жандосова 55
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon d={Icons.clock} size={13} stroke="#fff" /> Ежедневно 10:00–22:00
            </span>
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <span>Точки самовывоза</span>
            <span>Программа лояльности</span>
            <span style={{ color: BRAND.pink, fontWeight: 700 }}>
              −15% на Apple Watch до 30 мая →
            </span>
          </div>
        </div>

      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "20px 56px",
          justifyContent: "center",
          background: "#fff",
          borderBottom: `1px solid ${BRAND.line}`,
          fontFamily: "Manrope, system-ui, sans-serif",
          flexWrap: "wrap",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center" }}>
          <Image
            src="/icons/logo.svg"
            alt="Гаджетариум"
            width={180}
            height={32}
            priority
          />
        </Link>

        <nav
          style={{
            display: "flex",
            gap: 28,
            fontSize: 14,
            fontWeight: 600,
            color: BRAND.ink2,
          }}
        >
          {NAV.map((n) => (
            <Link
              key={n.key}
              href={n.href}
              style={{ color: BRAND.ink2, textDecoration: "none" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <form
          onSubmit={handleSearch}
          style={{
            flex: 1,
            minWidth: 240,
            maxWidth: 420,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 16px",
            background: BRAND.bg,
            borderRadius: 12,
            border: "1px solid transparent",
          }}
        >
          <Icon d={Icons.search} size={18} stroke={BRAND.mute} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="iPhone, DJI, Apple Watch…"
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              flex: 1,
              fontSize: 14,
              color: BRAND.ink,
              fontFamily: "inherit",
              minWidth: 80,
            }}
          />
          <kbd
            style={{
              fontSize: 11,
              padding: "2px 7px",
              background: "#fff",
              borderRadius: 6,
              border: `1px solid ${BRAND.line}`,
              color: BRAND.mute,
              fontFamily: "inherit",
            }}
          >
            ⌘ K
          </kbd>
        </form>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            fontSize: 13,
            color: BRAND.ink2,
          }}
        >
          <Icon d={Icons.phone} size={16} stroke={BRAND.pink} />
          <a
            href="tel:+77172264555"
            style={{ fontWeight: 700, color: BRAND.ink, textDecoration: "none" }}
          >
            +7 7172 264 55 55
          </a>
          <button
            type="button"
            onClick={() => setCallbackOpen(true)}
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              border: "none",
              background: BRAND.pinkSoft,
              color: BRAND.pink,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Перезвоните мне
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, position: "relative" }}>
          {user ? (
            <>
              {canViewPanel && (
                <div style={{ position: "relative" }}>
                  <IconBtn
                    icon={Icons.bell}
                    badge={notifications.length > 0 ? notifications.length : null}
                    highlight={notifications.length > 0}
                    ariaLabel="Онлайн и уведомления"
                    onClick={() => {
                      setRealtimeOpen((value) => !value);
                      setUserMenuOpen(false);
                    }}
                  />
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: 4,
                      bottom: 4,
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: connected ? BRAND.ok : BRAND.mute,
                      border: "2px solid #fff",
                    }}
                  />
                  {realtimeOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: 48,
                        right: 0,
                        width: "min(340px, calc(100vw - 32px))",
                        background: "#fff",
                        border: `1px solid ${BRAND.line}`,
                        borderRadius: 14,
                        boxShadow: "0 18px 40px rgba(17,22,43,.12)",
                        padding: 14,
                        zIndex: 60,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          marginBottom: 12,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.ink }}>
                            Realtime
                          </div>
                          <div style={{ fontSize: 12, color: BRAND.mute }}>
                            {connected ? "Подключено" : "Нет соединения"} · роль{" "}
                            {user.role}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearNotifications}
                          style={miniActionStyle}
                        >
                          Очистить
                        </button>
                      </div>

                      {canViewOnlineUsers && (
                        <div style={panelSectionStyle}>
                          <div style={panelTitleStyle}>Онлайн · {onlineUsers.length}</div>
                          {onlineUsers.length === 0 ? (
                            <div style={panelEmptyStyle}>Нет активных пользователей</div>
                          ) : (
                            onlineUsers.map((onlineUser) => (
                              <div key={onlineUser.id} style={panelRowStyle}>
                                <span>{onlineUser.name || onlineUser.email}</span>
                                <small style={{ color: BRAND.mute }}>{onlineUser.role}</small>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {(canViewOrderNotifications || canViewReviewNotifications) && (
                        <div
                          style={{
                            ...panelSectionStyle,
                            borderTop: `1px solid ${BRAND.line}`,
                            paddingTop: 12,
                            marginTop: 12,
                          }}
                        >
                          <div style={panelTitleStyle}>
                            Уведомления
                            {canViewReviewNotifications
                              ? " · заказы и отзывы"
                              : " · только заказы"}
                          </div>
                          {notifications.length === 0 ? (
                            <div style={panelEmptyStyle}>Пока нет событий</div>
                          ) : (
                            notifications.map((notification) => (
                              <div key={notification.id} style={panelRowStyle}>
                                {notification.text}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div style={{ position: "relative" }}>
                <IconBtn
                  icon={Icons.user}
                  ariaLabel="Аккаунт"
                  onClick={() => {
                    setUserMenuOpen((v) => !v);
                    setRealtimeOpen(false);
                  }}
                />
                {userMenuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: 48,
                      right: 0,
                      minWidth: 200,
                      background: "#fff",
                      border: `1px solid ${BRAND.line}`,
                      borderRadius: 14,
                      boxShadow: "0 18px 40px rgba(17,22,43,.12)",
                      padding: 8,
                      zIndex: 50,
                    }}
                  >
                    <div
                      style={{
                        padding: "10px 12px",
                        fontSize: 13,
                        color: BRAND.mute,
                        borderBottom: `1px solid ${BRAND.line}`,
                        marginBottom: 4,
                      }}
                    >
                      {user.email}
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      style={menuItemStyle}
                    >
                      Профиль
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      style={menuItemStyle}
                    >
                      Мои заказы
                    </Link>
                    {(user.role === "admin" || user.role === "moderator") && (
                      <Link
                        href="/moderation/reviews"
                        onClick={() => setUserMenuOpen(false)}
                        style={menuItemStyle}
                      >
                        Модерация отзывов
                      </Link>
                    )}
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        style={menuItemStyle}
                      >
                        Админка
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                        setRealtimeOpen(false);
                        toast.info("Вы вышли из аккаунта");
                      }}
                      style={{ ...menuItemStyle, color: BRAND.pink }}
                    >
                      Выйти
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <IconBtn
              icon={Icons.user}
              ariaLabel="Войти"
              onClick={() => setModalType("login")}
            />
          )}
          <Link href="/cart" aria-label="Корзина">
            <IconBtn
              icon={Icons.cart}
              highlight
              badge={totalCount > 0 ? totalCount : null}
            />
          </Link>
        </div>
      </header>

      <CallbackModal
        open={callbackOpen}
        onClose={() => setCallbackOpen(false)}
      />

      <Modal isOpen={modalType === "login"} onClose={() => setModalType(null)}>
        <LoginForm
          onSwitchToRegister={() => setModalType("register")}
          onSuccess={() => {
            setModalType(null);
            toast.success("Вы вошли в аккаунт");
          }}
        />
      </Modal>
      <Modal isOpen={modalType === "register"} onClose={() => setModalType(null)}>
        <RegisterForm
          onSwitchToLogin={() => setModalType("login")}
          onSuccess={() => {
            setModalType(null);
            toast.success("Аккаунт создан — добро пожаловать!");
          }}
        />
      </Modal>
    </>
  );
}

const menuItemStyle = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "10px 12px",
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  color: BRAND.ink2,
  background: "transparent",
  border: "none",
  cursor: "pointer",
  textDecoration: "none",
  fontFamily: "inherit",
};

const miniActionStyle = {
  border: "none",
  background: "transparent",
  color: BRAND.pink,
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
};

const panelSectionStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

const panelTitleStyle = {
  fontSize: 12,
  fontWeight: 800,
  color: BRAND.ink2,
};

const panelRowStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
  padding: "9px 10px",
  borderRadius: 10,
  background: BRAND.bg,
  color: BRAND.ink2,
  fontSize: 13,
};

const panelEmptyStyle = {
  ...panelRowStyle,
  color: BRAND.mute,
};
