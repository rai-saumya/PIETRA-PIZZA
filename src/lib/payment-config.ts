import "server-only";

/** "live": real UPI ID set. "demo": simulated payments. "off": orders are refused. */
export function paymentConfig(): { mode: "live"; vpa: string } | { mode: "demo" } | { mode: "off" } {
  const vpa = process.env.UPI_VPA?.trim();
  if (vpa) return { mode: "live", vpa };
  return process.env.DEMO_PAYMENTS === "true" ? { mode: "demo" } : { mode: "off" };
}
