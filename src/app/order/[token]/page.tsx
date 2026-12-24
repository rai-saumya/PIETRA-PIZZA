import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { OrderSummary } from "@/components/order-summary";
import { PayPanel } from "@/components/pay-panel";
import { SimpleHeader } from "@/components/simple-header";
import type { Order } from "@/lib/order-types";
import { getOrder } from "@/lib/orders";
import { paymentConfig } from "@/lib/payment-config";
import { site } from "@/lib/site";
import { upiQuery } from "@/lib/upi";

// The link itself is the key to the order: keep it out of search and referrers.
export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function OrderPage({ params }: PageProps<"/order/[token]">) {
  return (
    <>
      <SimpleHeader />
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-24 md:px-8">
        <Suspense fallback={<p role="status" className="text-muted">Loading your order…</p>}>
          <OrderView params={params} />
        </Suspense>
      </main>
    </>
  );
}

function headline(o: Order): [string, string] {
  const pickup = o.fulfilment === "pickup";
  switch (o.status) {
    case "awaiting_payment": return ["Pay to start the oven.", "We begin cooking once your payment is confirmed."];
    case "payment_review": return ["Checking your payment.", "The kitchen is matching your payment. This page updates by itself."];
    case "preparing": return ["In the oven.", "Payment received. Your order is being made."];
    case "ready": return pickup ? ["Ready to collect.", `Give the counter your order number, ${o.ref}.`] : ["On its way.", "Your rider has left with your order."];
    case "completed": return ["Enjoy.", pickup ? "Order collected." : "Order delivered."];
    case "cancelled": return ["Order cancelled.", "If you already paid, talk to the restaurant about your refund."];
  }
}

async function OrderView({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const order = getOrder((await params).token);
  if (!order) notFound();

  const [title, body] = headline(order);
  const config = paymentConfig();
  const unpaid = order.status === "awaiting_payment";
  const query = config.mode === "live" && unpaid
    ? upiQuery({ vpa: config.vpa, payee: site.name, amount: order.total, ref: order.ref }) : null;
  const qr = query && (await QRCode.toDataURL(`upi://pay?${query}`, { margin: 2, width: 480 }));

  const steps = ["Payment", "Preparing", order.fulfilment === "pickup" ? "Ready" : "On its way", order.fulfilment === "pickup" ? "Collected" : "Delivered"];
  const at = { awaiting_payment: 0, payment_review: 0, preparing: 1, ready: 2, completed: 4, cancelled: -1 }[order.status];

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <div>
        <p className="text-muted">Order {order.ref}</p>
        <div role="status">
          <h1 className="display mt-2 text-5xl md:text-6xl">{title}</h1>
          <p className="mt-4 max-w-lg text-lg text-muted">{body}</p>
        </div>

        {at >= 0 && (
          <ol className="mt-10 grid max-w-xl grid-cols-4 gap-2">
            {steps.map((s, i) => (
              <li key={s} aria-current={i === at ? "step" : undefined} className={`border-t-2 pt-2 text-sm ${i <= at ? "border-tomato font-semibold" : "border-line text-muted"}`}>
                {s}{i < at && <span className="sr-only"> (done)</span>}
              </li>
            ))}
          </ol>
        )}

        {unpaid && (
          <PayPanel token={order.token} app={order.payApp} total={order.total} mode={config.mode} query={query} qr={qr} rejected={order.paymentRejected} />
        )}
        {order.status !== "completed" && order.status !== "cancelled" && <AutoRefresh seconds={10} />}
      </div>

      <aside aria-label="Order summary">
        <h2 className="display mb-2 text-3xl">Your order</h2>
        <OrderSummary lines={order.lines} subtotal={order.subtotal} delivery={order.delivery} total={order.total} fulfilment={order.fulfilment} />
        <div className="mt-6 border-t border-line pt-4 text-sm text-muted">
          <p>{order.name}, {order.phone}</p>
          {order.address && <p className="mt-1 break-words whitespace-pre-line">{order.address}</p>}
          {order.notes && <p className="mt-1 break-words">Note: {order.notes}</p>}
        </div>
      </aside>
    </div>
  );
}
