export type PayApp = "gpay" | "phonepe";
export const payAppName: Record<PayApp, string> = { gpay: "Google Pay", phonepe: "PhonePe" };

const androidPackage: Record<PayApp, string> = {
  gpay: "com.google.android.apps.nbu.paisa.user",
  phonepe: "com.phonepe.app",
};
const iosPrefix: Record<PayApp, string> = { gpay: "gpay://upi/pay", phonepe: "phonepe://pay" };

export function upiQuery(o: { vpa: string; payee: string; amount: number; ref: string }) {
  const q: Record<string, string> = {
    pa: o.vpa, pn: o.payee, am: o.amount.toFixed(2), cu: "INR", tr: o.ref, tn: `Order ${o.ref}`,
  };
  // UPI apps want %20, not "+", and a plain "@" in the UPI ID.
  return Object.entries(q)
    .map(([k, v]) => `${k}=${encodeURIComponent(v).replace("%40", "@")}`)
    .join("&");
}

/** Link that opens one specific app with the amount filled in. */
export function payLink(app: PayApp, query: string, platform: "android" | "ios") {
  return platform === "android"
    ? `intent://pay?${query}#Intent;scheme=upi;package=${androidPackage[app]};end`
    : `${iosPrefix[app]}?${query}`;
}
