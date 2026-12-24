import type { Fulfilment, PricedLine } from "./pricing";
import type { PayApp } from "./upi";

export type OrderStatus =
  | "awaiting_payment" | "payment_review" | "preparing" | "ready" | "completed" | "cancelled";

export type Order = {
  token: string;
  ref: string;
  status: OrderStatus;
  createdAt: number;
  fulfilment: Fulfilment;
  name: string;
  phone: string;
  address: string;
  notes: string;
  payApp: PayApp;
  paymentRef: string | null;
  paymentRejected: boolean;
  lines: PricedLine[];
  subtotal: number;
  delivery: number;
  total: number;
};
