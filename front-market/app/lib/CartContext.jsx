"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ordersApi } from "./api";
import { getMaxPurchasableQuantity } from "./stock";

const CartContext = createContext(null);

const CART_KEY = "gadgetarium_cart";

function loadFromStorage(key, fallback) {
  if (typeof window === "undefined" || !key) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  if (typeof window === "undefined" || !key) return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setCartItems(loadFromStorage(CART_KEY, []));
      setHydrated(true);
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (hydrated) saveToStorage(CART_KEY, cartItems);
  }, [cartItems, hydrated]);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems((prev) => {
      const maxQuantity = getMaxPurchasableQuantity(product);
      if (maxQuantity < 1) return prev;

      const requestedQuantity = Math.min(
        Math.max(1, Number(quantity) || 1),
        maxQuantity
      );
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + requestedQuantity, maxQuantity),
                product: { ...item.product, quantity: product.quantity },
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: Date.now(),
          product_id: product.id,
          quantity: requestedQuantity,
          product: {
            id: product.id,
            name: product.name,
            image: product.image,
            img: product.image?.url || product.img || "",
            price: product.price,
            color: product.color || "",
            size: product.size || "",
            corpus: product.corpus || "",
            tips: product.tips || "",
            quantity: product.quantity,
          },
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.product_id !== productId));
  }, []);

  const deleteCartItem = useCallback((itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId, newQuantity) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId &&
        newQuantity >= 1 &&
        newQuantity <= getMaxPurchasableQuantity(item.product)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  }, []);

  const isInCart = useCallback(
    (productId) => cartItems.some((item) => item.product_id === productId),
    [cartItems]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totalCount = cartItems.length;

  const totalPrice = cartItems.reduce((sum, item) => {
    const price = parseFloat(item.product?.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  const createOrder = useCallback(
    async (contactData) => {
      const response = await ordersApi.create({
        contact: {
          phone: contactData.phone,
          email: contactData.email,
        },
        items: cartItems.map((item) => ({
          productId: item.product_id,
          quantity: item.quantity,
        })),
      });
      clearCart();
      return response.data;
    },
    [cartItems, clearCart]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        deleteCartItem,
        updateQuantity,
        isInCart,
        clearCart,
        totalCount,
        totalPrice,
        createOrder,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
