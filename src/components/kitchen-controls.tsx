"use client";
import { useActionState, useState, useTransition } from "react";
import { kitchenSignIn, moveOrder } from "@/actions/kitchen";
import type { OrderStatus } from "@/lib/order-types";
import type { Transition } from "@/lib/orders";

export function KitchenSignIn() {
  const [error, action, pending] = useActionState(kitchenSignIn, null);
  return (
    <form action={action} className="mt-8 max-w-sm space-y-3">
      <label htmlFor="password" className="block font-medium">Kitchen password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="field" aria-invalid={error ? true : undefined} aria-describedby={error ? "password-error" : undefined} />
      {error && <p id="password-error" role="alert" className="text-tomato-deep">{error}</p>}
      <button disabled={pending} className="btn btn-primary">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function KitchenActions({ token, status, pickup }: { token: string; status: OrderStatus; pickup: boolean }) {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const go = (step: Transition, question?: string) => {
    if (question && !confirm(question)) return;
    start(async () => {
      setFailed(false);
      try { await moveOrder(token, step); } catch { setFailed(true); }
    });
  };
  const next: Partial<Record<OrderStatus, [Transition, string]>> = {
    payment_review: ["confirm", "Payment received"],
    preparing: ["ready", pickup ? "Ready to collect" : "Send out"],
    ready: ["complete", pickup ? "Collected" : "Delivered"],
  };
  const primary = next[status];
  if (!primary) return null;
  const small = "btn min-h-11 px-4 text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={pending} className={`${small} btn-primary`} onClick={() => go(primary[0])}>{primary[1]}</button>
      {status === "payment_review" && <button type="button" disabled={pending} className={`${small} btn-quiet`} onClick={() => go("reject")}>Not found</button>}
      <button type="button" disabled={pending} className={`${small} btn-quiet`} onClick={() => go("cancel", "Cancel this order? The customer will see it as cancelled.")}>Cancel</button>
      {failed && <p role="alert" className="w-full text-sm text-tomato-deep">That didn&rsquo;t go through. Refresh, sign in again if asked, and retry.</p>}
    </div>
  );
}
