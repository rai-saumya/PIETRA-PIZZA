import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-char text-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 pb-28 md:grid-cols-[1fr_auto] md:items-end md:px-8 md:pb-16">
        <div>
          <p className="display text-5xl md:text-7xl">The oven is on.</p>
          <p className="mt-4 text-ash">{site.hours}</p>
        </div>
        <Link href="/#menu" className="btn btn-primary justify-self-start">Order a pizza</Link>
      </div>
      <p className="mx-auto max-w-7xl border-t border-white/15 px-5 py-6 text-sm text-ash md:px-8">
        {site.name}. Pay with Google Pay or PhonePe.
      </p>
    </footer>
  );
}
