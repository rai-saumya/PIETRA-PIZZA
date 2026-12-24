"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createOrder, getOrder, recordPayment } from "@/lib/orders";
import { paymentConfig } from "@/lib/payment-config";
import { MAX_QTY, priceLine, totals, type PricedLine } from "@/lib/pricing";

const orderSchema = z
  .object({
    lines: z
      .array(z.object({ id: z.string().max(40), size: z.enum(["regular", "large"]).nullable(), qty: z.number().int().min(1).max(MAX_QTY) }))
      .min(1).max(40),
    fulfilment: z.enum(["delivery", "pickup"]),
    name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
    phone: z.string().max(30)
      .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, ""))
      .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")),
    address: z.string().trim().max(400, "Address is too long"),
    notes: z.string().trim().max(300, "Keep the note under 300 characters"),
    payApp: z.enum(["gpay", "phonepe"]),
  })
  .refine((o) => o.fulfilment === "pickup" || o.address.length >= 10, {
    path: ["address"], message: "Enter the full address, with flat or house number",
  });

export type OrderInput = z.input<typeof orderSchema>;
export type FieldErrors = Partial<Record<"name" | "phone" | "address" | "notes", string>>;
export type PlaceOrderResult = { token: string } | { error: string; fields?: FieldErrors };

export async function placeOrder(input: OrderInput): Promise<PlaceOrderResult> {
  if (paymentConfig().mode === "off") return { error: "Online ordering isn't open yet. Please try again later." };

  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    const fields: FieldErrors = {};
    for (const i of parsed.error.issues) {
      const key = i.path[0];
      if (key === "name" || key === "phone" || key === "address" || key === "notes") fields[key] ??= i.message;
    }
    return { error: Object.keys(fields).length ? "Check the highlighted fields." : "We couldn't read that order. Refresh and try again.", fields };
  }

  const { lines, ...o } = parsed.data;
  const priced = lines.map(priceLine);
  if (priced.some((l) => l === null)) return { error: "Something in your order is no longer on the menu. Remove it and try again." };
  const ok = priced as PricedLine[];

  return {
    token: createOrder({ ...o, address: o.fulfilment === "pickup" ? "" : o.address, lines: ok, ...totals(ok, o.fulfilment) }),
  };
}

export async function submitPayment(token: string, utr: string): Promise<{ error?: string }> {
  const config = paymentConfig();
  if (config.mode === "off") return { error: "Payments aren't set up yet." };
  const order = typeof token === "string" ? getOrder(token) : null;
  if (!order) return { error: "We can't find that order." };

  let ref: string;
  if (config.mode === "demo") {
    ref = `DEMO-${randomBytes(6).toString("hex")}`;
  } else {
    ref = String(utr).replace(/\s/g, "");
    if (!/^\d{12}$/.test(ref)) return { error: "The UPI reference is 12 digits. You'll find it in the payment details in your app." };
  }

  const result = recordPayment(token, ref);
  if (result === "duplicate") return { error: "That reference was already used for another order. Check the number and try again." };
  revalidatePath(`/order/${token}`);
  return {};
}
