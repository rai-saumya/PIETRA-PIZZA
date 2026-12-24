import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Order, OrderStatus } from "./order-types";

const globalStore = globalThis as { __ordersDb?: DatabaseSync };

function db() {
  if (globalStore.__ordersDb) return globalStore.__ordersDb;
  const file = process.env.ORDERS_DB || join(/* turbopackIgnore: true */ process.cwd(), "data", "orders.db");
  mkdirSync(dirname(file), { recursive: true });
  const d = new DatabaseSync(file);
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS orders (
      token TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, status TEXT NOT NULL, created_at INTEGER NOT NULL,
      fulfilment TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, notes TEXT NOT NULL,
      pay_app TEXT NOT NULL, payment_ref TEXT UNIQUE, payment_rejected INTEGER NOT NULL DEFAULT 0,
      lines TEXT NOT NULL, subtotal INTEGER NOT NULL, delivery INTEGER NOT NULL, total INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS orders_status ON orders (status, created_at);
  `);
  return (globalStore.__ordersDb = d);
}

type Row = Record<string, string | number | null>;
const toOrder = (r: Row): Order => ({
  token: String(r.token), ref: String(r.ref), status: r.status as OrderStatus, createdAt: Number(r.created_at),
  fulfilment: r.fulfilment as Order["fulfilment"], name: String(r.name), phone: String(r.phone),
  address: String(r.address), notes: String(r.notes), payApp: r.pay_app as Order["payApp"],
  paymentRef: r.payment_ref === null ? null : String(r.payment_ref), paymentRejected: r.payment_rejected === 1,
  lines: JSON.parse(String(r.lines)), subtotal: Number(r.subtotal), delivery: Number(r.delivery), total: Number(r.total),
});

type NewOrder = Omit<Order, "token" | "ref" | "status" | "createdAt" | "paymentRef" | "paymentRejected">;

const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newRef = () => "P" + Array.from({ length: 6 }, () => REF_CHARS[randomInt(REF_CHARS.length)]).join("");

export function createOrder(o: NewOrder): string {
  // The token is the only key to the order page, so it has to be unguessable.
  const token = randomBytes(18).toString("base64url");
  db().prepare(
    `INSERT INTO orders (token, ref, status, created_at, fulfilment, name, phone, address, notes, pay_app, lines, subtotal, delivery, total)
     VALUES (?, ?, 'awaiting_payment', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(token, newRef(), Date.now(), o.fulfilment, o.name, o.phone, o.address, o.notes, o.payApp,
    JSON.stringify(o.lines), o.subtotal, o.delivery, o.total);
  return token;
}

export function getOrder(token: string): Order | null {
  const row = db().prepare("SELECT * FROM orders WHERE token = ?").get(token) as Row | undefined;
  return row ? toOrder(row) : null;
}

/** One bank reference can pay for one order only; the UNIQUE column enforces it. */
export function recordPayment(token: string, paymentRef: string): "ok" | "duplicate" | "not_payable" {
  try {
    const r = db().prepare(
      `UPDATE orders SET status = 'payment_review', payment_ref = ?, payment_rejected = 0
       WHERE token = ? AND status = 'awaiting_payment'`,
    ).run(paymentRef, token);
    return r.changes === 1 ? "ok" : "not_payable";
  } catch (e) {
    if (e instanceof Error && /UNIQUE/.test(e.message)) return "duplicate";
    throw e;
  }
}

/** Orders the kitchen still has to act on, plus the latest finished ones. */
export function kitchenOrders(): { open: Order[]; done: Order[] } {
  const open = db().prepare(
    "SELECT * FROM orders WHERE status IN ('payment_review','preparing','ready') ORDER BY created_at",
  ).all() as Row[];
  const done = db().prepare(
    "SELECT * FROM orders WHERE status IN ('completed','cancelled') ORDER BY created_at DESC LIMIT 20",
  ).all() as Row[];
  return { open: open.map(toOrder), done: done.map(toOrder) };
}

export const transitions = {
  confirm: { from: ["payment_review"], to: "preparing" },
  reject: { from: ["payment_review"], to: "awaiting_payment" },
  ready: { from: ["preparing"], to: "ready" },
  complete: { from: ["ready"], to: "completed" },
  cancel: { from: ["payment_review", "preparing", "ready"], to: "cancelled" },
} as const;
export type Transition = keyof typeof transitions;

export function applyTransition(token: string, t: Transition): boolean {
  const { from, to } = transitions[t];
  const marks = from.map(() => "?").join(",");
  const clear = t === "reject" ? ", payment_ref = NULL, payment_rejected = 1" : "";
  return db().prepare(`UPDATE orders SET status = ?${clear} WHERE token = ? AND status IN (${marks})`)
    .run(to, token, ...from).changes === 1;
}
