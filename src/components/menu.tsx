"use client";
import Image from "next/image";
import { Plus } from "lucide-react";
import { useState } from "react";
import { setQty, useCart } from "@/lib/cart";
import { menu, sizeLabel, type MenuItem, type Size } from "@/lib/menu";
import { unitPrice } from "@/lib/pricing";
import { rupees } from "@/lib/site";
import { QtyStepper } from "./qty-stepper";

/** India's standard veg / non-veg mark. */
function DietMark({ veg }: { veg: boolean }) {
  return (
    <span role="img" aria-label={veg ? "Vegetarian" : "Non-vegetarian"} className={`inline-grid size-4 shrink-0 place-items-center border-[1.5px] ${veg ? "border-basil" : "border-tomato-deep"}`}>
      {veg ? <span className="size-2 rounded-full bg-basil" />
        : <span className="border-x-[4px] border-b-[7px] border-x-transparent border-b-tomato-deep" />}
    </span>
  );
}

function Item({ item }: { item: MenuItem }) {
  const sized = typeof item.price !== "number";
  const [size, setSize] = useState<Size | null>(sized ? "regular" : null);
  const { lines } = useCart();
  const line = lines.find((l) => l.id === item.id && l.size === size);

  return (
    <li className="flex gap-4 border-t border-line py-6 sm:gap-6">
      {item.image && (
        <Image src={item.image} alt="" width={240} height={240} className="size-24 shrink-0 rounded-lg object-cover sm:size-30" />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className="display text-2xl">{item.name}</h4>
          <p className="font-semibold tabular-nums">{rupees(unitPrice(item, size) ?? 0)}</p>
        </div>
        <p className="mt-1.5 flex items-center gap-2 text-muted"><DietMark veg={item.veg} />{item.description}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {sized ? (
            <fieldset className="flex gap-1">
              <legend className="sr-only">Size for {item.name}</legend>
              {(Object.keys(sizeLabel) as Size[]).map((s) => (
                <label key={s} className="grid min-h-11 cursor-pointer place-items-center rounded-full px-3 text-sm text-muted has-checked:bg-line has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-tomato">
                  <input type="radio" name={`size-${item.id}`} className="sr-only" checked={size === s} onChange={() => setSize(s)} />
                  {sizeLabel[s]}
                </label>
              ))}
            </fieldset>
          ) : <span />}
          {line ? <QtyStepper line={line} name={item.name} /> : (
            <button type="button" onClick={() => setQty(item.id, size, 1)} className="btn btn-quiet min-h-11 px-5 text-sm" aria-label={`Add ${item.name} to your order`}>
              <Plus size={16} aria-hidden /> Add
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export function Menu() {
  const [vegOnly, setVegOnly] = useState(false);
  return (
    <section id="menu" aria-labelledby="menu-title" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="menu-title" className="display text-6xl md:text-8xl">Menu</h2>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} className="size-5 accent-basil" />
          Vegetarian only
        </label>
      </div>
      {menu.map((section) => (
        <div key={section.id} id={section.id} className="mt-14">
          <h3 className="display mb-5 text-4xl">{section.title}</h3>
          <ul className="grid gap-x-14 border-b border-line lg:grid-cols-2">
            {section.items.filter((i) => !vegOnly || i.veg).map((i) => <Item key={i.id} item={i} />)}
          </ul>
        </div>
      ))}
    </section>
  );
}
