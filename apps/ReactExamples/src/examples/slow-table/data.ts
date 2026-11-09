// A long list of products with a name, the same every time (a tiny seeded generator, no Math.random).

export interface Product {
  id: number;
  name: string;
}

const WORDS = ["Alpha", "Bravo", "Cedar", "Delta", "Ember", "Falcon", "Garnet", "Harbor", "Indigo", "Juniper", "Kestrel", "Lumen"];

function makeProducts(count: number): Product[] {
  let seed = 7;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${WORDS[Math.floor(next() * WORDS.length)]} ${WORDS[Math.floor(next() * WORDS.length)]} ${i + 1}`,
  }));
}

export const PRODUCTS = makeProducts(5000);
export const COUNT = PRODUCTS.length.toLocaleString(); // used in the texts, so they always match the data

/** Pretend every row does some real work (0.2 ms). A real row would format dates, draw icons, render child components... */
export function pretendWork() {
  const end = performance.now() + 0.2;
  while (performance.now() < end) {
    /* wait */
  }
}

/** The search: keep the products whose name contains the text. */
export function search(query: string): Product[] {
  const q = query.toLowerCase();
  return PRODUCTS.filter((p) => p.name.toLowerCase().includes(q));
}
