import Link from "next/link";
import { rupees, site } from "@/lib/site";
import { Cart } from "./cart";

export function Header() {
  return (
    <>
      <p className="bg-char px-4 py-2 text-center text-sm text-paper">
        Free delivery on orders over {rupees(site.freeDeliveryOver)}
      </p>
      <header className="sticky top-0 z-20 bg-paper">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center px-5 md:grid-cols-[1fr_auto_1fr] md:px-8">
          <Link href="/" className="justify-self-start text-lg font-bold tracking-tight">{site.name}</Link>
          <nav aria-label="Main" className="hidden gap-8 text-sm md:flex">
            {[["/#menu", "Menu"], ["/#prep", "The prep"], ["/#room", "The room"]].map(([href, label]) => (
              <Link key={href} href={href} className="py-3 underline-offset-8 hover:underline">{label}</Link>
            ))}
          </nav>
          <div className="justify-self-end"><Cart /></div>
        </div>
      </header>
    </>
  );
}
