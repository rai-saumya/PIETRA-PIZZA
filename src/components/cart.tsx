"use client";
import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useRef } from "react";
import { lineKey, useCart } from "@/lib/cart";
import { sizeLabel } from "@/lib/menu";
import { totals } from "@/lib/pricing";
import { rupees, site } from "@/lib/site";
import { QtyStepper } from "./qty-stepper";

export function Cart() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { lines, count } = useCart();
  const { subtotal } = totals(lines, "delivery");
  const away = site.freeDeliveryOver - subtotal;
  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" onClick={open} className="btn btn-primary min-h-11 px-5 text-sm" aria-label={`Open your order, ${count} ${count === 1 ? "item" : "items"}`}>
        <ShoppingBag size={17} aria-hidden /> Order <span className="tabular-nums">{count > 0 && count}</span>
      </button>

      {count > 0 && (
        <button type="button" onClick={open} className="btn btn-primary fixed inset-x-4 bottom-4 z-30 justify-between shadow-lg md:hidden">
          <span>View order ({count})</span><span className="tabular-nums">{rupees(subtotal)}</span>
        </button>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="cart-title"
        className="drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-paper text-ink"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 id="cart-title" className="display text-3xl">Your order</h2>
            <button type="button" onClick={close} aria-label="Close your order" className="grid size-11 place-items-center rounded-full hover:bg-line">
              <X size={20} aria-hidden />
            </button>
          </div>

          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
              <p className="text-lg">Nothing here yet. The oven is hot, so start with a pizza.</p>
              <Link href="/#pizza" onClick={close} className="btn btn-primary">See the pizzas</Link>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                {lines.map((l) => (
                  <li key={lineKey(l)} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold">{l.name}</p>
                      <p className="text-sm text-muted">{l.size && `${sizeLabel[l.size]}, `}{rupees(l.unit)}</p>
                      <p className="mt-1 tabular-nums">{rupees(l.total)}</p>
                    </div>
                    <QtyStepper line={l} name={l.name} />
                  </li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-line px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <p className="text-sm text-muted">
                  {away > 0 ? `Add ${rupees(away)} more for free delivery.` : "Your delivery is free."}
                </p>
                <p className="flex justify-between text-lg font-semibold">
                  <span>Subtotal</span><span className="tabular-nums">{rupees(subtotal)}</span>
                </p>
                <Link href="/checkout" className="btn btn-primary w-full">Go to checkout</Link>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
