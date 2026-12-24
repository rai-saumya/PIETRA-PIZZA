import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "kitchen";
const SHIFT_MS = 12 * 60 * 60 * 1000;
const WINDOW_MS = 10 * 60 * 1000;
let failures: number[] = [];

const password = () => process.env.KITCHEN_PASSWORD || null;
const sign = (key: string, value: string) => createHmac("sha256", key).update(value).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export async function isKitchen(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value;
  const key = password();
  if (!key || !value) return false;
  const [exp, mac] = value.split(".");
  return Number(exp) > Date.now() && same(sign(key, `session:${exp}`), Buffer.from(mac ?? "", "base64url"));
}

export async function signIn(attempt: string): Promise<"ok" | "wrong" | "locked" | "unset"> {
  const key = password();
  if (!key) return "unset";
  failures = failures.filter((t) => t > Date.now() - WINDOW_MS);
  if (failures.length >= 10) return "locked";
  if (!same(sign("cmp", attempt), sign("cmp", key))) {
    failures.push(Date.now());
    return "wrong";
  }
  const exp = String(Date.now() + SHIFT_MS);
  (await cookies()).set(COOKIE, `${exp}.${sign(key, `session:${exp}`).toString("base64url")}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/kitchen", maxAge: SHIFT_MS / 1000,
  });
  return "ok";
}
