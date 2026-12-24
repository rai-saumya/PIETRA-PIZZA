"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { loadPizza, type PizzaScene } from "@/lib/pizza-canvas";

const order = <Link href="/#menu" className="btn btn-primary pointer-events-auto mt-7">Order now</Link>;

const scenes: { title: string; body?: string; action?: ReactNode; place: string }[] = [
  { title: "Hot from the stone.", action: order, place: "items-center text-center pt-[5svh]" },
  { title: "Tomato, cheese, basil.", body: "A short list, piled on thick.", place: "items-center text-center pt-[7svh] md:items-start md:justify-center md:pt-0 md:text-left" },
  { title: "Cut in eight.", body: "Enough to share. In theory.", place: "items-center text-center pt-[7svh]" },
  { title: "Take the big one.", body: "Nobody is counting.", place: "items-center text-center pt-[7svh] md:items-end md:justify-center md:pt-0 md:text-left" },
  { title: "Now pick yours.", body: "Order here, pay with Google Pay or PhonePe.", action: order, place: "items-center text-center pt-[7svh] md:pt-[9svh]" },
];

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = section.current!, cv = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let scene: PizzaScene | null = null, frame = 0, shown = 0, intro = still.matches ? 1 : 0, last = 0, dead = false;

    const target = () => {
      const range = el.offsetHeight - innerHeight;
      if (still.matches || range < 10) return 0;
      return Math.min(1, Math.max(0, -el.getBoundingClientRect().top / range)) * (scenes.length - 1);
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(50, now - (last || now - 16));
      last = now;
      const t = target();
      shown += (t - shown) * (1 - Math.exp(-dt / 90));
      if (Math.abs(t - shown) < 0.0005) shown = t;
      if (scene) intro = Math.min(1, intro + dt / 900);
      scene?.draw(shown, 1 - (1 - intro) ** 3);
      if (bar.current) bar.current.style.transform = `scaleX(${(shown + 1) / scenes.length})`;
      // Each headline is gone before the pizza travels across it.
      texts.current.forEach((n, i) => { if (n) n.style.opacity = String(Math.min(1, Math.max(0, 1.5 - Math.abs(shown - i) * 4.5))); });
      if (progress.current) progress.current.style.opacity = String(Math.min(1, Math.max(0, (3.6 - shown) * 3)));
      setActive(Math.round(shown));
      if (shown !== t || (scene && intro < 1)) queue(); else last = 0;
    };
    const queue = () => { frame ||= requestAnimationFrame(tick); };
    const resize = new ResizeObserver(() => { scene?.resize(); queue(); });

    loadPizza(cv).then((s) => { if (dead) return; scene = s; s.resize(); queue(); }, () => { /* headline and menu work without it */ });
    resize.observe(cv);
    addEventListener("scroll", queue, { passive: true });
    still.addEventListener("change", queue);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener("scroll", queue);
      still.removeEventListener("change", queue);
    };
  }, []);

  return (
    <section ref={section} aria-label="Introduction" className="relative h-[480svh] motion-reduce:h-[calc(100svh-6.25rem)]">
      <div className="sticky top-16 h-[calc(100svh-6.25rem)] overflow-hidden md:h-[calc(100svh-4rem)]">
        <canvas ref={canvas} role="img" aria-label="A stone-baked pizza with cherry tomatoes, mozzarella and basil" className="absolute inset-0 size-full" />
        {scenes.map((s, i) => {
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div key={s.title} ref={(n) => { texts.current[i] = n; }} style={{ opacity: i ? 0 : 1 }} inert={active !== i}
              className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col px-5 md:px-8 ${s.place}`}>
              <div className={i % 2 ? "md:w-[36%]" : ""}>
                <Title className="display text-[clamp(2.9rem,6.4vw,6rem)]">{s.title}</Title>
                {s.body && <p className="mt-4 text-lg text-muted">{s.body}</p>}
                {s.action}
              </div>
            </div>
          );
        })}
        <div ref={progress} aria-hidden className="absolute inset-x-5 bottom-6 mx-auto flex max-w-3xl items-end gap-5 motion-reduce:hidden md:bottom-14">
          <span className="relative mb-2 h-px flex-1 bg-line"><span ref={bar} className="absolute inset-0 origin-left scale-x-20 bg-ink" /></span>
          <span className="font-display text-2xl tabular-nums">0{active + 1}<span className="text-muted">/0{scenes.length}</span></span>
        </div>
      </div>
    </section>
  );
}
