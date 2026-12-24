"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { placeOrder, type FieldErrors } from "@/actions/orders";
import { clearCart, useCart, useHydrated } from "@/lib/cart";
import { totals, type Fulfilment } from "@/lib/pricing";
import { rupees } from "@/lib/site";
import { payAppName, type PayApp } from "@/lib/upi";
import { OrderSummary } from "./order-summary";

function Choice({ name, value, checked, onChange, title, hint }: {
  name: string; value: string; checked: boolean; onChange: () => void; title: string; hint: string;
}) {
  return (
    <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-line bg-card p-4 has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tomato">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="mt-1 size-4 accent-tomato outline-none" />
      <span><span className="block font-semibold">{title}</span><span className="text-sm text-muted">{hint}</span></span>
    </label>
  );
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium">{label}</label>
      {children}
      {error ? <p id={`${id}-msg`} className="text-sm text-tomato-deep">{error}</p>
        : hint && <p id={`${id}-msg`} className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines } = useCart();
  const form = useRef<HTMLFormElement>(null);
  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [payApp, setPayApp] = useState<PayApp>("gpay");
  const [fields, setFields] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  // After the errors are on screen, take the customer to the first one.
  useEffect(() => {
    if (Object.keys(fields).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [fields]);

  if (!hydrated || done) return <p className="mt-10 text-muted" role="status">{done ? "Opening your payment…" : "Loading your order…"}</p>;
  if (lines.length === 0)
    return (
      <div className="mt-10 space-y-5">
        <p className="text-lg">Your order is empty. Add a pizza and come back.</p>
        <Link href="/#menu" className="btn btn-primary">See the menu</Link>
      </div>
    );

  const sums = totals(lines, fulfilment);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "");
    start(async () => {
      setError(null);
      setFields({});
      try {
        const result = await placeOrder({
          lines: lines.map(({ id, size, qty }) => ({ id, size, qty })),
          fulfilment, payApp, name: text("name"), phone: text("phone"), address: text("address"), notes: text("notes"),
        });
        if ("token" in result) {
          setDone(true);
          clearCart();
          router.push(`/order/${result.token}`);
          return;
        }
        setError(result.error);
        setFields(result.fields ?? {});
      } catch {
        setError("We couldn't reach the kitchen. Check your connection and try again. Your order is saved here.");
      }
    });
  }

  const aria = (k: keyof FieldErrors, hint = false) => ({
    "aria-invalid": fields[k] ? true : undefined,
    "aria-describedby": fields[k] || hint ? `${k}-msg` : undefined,
  });

  return (
    <form ref={form} onSubmit={submit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <div className="space-y-10">
        <fieldset>
          <legend className="display mb-4 text-3xl">How do you want it?</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Choice name="fulfilment" value="delivery" checked={fulfilment === "delivery"} onChange={() => setFulfilment("delivery")} title="Delivery" hint="To your door" />
            <Choice name="fulfilment" value="pickup" checked={fulfilment === "pickup"} onChange={() => setFulfilment("pickup")} title="Pickup" hint="Collect at the counter" />
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="display mb-4 text-3xl">Your details</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Name" error={fields.name}>
              <input id="name" name="name" className="field" autoComplete="name" spellCheck={false} required maxLength={80} {...aria("name")} />
            </Field>
            <Field id="phone" label="Mobile number" error={fields.phone} hint="So the rider can reach you">
              <input id="phone" name="phone" type="tel" inputMode="tel" className="field" autoComplete="tel" required maxLength={20} {...aria("phone", true)} />
            </Field>
          </div>
          {fulfilment === "delivery" && (
            <Field id="address" label="Delivery address" error={fields.address} hint="Flat or house number, street, area and a landmark">
              <textarea id="address" name="address" rows={3} className="field" autoComplete="street-address" spellCheck={false} required maxLength={400} {...aria("address", true)} />
            </Field>
          )}
          <Field id="notes" label="Note for the kitchen (optional)" error={fields.notes}>
            <input id="notes" name="notes" className="field" maxLength={300} {...aria("notes")} />
          </Field>
        </fieldset>

        <fieldset>
          <legend className="display mb-4 text-3xl">Pay with</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            {(["gpay", "phonepe"] as const).map((a) => (
              <Choice key={a} name="payApp" value={a} checked={payApp === a} onChange={() => setPayApp(a)} title={payAppName[a]} hint="UPI, on the next step" />
            ))}
          </div>
        </fieldset>
      </div>

      <aside aria-label="Order summary" className="lg:sticky lg:top-8 lg:self-start">
        <h2 className="display mb-2 text-3xl">Your order</h2>
        <OrderSummary lines={lines} fulfilment={fulfilment} {...sums} />
        {error && <p role="alert" className="mt-5 rounded-lg border border-tomato bg-card p-3 text-tomato-deep">{error}</p>}
        <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary mt-6 w-full">
          {pending ? "Placing your order…" : `Continue to pay ${rupees(sums.total)}`}
        </button>
      </aside>
    </form>
  );
}
