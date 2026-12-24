"use client";
import { Minus, Plus } from "lucide-react";
import { setQty } from "@/lib/cart";
import { MAX_QTY, type CartLine } from "@/lib/pricing";

export function QtyStepper({ line, name }: { line: CartLine; name: string }) {
  const b = "grid size-11 place-items-center rounded-full hover:bg-line disabled:opacity-40";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-card">
      <button type="button" className={b} aria-label={`Remove one ${name}`} onClick={() => setQty(line.id, line.size, line.qty - 1)}>
        <Minus size={16} aria-hidden />
      </button>
      <span className="min-w-6 text-center font-semibold tabular-nums" aria-live="polite">{line.qty}</span>
      <button type="button" className={b} aria-label={`Add one ${name}`} disabled={line.qty >= MAX_QTY} onClick={() => setQty(line.id, line.size, line.qty + 1)}>
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
