"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { CompareItem } from "@/lib/compare-types";

type CompareContextType = {
  items: CompareItem[];
  addItem: (item: CompareItem) => void;
  removeItem: (productId: string) => void;
  toggleItem: (item: CompareItem) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
  totalItems: number;
  isReady: boolean;
};

const CompareContext = createContext<CompareContextType | null>(null);

const COMPARE_STORAGE_KEY = "sneaker-store-compare";

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COMPARE_STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load compare list", e);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isReady]);

  const addItem = useCallback((item: CompareItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.productId === item.productId)) {
        return prev;
      }
      // Максимум 4 товара для сравнения
      if (prev.length >= 4) {
        return [...prev.slice(1), item];
      }
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const toggleItem = useCallback((item: CompareItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.productId === item.productId);
      if (exists) {
        return prev.filter((i) => i.productId !== item.productId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), item];
      }
      return [...prev, item];
    });
  }, []);

  const isInCompare = useCallback(
    (productId: string) => {
      return items.some((i) => i.productId === productId);
    },
    [items]
  );

  const clearCompare = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.length;

  return (
    <CompareContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        toggleItem,
        isInCompare,
        clearCompare,
        totalItems,
        isReady,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
