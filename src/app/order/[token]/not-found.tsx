import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="space-y-5">
      <h1 className="display text-5xl">We can&rsquo;t find that order.</h1>
      <p className="text-lg text-muted">Check the link, or start a new order.</p>
      <Link href="/#menu" className="btn btn-primary">See the menu</Link>
    </div>
  );
}
