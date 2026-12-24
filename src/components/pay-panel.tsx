"use client";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { submitPayment } from "@/actions/orders";
import { rupees } from "@/lib/site";
import { payAppName, payLink, type PayApp } from "@/lib/upi";

const platform = () => (/Android/i.test(navigator.userAgent) ? "android" : /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "ios" : "desktop");
const never = () => () => {};

export function PayPanel({ token, app, total, mode, query, qr, rejected }: {
  token: string; app: PayApp; total: number; mode: "live" | "demo" | "off"; query: string | null; qr: string | null; rejected: boolean;
}) {
  const router = useRouter();
  const device = useSyncExternalStore(never, platform, () => "desktop" as const);
  const [utr, setUtr] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const other: PayApp = app === "gpay" ? "phonepe" : "gpay";

  const submit = () =>
    start(async () => {
      setError(null);
      try {
        const result = await submitPayment(token, utr);
        if (result.error) setError(result.error); else router.refresh();
      } catch {
        setError("We couldn't send that. Check your connection and try again. Don't pay twice.");
      }
    });

  const alert = error && <p role="alert" id="utr-error" className="text-tomato-deep">{error}</p>;

  if (mode === "off") return <p role="alert" className="mt-10 text-tomato-deep">Payments aren&rsquo;t set up yet. Please contact the restaurant.</p>;

  if (mode === "demo")
    return (
      <div className="mt-10 max-w-xl space-y-4 rounded-lg border border-line bg-card p-6">
        <h2 className="text-xl font-semibold">Test payment</h2>
        <p className="text-muted">No UPI ID is set, so no money will move. This button stands in for paying {rupees(total)} in {payAppName[app]}.</p>
        <button type="button" onClick={submit} disabled={pending} aria-busy={pending} className="btn btn-primary">
          {pending ? "Sending…" : `Simulate ${payAppName[app]} payment`}
        </button>
        {alert}
      </div>
    );

  return (
    <div className="mt-10 max-w-xl space-y-8">
      {rejected && <p role="alert" className="rounded-lg border border-tomato bg-card p-4 text-tomato-deep">The kitchen couldn&rsquo;t find a payment with the last reference. If you paid, check the number and send it again. Don&rsquo;t pay twice.</p>}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">1. Pay {rupees(total)}</h2>
        {device !== "desktop" && query && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={payLink(app, query, device)} className="btn btn-primary">Open {payAppName[app]}</a>
            <a href={payLink(other, query, device)} className="btn btn-quiet">Open {payAppName[other]}</a>
          </div>
        )}
        {qr && (
          <details open={device === "desktop"}>
            <summary className="py-2 text-muted">Scan with {payAppName[app]} or {payAppName[other]}</summary>
            {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
            <img src={qr} alt={`UPI QR code to pay ${rupees(total)}`} width={240} height={240} className="mt-2 rounded-lg" />
          </details>
        )}
      </section>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <h2 className="text-xl font-semibold">2. Send us the UPI reference</h2>
        <label htmlFor="utr" className="block font-medium">12-digit UPI reference (UTR)</label>
        <input id="utr" value={utr} onChange={(e) => setUtr(e.target.value)} className="field max-w-xs tabular-nums" inputMode="numeric" autoComplete="off" maxLength={16} required
          aria-invalid={error ? true : undefined} aria-describedby={error ? "utr-error" : "utr-hint"} />
        <p id="utr-hint" className="text-sm text-muted">After paying, open the payment in your app&rsquo;s history to find it.</p>
        {alert}
        <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary">{pending ? "Sending…" : "I have paid"}</button>
      </form>
    </div>
  );
}
