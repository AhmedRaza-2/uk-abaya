export type Group = "abayas" | "scarves" | "men" | "worship";

export type Product = {
  id: string;
  name: string;
  detail: string;
  group: Group;
  image: string;
  alt: string;
  /** Landscape version, shown double width on large screens. */
  wide?: string;
  /** true = photographed in the shop; false = studio render to be replaced with a shop photo. */
  photo: boolean;
  /** Rupees. Leave out and the price is confirmed on WhatsApp. */
  price?: number;
};

export const groups: { id: Group | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "abayas", label: "Abayas" },
  { id: "scarves", label: "Hijabs and scarves" },
  { id: "men", label: "For men" },
  { id: "worship", label: "Prayer and guides" },
];

export const products: Product[] = [
  { id: "abaya-navy", name: "Plain abaya, navy", detail: "Full flare with gathered cuffs", group: "abayas", image: "abaya-navy", alt: "Navy abaya with a full flare, hanging in the shop", photo: true },
  { id: "ihram-set", name: "Ihram set", detail: "Two white unstitched pieces", group: "men", image: "ihram", alt: "Folded white ihram cloths on marble", photo: false },
  { id: "hijab", name: "Plain hijab", detail: "Many colours in the shop", group: "scarves", image: "hijab", wide: "hijab-wide", alt: "A stack of folded hijabs in seven colours", photo: false },
  { id: "janamaz", name: "Janamaz", detail: "Prayer mat that rolls up for travel", group: "worship", image: "janamaz", wide: "janamaz-wide", alt: "Aubergine and gold prayer mat, partly rolled", photo: false },
  { id: "abaya-camel", name: "Plain abaya, camel", detail: "Full flare with gathered cuffs", group: "abayas", image: "abaya-camel", alt: "Camel abaya with a full flare, hanging in the shop", photo: true },
  { id: "tasbih", name: "Tasbih", detail: "33 beads with a tassel", group: "worship", image: "tasbih", alt: "Wooden tasbih with gold divider beads and an aubergine tassel", photo: false },
  { id: "abaya-aubergine", name: "Plain abaya, aubergine", detail: "Full flare with gathered cuffs", group: "abayas", image: "abaya-aubergine", alt: "Aubergine abaya, hanging in the shop", photo: true },
  { id: "scarf-print", name: "Printed scarf", detail: "Geometric and floral prints", group: "scarves", image: "scarf-print", alt: "A rail of printed scarves in the shop", photo: true },
  { id: "cap", name: "Prayer cap", detail: "White with a stitched border", group: "men", image: "cap", alt: "White prayer cap with gold stitching", photo: false },
  { id: "guide", name: "Umrah guide", detail: "The steps in a book you can carry", group: "worship", image: "guide", alt: "Aubergine Umrah guide booklet", photo: false },
];

/** Colours seen on the shop rail. x and y are percentages of the rail photo. */
export const railColours = [
  { id: "abaya-navy", name: "Navy", hex: "#24344f", x: 22, y: 67 },
  { id: "abaya-camel", name: "Camel", hex: "#8a6034", x: 58, y: 65 },
  { id: "abaya-aubergine", name: "Aubergine", hex: "#47222f", x: 85, y: 52 },
  { id: "abaya-teal", name: "Teal", hex: "#0d7b8f", x: 93, y: 33 },
  { id: "abaya-green", name: "Bottle green", hex: "#34504c", x: 9, y: 44 },
  { id: "abaya-grey", name: "Slate grey", hex: "#4c5260", x: 68, y: 39 },
  { id: "abaya-plum", name: "Plum", hex: "#3d3550", x: 43, y: 32 },
  { id: "abaya-olive", name: "Olive", hex: "#7c7664", x: 32, y: 33 },
  { id: "abaya-tan", name: "Tan", hex: "#8b7355", x: 91, y: 13 },
];

const names = new Map<string, { name: string; image: string }>([
  ...railColours.map((c) => [c.id, { name: `Plain abaya, ${c.name.toLowerCase()}`, image: "rail-sm" }] as const),
  ...products.map((p) => [p.id, { name: p.name, image: p.image }] as const),
]);
export const lookup = (id: string) => names.get(id);
