import { findItem, type MenuItem, type Size } from "./menu";
import { site } from "./site";

export type CartLine = { id: string; size: Size | null; qty: number };
export type Fulfilment = "delivery" | "pickup";
export type PricedLine = CartLine & { name: string; unit: number; total: number };

export const MAX_QTY = 20;

export function unitPrice(item: MenuItem, size: Size | null): number | null {
  if (typeof item.price === "number") return size === null ? item.price : null;
  return size ? item.price[size] : null;
}

/** Prices always come from the menu, never from the browser. Null if a line isn't on it. */
export function priceLine(line: CartLine): PricedLine | null {
  const item = findItem(line.id);
  const unit = item && unitPrice(item, line.size);
  if (!item || !unit) return null;
  return { ...line, name: item.name, unit, total: unit * line.qty };
}

export function totals(lines: PricedLine[], fulfilment: Fulfilment) {
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const delivery =
    fulfilment === "pickup" || subtotal === 0 || subtotal >= site.freeDeliveryOver ? 0 : site.deliveryFee;
  return { subtotal, delivery, total: subtotal + delivery };
}
