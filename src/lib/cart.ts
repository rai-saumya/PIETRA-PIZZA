"use client";
import { useSyncExternalStore } from "react";
import { MAX_QTY, priceLine, type CartLine, type PricedLine } from "./pricing";

const KEY = "cart-v1";
const EMPTY: CartLine[] = [];
let lines: CartLine[] | null = null;
const listeners = new Set<() => void>();

function load(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return EMPTY;
    // Drop anything that has left the menu since the last visit.
    return saved.filter((l: CartLine) => l && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY && priceLine(l));
  } catch {
    return EMPTY;
  }
}
const snapshot = () => (lines ??= load());

function commit(next: CartLine[]) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: cart lasts for this visit */ }
  listeners.forEach((f) => f());
}
function subscribe(f: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { lines = null; f(); } };
  listeners.add(f);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
}

export const lineKey = (l: Pick<CartLine, "id" | "size">) => `${l.id}:${l.size ?? ""}`;

export function setQty(id: string, size: CartLine["size"], qty: number) {
  const current = snapshot();
  const q = Math.min(MAX_QTY, Math.max(0, qty));
  const i = current.findIndex((l) => l.id === id && l.size === size);
  if (i < 0) return commit(q ? [...current, { id, size, qty: q }] : current);
  commit(q ? current.map((l, j) => (j === i ? { ...l, qty: q } : l)) : current.filter((_, j) => j !== i));
}
export const clearCart = () => commit([]);

const noSubscribe = () => () => {};
export const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);

export function useCart() {
  const current = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const priced = current.map(priceLine).filter((l): l is PricedLine => l !== null);
  return { lines: priced, count: priced.reduce((n, l) => n + l.qty, 0) };
}
