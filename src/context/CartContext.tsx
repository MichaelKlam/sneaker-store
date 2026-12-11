"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { CartItem } from "@/lib/cart-types";

type CartContextType = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  updateSize: (productId: string, oldSize: string, newSize: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotalPrice: number;
  totalPrice: number;
  discountAmount: number;
  promoCode: string;
  applyPromo: (code: string) => { success: boolean; message?: string };
  removePromo: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isReady: boolean;
};

const CartContext = createContext<CartContextType | null>(null);
const CART_STORAGE_KEY = "sneaker-store-cart";
const PROMO_STORAGE_KEY = "sneaker-store-promo";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string>("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [discountFixed, setDiscountFixed] = useState<number>(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setItems(JSON.parse(savedCart));
      const savedPromo = localStorage.getItem(PROMO_STORAGE_KEY);
      if (savedPromo) {
        const { code, percent, fixed } = JSON.parse(savedPromo);
        setPromoCode(code);
        setDiscountPercent(percent || 0);
        setDiscountFixed(fixed || 0);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (isReady) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, isReady]);

  useEffect(() => {
    if (isReady) {
      if (promoCode) {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify({ code: promoCode, percent: discountPercent, fixed: discountFixed }));
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    }
  }, [promoCode, discountPercent, discountFixed, isReady]);

  const addItem = useCallback((item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === item.productId && i.size === item.size);
      if (idx > -1) {
        return prev.map((ci, i) => i === idx ? { ...ci, quantity: ci.quantity + (item.quantity || 1) } : ci);
      }
      return [...prev, { ...item, quantity: item.quantity || 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const removeItem = useCallback((productId: string, size: string) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const updateQuantity = useCallback((productId: string, size: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(productId, size);
      return;
    }
    setItems((prev) => prev.map((i) => i.productId === productId && i.size === size ? { ...i, quantity } : i));
  }, [removeItem]);

  const updateSize = useCallback((productId: string, oldSize: string, newSize: string) => {
    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.productId === productId && i.size === newSize);
      const target = prev.find((i) => i.productId === productId && i.size === oldSize);
      if (!target) return prev;
      if (existingIdx > -1) {
        return prev
          .map((i, idx) => idx === existingIdx ? { ...i, quantity: i.quantity + target.quantity } : i)
          .filter((i) => !(i.productId === productId && i.size === oldSize));
      }
      return prev.map((i) => i.productId === productId && i.size === oldSize ? { ...i, size: newSize } : i);
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode("");
    setDiscountPercent(0);
    setDiscountFixed(0);
    localStorage.removeItem(PROMO_STORAGE_KEY);
  }, []);

  const applyPromo = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === "KLIMOV10") {
      setPromoCode("KLIMOV10");
      setDiscountPercent(10);
      setDiscountFixed(0);
      return { success: true };
    } else if (clean === "SNEAKER500") {
      setPromoCode("SNEAKER500");
      setDiscountPercent(0);
      setDiscountFixed(500);
      return { success: true };
    }
    return { success: false, message: "Invalid promo code" };
  }, []);

  const removePromo = useCallback(() => {
    setPromoCode("");
    setDiscountPercent(0);
    setDiscountFixed(0);
    localStorage.removeItem(PROMO_STORAGE_KEY);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discountAmount = 0;
  if (discountPercent > 0) {
    discountAmount = Math.round((subtotalPrice * discountPercent) / 100);
  } else if (discountFixed > 0) {
    discountAmount = Math.min(subtotalPrice, discountFixed);
  }

  const totalPrice = Math.max(0, subtotalPrice - discountAmount);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, updateSize, clearCart, totalItems, subtotalPrice, totalPrice, discountAmount, promoCode, applyPromo, removePromo, isCartOpen, setIsCartOpen, isReady }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
