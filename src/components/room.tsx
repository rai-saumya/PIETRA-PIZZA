import Image from "next/image";
import { site } from "@/lib/site";

export function Room() {
  return (
    <section id="room" aria-labelledby="room-title" className="mx-auto grid max-w-7xl gap-5 px-5 py-20 md:grid-cols-12 md:gap-x-8 md:gap-y-16 md:px-8 md:py-32">
      <div className="flex flex-col justify-end md:col-span-6 md:pb-10">
        <h2 id="room-title" className="display text-5xl md:text-7xl">Or pull up a chair.</h2>
        <p className="mt-5 max-w-md text-lg text-muted">
          The oven is right behind the counter, so you can watch yours go in. {site.hours}.
        </p>
      </div>
      <Image src="/img/room-crust.webp" alt="A booth under an arched wall that reads: In pizza, we crust" width={736} height={1308} sizes="(min-width: 768px) 40vw, 100vw"
        className="aspect-4/5 w-full rounded-lg object-cover md:col-span-5 md:col-start-8" />
      <Image src="/img/room-oven.webp" alt="The dining room, with a lit stone oven behind a brick counter" width={698} height={1010} sizes="(min-width: 768px) 40vw, 100vw"
        className="aspect-4/5 w-full rounded-lg object-cover md:col-span-5" />
      <figure className="md:col-span-7 md:self-end">
        <Image src="/img/table.webp" alt="Friends sharing pizzas around a long table" width={736} height={610} sizes="(min-width: 768px) 56vw, 100vw" className="w-full rounded-lg" />
      </figure>
    </section>
  );
}
