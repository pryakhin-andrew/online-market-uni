"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import CartIcon from "./CartIcon";
import Modal from "./Modal";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { useAuth } from "@/app/lib/AuthContext";
import { useRealtime } from "@/app/lib/RealtimeContext";
import "@/app/lib/fontawesome";

export default function Navbar() {
  const { user, logout } = useAuth();
  const {
    onlineUsers,
    notifications,
    connected,
    canViewPanel,
    canViewReviewNotifications,
    clearNotifications,
  } = useRealtime();
  const [burgerOpen, setBurgerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [realtimeOpen, setRealtimeOpen] = useState(false);

  const closeBurger = () => setBurgerOpen(false);

  return (
    <header className="header">
      <div className="container">
        <div className="header_wrapper">
          <div className="header_loga">
            <Link href="/">
              <Image
                src="/icons/logo.svg"
                alt="Гаджетариум"
                width={207}
                height={35}
              />
            </Link>
          </div>
          <div
            className={`header_nav${burgerOpen ? " header_nav_active" : ""}`}
          >
            <nav className="nav">
              <Link href="/phones" onClick={closeBurger}>
                Телефоны
              </Link>
              <Link href="/ipades" onClick={closeBurger}>
                Планшеты
              </Link>
              <Link href="/watches" onClick={closeBurger}>
                Часы
              </Link>
              <Link href="/drones" onClick={closeBurger}>
                Дроны
              </Link>
              {burgerOpen && (
                <>
                  <a onClick={() => setDialogOpen(true)}>Заказать звонок</a>
                  <Link href="/cart" onClick={closeBurger}>
                    Корзина
                  </Link>
                </>
              )}
            </nav>
          </div>
          <div className="header_tel">
            {user ? (
              <>
                <span style={{ marginRight: "10px" }}>
                  {user.name || user.email}
                </span>
                <Link href="/profile" style={{ marginRight: "10px" }}>
                  Профиль
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin" style={{ marginRight: "10px" }}>
                    Админка
                  </Link>
                )}
                {(user.role === "admin" || user.role === "moderator") && (
                  <Link href="/moderation/reviews" style={{ marginRight: "10px" }}>
                    Модерация отзывов
                  </Link>
                )}
                {canViewPanel && (
                  <button
                    type="button"
                    className="realtime-trigger"
                    onClick={() => setRealtimeOpen((value) => !value)}
                    title="Онлайн и уведомления"
                  >
                    {connected ? "●" : "○"} {onlineUsers.length}
                    {notifications.length > 0 && (
                      <span className="realtime-badge">{notifications.length}</span>
                    )}
                  </button>
                )}
                <a
                  onClick={() => { logout(); setModalType(null); setRealtimeOpen(false); }}
                  style={{ cursor: "pointer", textDecoration: "underline" }}
                >
                  Выйти
                </a>
              </>
            ) : (
              <a onClick={() => setModalType("login")} style={{ cursor: "pointer" }}>
                Войти
              </a>
            )}
          </div>

          {user && canViewPanel && realtimeOpen && (
            <div className="realtime-panel">
              <div className="realtime-panel__head">
                <span>Онлайн</span>
                <button type="button" onClick={clearNotifications}>
                  Очистить
                </button>
              </div>
              <div className="realtime-users">
                {onlineUsers.length === 0 ? (
                  <div className="realtime-empty">Нет активных пользователей</div>
                ) : (
                  onlineUsers.map((onlineUser) => (
                    <div key={onlineUser.id} className="realtime-user">
                      <span>{onlineUser.name || onlineUser.email}</span>
                      <small>{onlineUser.role}</small>
                    </div>
                  ))
                )}
              </div>
              <div className="realtime-notifications">
                <span>
                  Уведомления · {canViewReviewNotifications ? "заказы и отзывы" : "только заказы"}
                </span>
                {notifications.length === 0 ? (
                  <div className="realtime-empty">Пока нет событий</div>
                ) : (
                  notifications.map((notification) => (
                    <div key={notification.id} className="realtime-note">
                      {notification.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <CartIcon />

          <div
            onClick={() => setBurgerOpen(!burgerOpen)}
            className={`burger${burgerOpen ? " burger_active" : ""}`}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        {dialogOpen && (
          <main className="modal">
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                background: "rgba(0,0,0,0.5)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 999,
              }}
              onClick={() => setDialogOpen(false)}
            >
              <div
                className="modal__content"
                onClick={(e) => e.stopPropagation()}
              >
                <form action="#">
                  <div
                    className="modal__close"
                    onClick={() => setDialogOpen(false)}
                  >
                    &times;
                  </div>
                  <div className="modal__title">
                    Мы свяжемся с вами как можно быстрее!
                  </div>
                  <input
                    required
                    placeholder="Ваше имя"
                    name="name"
                    type="text"
                    className="modal__input"
                  />
                  <input
                    required
                    placeholder="Ваш номер телефона"
                    name="phone"
                    type="tel"
                    className="modal__input"
                  />
                  <button className="modal_btn" type="button">
                    Перезвоните мне
                  </button>
                </form>
              </div>
            </div>
          </main>
        )}

        <Modal
          isOpen={modalType === "login"}
          onClose={() => setModalType(null)}
        >
          <LoginForm
            onSwitchToRegister={() => setModalType("register")}
            onSuccess={() => setModalType("login-success")}
          />
        </Modal>

        <Modal
          isOpen={modalType === "register"}
          onClose={() => setModalType(null)}
        >
          <RegisterForm
            onSwitchToLogin={() => setModalType("login")}
            onSuccess={() => setModalType("register-success")}
          />
        </Modal>

        <Modal
          isOpen={modalType === "login-success"}
          onClose={() => setModalType(null)}
        >
          <div className="form">
            <div className="form_title">
              <span className="title-success">
                Авторизация прошла успешно!
              </span>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={modalType === "register-success"}
          onClose={() => setModalType(null)}
        >
          <div className="form">
            <div className="form_title">
              <span className="title-success">
                Регистрация прошла успешно!
              </span>
            </div>
          </div>
        </Modal>
      </div>
    </header>
  );
}
