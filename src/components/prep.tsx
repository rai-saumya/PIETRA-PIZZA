"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const steps = [
  { src: "/img/prep-tomato.webp", alt: "A cook slicing a tomato on a green board", title: "Slice", body: "Tomatoes, cut thick so they hold up to the heat." },
  { src: "/img/prep-greens.webp", alt: "A knife trimming the base off a green vegetable", title: "Trim", body: "Greens, taken down to the good part." },
  { src: "/img/prep-aubergine.webp", alt: "A cook cutting an aubergine into rounds", title: "Char", body: "Aubergine, cut in rounds and sent to the oven." },
];

/** Three frames of the prep. Scrolling opens them one at a time. */
export function Prep() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = section.current!;
      const p = -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight);
      setActive(Math.min(2, Math.max(0, Math.floor(p * 3))));
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    queue();
    addEventListener("scroll", queue, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); };
  }, []);

  return (
    <section id="prep" ref={section} aria-labelledby="prep-title" className="relative h-[260svh] bg-char text-paper">
      <div className="sticky top-16 mx-auto flex h-[calc(100svh-4rem)] max-w-7xl flex-col gap-6 px-5 py-8 md:gap-10 md:px-8 md:py-14">
        <h2 id="prep-title" className="display text-4xl md:text-7xl">By hand, before the oven.</h2>
        <ol className="flex min-h-0 flex-1 flex-col gap-2 md:flex-row md:gap-3">
          {steps.map((s, i) => (
            <li key={s.title}
              className={`relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-lg motion-safe:transition-[flex-grow] motion-safe:duration-500 motion-safe:ease-out ${active === i ? "grow-[3.2]" : "grow"}`}>
              <Image src={s.src} alt={s.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className={`object-cover transition-opacity duration-300 ${active === i ? "" : "opacity-55"}`} />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-char to-transparent p-4 pt-16 md:p-6 md:pt-24">
                <h3 className="display text-2xl md:text-4xl">{s.title}</h3>
                <p className={`mt-1 max-w-sm transition-opacity duration-200 md:h-12 md:w-80 ${active === i ? "" : "sr-only"}`}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
