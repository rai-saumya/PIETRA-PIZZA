import { sizeLabel } from "@/lib/menu";
import type { Fulfilment, PricedLine } from "@/lib/pricing";
import { rupees } from "@/lib/site";

export function OrderSummary({ lines, subtotal, delivery, total, fulfilment }: {
  lines: PricedLine[]; subtotal: number; delivery: number; total: number; fulfilment: Fulfilment;
}) {
  return (
    <div>
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={`${l.id}:${l.size}`} className="flex justify-between gap-4 py-3">
            <span>{l.qty} × {l.name}{l.size && <span className="block text-sm text-muted">{sizeLabel[l.size]}</span>}</span>
            <span className="tabular-nums">{rupees(l.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-line pt-4 tabular-nums">
        <dt className="text-muted">Subtotal</dt><dd className="text-right">{rupees(subtotal)}</dd>
        <dt className="text-muted">{fulfilment === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="text-right">{delivery ? rupees(delivery) : "Free"}</dd>
        <dt className="pt-2 text-lg font-semibold">Total</dt><dd className="pt-2 text-right text-lg font-semibold">{rupees(total)}</dd>
      </dl>
      <p className="mt-1 text-sm text-muted">Taxes included</p>
    </div>
  );
}
