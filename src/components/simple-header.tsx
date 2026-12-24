import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/lib/site";

export function SimpleHeader() {
  return (
    <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
      <Link href="/" className="text-lg font-bold tracking-tight">{site.name}</Link>
      <Link href="/#menu" className="flex min-h-11 items-center gap-2 text-sm underline-offset-4 hover:underline">
        <ArrowLeft size={16} aria-hidden /> Back to the menu
      </Link>
    </header>
  );
}
