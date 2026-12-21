import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { addLine, cartCount, cartTotal, setLineQty, type CartLine } from "./order";
import { getProduct } from "./products";

const STORAGE_KEY = "modnik-cart-v1";

interface CartValue {
  lines: CartLine[];
  count: number;
  total: number;
  ready: boolean;
  add: (productId: string, size: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

function isLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v["productId"] === "string" &&
    typeof v["size"] === "string" &&
    typeof v["qty"] === "number" &&
    v["qty"] > 0
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setLines(parsed.filter(isLine).filter((l) => getProduct(l.productId)));
      }
    } catch {
      // a broken saved cart just starts empty
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage can be unavailable in some in-app browsers
    }
  }, [lines, ready]);

  const add = useCallback((productId: string, size: string) => {
    setLines((prev) => addLine(prev, productId, size));
  }, []);
  const setQty = useCallback((productId: string, size: string, qty: number) => {
    setLines((prev) => setLineQty(prev, productId, size, qty));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartValue>(
    () => ({
      lines,
      count: cartCount(lines),
      total: cartTotal(lines, getProduct),
      ready,
      add,
      setQty,
      clear,
    }),
    [lines, ready, add, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
