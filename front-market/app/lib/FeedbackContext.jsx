"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BRAND, Icon, Icons } from "./designSystem";

const FeedbackContext = createContext(null);

const TONE = {
  success: {
    color: BRAND.ok,
    bg: "#DEF6E2",
    icon: Icons.check,
    defaultTitle: "Готово",
  },
  error: {
    color: BRAND.pink,
    bg: "#FFE6EE",
    icon: Icons.alert,
    defaultTitle: "Ошибка",
  },
  info: {
    color: BRAND.blue,
    bg: "#E5EDFE",
    icon: Icons.info,
    defaultTitle: "Информация",
  },
};

export function FeedbackProvider({ children }) {
  const [notification, setNotification] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const resolveRef = useRef(null);

  const show = useCallback((type, message, options = {}) => {
    setNotification({
      id: Date.now() + Math.random(),
      type,
      title: options.title || TONE[type].defaultTitle,
      message,
      duration:
        options.duration ?? (type === "error" ? 5000 : 3000),
    });
  }, []);

  const toast = useMemo(
    () => ({
      success: (message, options) => show("success", message, options),
      error: (message, options) => show("error", message, options),
      info: (message, options) => show("info", message, options),
    }),
    [show]
  );

  const confirm = useCallback((opts = {}) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setConfirmState({
        title: opts.title || "Подтвердите действие",
        message: opts.message || "",
        confirmText: opts.confirmText || "Подтвердить",
        cancelText: opts.cancelText || "Отмена",
        danger: Boolean(opts.danger),
      });
    });
  }, []);

  const handleConfirm = (result) => {
    if (resolveRef.current) {
      resolveRef.current(result);
      resolveRef.current = null;
    }
    setConfirmState(null);
  };

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {notification && (
        <NotificationModal
          key={notification.id}
          notification={notification}
          onClose={() => setNotification(null)}
        />
      )}

      {confirmState && (
        <Overlay onClose={() => handleConfirm(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              background: "#fff",
              borderRadius: 18,
              padding: 28,
              width: "min(440px, 92vw)",
              boxShadow: "0 24px 60px rgba(17,22,43,.22)",
              border: `1px solid ${BRAND.line}`,
              fontFamily: "Manrope, system-ui, sans-serif",
            }}
          >
            <button
              type="button"
              onClick={() => handleConfirm(false)}
              aria-label="Закрыть"
              style={closeBtn}
            >
              <Icon d={Icons.close} size={16} stroke={BRAND.ink2} />
            </button>
            <h2
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: BRAND.ink,
                margin: "0 0 8px",
              }}
            >
              {confirmState.title}
            </h2>
            {confirmState.message && (
              <p
                style={{
                  fontSize: 14,
                  color: BRAND.mute,
                  margin: "0 0 24px",
                  lineHeight: 1.55,
                }}
              >
                {confirmState.message}
              </p>
            )}
            <div
              style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}
            >
              <button
                type="button"
                onClick={() => handleConfirm(false)}
                style={{
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: `1px solid ${BRAND.line}`,
                  background: "#fff",
                  color: BRAND.ink2,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {confirmState.cancelText}
              </button>
              <button
                type="button"
                onClick={() => handleConfirm(true)}
                style={{
                  padding: "12px 22px",
                  borderRadius: 12,
                  border: "none",
                  background: confirmState.danger ? BRAND.pink : BRAND.ink,
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {confirmState.confirmText}
              </button>
            </div>
          </div>
        </Overlay>
      )}
    </FeedbackContext.Provider>
  );
}

function Overlay({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(11,14,26,.55)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 9999,
        animation: "feedbackFade .2s ease",
      }}
    >
      {children}
      <style jsx>{`
        @keyframes feedbackFade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

function NotificationModal({ notification, onClose }) {
  const { type, title, message, duration } = notification;
  const tone = TONE[type] || TONE.info;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!duration) return undefined;
    const intervalMs = 50;
    const totalSteps = Math.max(1, Math.floor(duration / intervalMs));
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      setProgress(Math.max(0, 100 - (step / totalSteps) * 100));
      if (step >= totalSteps) {
        clearInterval(interval);
        onClose?.();
      }
    }, intervalMs);
    return () => clearInterval(interval);
  }, [duration, onClose]);

  return (
    <Overlay onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          background: "#fff",
          borderRadius: 18,
          padding: 28,
          width: "min(420px, 92vw)",
          boxShadow: "0 24px 60px rgba(17,22,43,.22)",
          border: `1px solid ${BRAND.line}`,
          textAlign: "center",
          fontFamily: "Manrope, system-ui, sans-serif",
          overflow: "hidden",
          animation: "feedbackPop .25s cubic-bezier(.2,.7,.3,1.2)",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            background: tone.bg,
            color: tone.color,
            display: "grid",
            placeItems: "center",
            margin: "0 auto 16px",
          }}
        >
          <Icon d={tone.icon} size={28} stroke={tone.color} sw={2.2} />
        </div>
        <h2
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: BRAND.ink,
            margin: "0 0 8px",
          }}
        >
          {title}
        </h2>
        {message && (
          <p
            style={{
              fontSize: 14,
              color: BRAND.mute,
              margin: "0 0 24px",
              lineHeight: 1.55,
            }}
          >
            {message}
          </p>
        )}
        <button
          type="button"
          onClick={onClose}
          style={{
            width: "100%",
            padding: "12px 18px",
            borderRadius: 12,
            border: "none",
            background: tone.color,
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Продолжить
        </button>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: BRAND.lineSoft,
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: tone.color,
              transition: "width 50ms linear",
            }}
          />
        </div>
        <style jsx>{`
          @keyframes feedbackPop {
            from {
              opacity: 0;
              transform: scale(0.96);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </div>
    </Overlay>
  );
}

const closeBtn = {
  position: "absolute",
  top: 14,
  right: 14,
  width: 32,
  height: 32,
  borderRadius: 8,
  border: "none",
  background: BRAND.bg,
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
};

export function useToast() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("useToast must be used within FeedbackProvider");
  return ctx.toast;
}

export function useConfirm() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("useConfirm must be used within FeedbackProvider");
  return ctx.confirm;
}
