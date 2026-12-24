import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Menu } from "@/components/menu";
import { Prep } from "@/components/prep";
import { Room } from "@/components/room";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Menu />
        <Prep />
        <Room />
      </main>
      <Footer />
    </>
  );
}
