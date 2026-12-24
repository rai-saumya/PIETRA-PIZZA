import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { KitchenActions, KitchenSignIn } from "@/components/kitchen-controls";
import { isKitchen } from "@/lib/kitchen-auth";
import { sizeLabel } from "@/lib/menu";
import type { Order, OrderStatus } from "@/lib/order-types";
import { kitchenOrders } from "@/lib/orders";
import { rupees, site } from "@/lib/site";
import { payAppName } from "@/lib/upi";

export const metadata: Metadata = { title: "Kitchen", robots: { index: false, follow: false } };

export default function KitchenPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <h1 className="display text-5xl">{site.name} kitchen</h1>
      <Suspense fallback={<p role="status" className="mt-8 text-muted">Loading orders…</p>}><Board /></Suspense>
    </main>
  );
}

const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const columns: [OrderStatus, string, string][] = [
  ["payment_review", "Check payment", "No payments to check"],
  ["preparing", "Cooking", "Nothing cooking"],
  ["ready", "Out or ready", "Nothing waiting"],
];

function Card({ order }: { order: Order }) {
  return (
    <li className="space-y-3 rounded-lg border border-line bg-card p-4">
      <p className="flex justify-between gap-3"><strong>{order.ref}</strong><span className="text-sm text-muted">{time.format(order.createdAt)}</span></p>
      <ul>{order.lines.map((l) => <li key={`${l.id}${l.size}`}>{l.qty} × {l.name}{l.size && <span className="text-muted">, {sizeLabel[l.size]}</span>}</li>)}</ul>
      {order.notes && <p className="break-words"><strong>Note:</strong> {order.notes}</p>}
      <div className="text-sm">
        <p>{order.fulfilment === "pickup" ? "Pickup" : "Delivery"} for {order.name}, <a className="underline" href={`tel:+91${order.phone}`}>{order.phone}</a></p>
        {order.address && <p className="break-words whitespace-pre-line text-muted">{order.address}</p>}
      </div>
      <p className="border-t border-line pt-3 text-sm">
        <strong className="text-base">{rupees(order.total)}</strong> by {payAppName[order.payApp]}
        <span className="block break-all text-muted">Reference {order.paymentRef ?? "none"}</span>
      </p>
      <KitchenActions token={order.token} status={order.status} pickup={order.fulfilment === "pickup"} />
    </li>
  );
}

async function Board() {
  await connection();
  if (!(await isKitchen())) return <KitchenSignIn />;
  const { open, done } = kitchenOrders();
  return (
    <>
      <AutoRefresh seconds={10} />
      <p className="mt-3 max-w-2xl text-muted">Before you start cooking, match the amount and reference with your bank or UPI app. New orders appear here by themselves.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {columns.map(([status, title, empty]) => {
          const list = open.filter((o) => o.status === status);
          return (
            <section key={status} aria-label={title}>
              <h2 className="mb-4 text-xl font-semibold">{title} <span className="text-muted tabular-nums">{list.length}</span></h2>
              {list.length ? <ul className="space-y-4">{list.map((o) => <Card key={o.token} order={o} />)}</ul> : <p className="text-muted">{empty}</p>}
            </section>
          );
        })}
      </div>
      {done.length > 0 && (
        <details className="mt-14 border-t border-line pt-4">
          <summary className="py-2 font-semibold">Last {done.length} finished</summary>
          <ul className="mt-2 divide-y divide-line">
            {done.map((o) => (
              <li key={o.token} className="flex flex-wrap justify-between gap-x-6 py-2">
                <span>{o.ref}, {o.name}</span><span className="text-muted">{o.status === "cancelled" ? "Cancelled" : "Completed"}, {rupees(o.total)}, {time.format(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
