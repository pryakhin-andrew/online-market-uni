"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { API_BASE } from "./api";
import { getToken } from "./token";
import { useAuth } from "./AuthContext";

const RealtimeContext = createContext(null);

function getWsUrl() {
  const base = process.env.NEXT_PUBLIC_WS_URL;
  if (base) return base;

  return API_BASE.replace(/^http/, "ws").replace(/\/api\/v1\/?$/, "/ws");
}

function getNotificationText(type, payload) {
  if (type === "order-created") {
    return `Новый заказ на ${payload.total} тг`;
  }

  if (type === "order-updated") {
    return `Статус заказа обновлен: ${payload.status}`;
  }

  if (type === "review-created") {
    return `Новый отзыв: ${payload.rating}/5`;
  }

  if (type === "review-updated") {
    return "Отзыв обновлен";
  }

  if (type === "review-deleted") {
    return "Отзыв удален";
  }

  return "Новое realtime событие";
}

function getRealtimeAccess(role) {
  return {
    canViewPanel: role === "admin" || role === "moderator",
    canViewOnlineUsers: role === "admin" || role === "moderator",
    canViewOrderNotifications: role === "admin" || role === "moderator",
    canViewReviewNotifications: role === "admin",
  };
}

function canReceiveNotification(type, access) {
  if (["order-created", "order-updated"].includes(type)) {
    return access.canViewOrderNotifications;
  }

  if (
    ["review-created", "review-updated", "review-deleted"].includes(type)
  ) {
    return access.canViewReviewNotifications;
  }

  return false;
}

export function RealtimeProvider({ children }) {
  const { token, user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected] = useState(false);
  const access = getRealtimeAccess(user?.role);

  useEffect(() => {
    const currentToken = token || getToken();

    if (!currentToken) {
      const resetId = window.setTimeout(() => {
        setOnlineUsers([]);
        setConnected(false);
      }, 0);

      return () => window.clearTimeout(resetId);
    }

    const socket = new WebSocket(
      `${getWsUrl()}?token=${encodeURIComponent(currentToken)}`
    );

    socket.onopen = () => setConnected(true);
    socket.onclose = () => setConnected(false);
    socket.onerror = () => setConnected(false);
    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === "online-users") {
          if (access.canViewOnlineUsers) {
            setOnlineUsers(message.payload?.users || []);
          }
          return;
        }

        if (canReceiveNotification(message.type, access)) {
          setNotifications((prev) => [
            {
              id: `${message.type}-${Date.now()}`,
              type: message.type,
              text: getNotificationText(message.type, message.payload || {}),
              payload: message.payload || {},
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ].slice(0, 5));
        }
      } catch {}
    };

    return () => socket.close();
  }, [token, user?.role]);

  useEffect(() => {
    if (!access.canViewPanel) {
      setOnlineUsers([]);
      setNotifications([]);
    }
  }, [user?.role]);

  const value = useMemo(
    () => ({
      onlineUsers,
      notifications,
      connected,
      ...access,
      clearNotifications: () => setNotifications([]),
    }),
    [onlineUsers, notifications, connected, user?.role]
  );

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) throw new Error("useRealtime must be used within RealtimeProvider");
  return context;
}
