import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { SimpleHeader } from "@/components/simple-header";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <SimpleHeader />
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-24 md:px-8">
        <h1 className="display text-5xl md:text-6xl">Checkout</h1>
        <CheckoutForm />
      </main>
    </>
  );
}
