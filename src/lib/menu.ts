export type Size = "regular" | "large";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  veg: boolean;
  image?: string;
  /** One price, or one per size. Rupees, taxes included. */
  price: number | Record<Size, number>;
};

export type MenuSection = { id: string; title: string; items: MenuItem[] };

export const sizeLabel: Record<Size, string> = { regular: "Regular 9″", large: "Large 12″" };

export const menu: MenuSection[] = [
  {
    id: "pizza",
    title: "Pizza",
    items: [
      { id: "pomodorino", name: "Pomodorino", description: "Cherry tomato, mozzarella, fresh basil", veg: true, image: "/img/menu/pomodorino.webp", price: { regular: 349, large: 549 } },
      { id: "margherita", name: "Margherita", description: "Tomato, mozzarella, torn basil", veg: true, image: "/img/menu/margherita.webp", price: { regular: 299, large: 479 } },
      { id: "pepperoni", name: "Pepperoni", description: "Cupped pepperoni, tomato, mozzarella, basil", veg: false, image: "/img/menu/pepperoni.webp", price: { regular: 399, large: 629 } },
      { id: "burrata", name: "Burrata & Peppers", description: "Torn burrata, roast peppers, tomato", veg: true, image: "/img/menu/burrata.webp", price: { regular: 449, large: 699 } },
      { id: "formaggi", name: "Quattro Formaggi", description: "Four cheeses, no tomato, blistered crust", veg: true, image: "/img/menu/formaggi.webp", price: { regular: 429, large: 669 } },
      { id: "ortolana", name: "Ortolana", description: "Garden vegetables, olives, green leaves", veg: true, image: "/img/menu/ortolana.webp", price: { regular: 369, large: 579 } },
      { id: "diavola", name: "Diavola", description: "Spicy salami, chilli, garlic, tomato", veg: false, image: "/img/menu/diavola.webp", price: { regular: 419, large: 659 } },
      { id: "prosciutto", name: "Prosciutto", description: "Cured ham, cream base, basil", veg: false, image: "/img/menu/prosciutto.webp", price: { regular: 459, large: 719 } },
    ],
  },
  {
    id: "plates",
    title: "Small plates",
    items: [
      { id: "tomato-salad", name: "Tomato Salad", description: "Thick-cut tomato, olive oil, sea salt", veg: true, image: "/img/menu/tomato-salad.webp", price: 189 },
      { id: "aubergine", name: "Charred Aubergine", description: "Oven-charred aubergine, garlic, herbs", veg: true, image: "/img/menu/aubergine.webp", price: 229 },
      { id: "garlic-bread", name: "Garlic Bread", description: "Pizza dough, garlic butter, parsley", veg: true, price: 149 },
      { id: "chilli-dip", name: "Chilli Honey Dip", description: "For the crusts", veg: true, price: 49 },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    items: [
      { id: "lemonade", name: "Basil Lemonade", description: "Pressed lemon, basil, soda, 300 ml", veg: true, price: 119 },
      { id: "cola", name: "Cola", description: "Chilled can, 300 ml", veg: true, price: 60 },
      { id: "water", name: "Still Water", description: "Bottle, 750 ml", veg: true, price: 40 },
    ],
  },
];

const byId = new Map(menu.flatMap((s) => s.items).map((i) => [i.id, i]));
export const findItem = (id: string) => byId.get(id);
