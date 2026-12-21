export type Group = "abayas" | "scarves" | "men" | "worship";
export type Model3D = "abaya" | "ihram" | "tasbih" | "janamaz";
export type Choice = { name: string; hex?: string };
export type Option = { label: string; values: Choice[] };

export type Product = {
  id: string;
  name: string;
  detail: string;
  group: Group;
  /** File in public/img: <image>.webp (800 x 1000) and <image>-s.webp (480 x 600). */
  image: string;
  alt: string;
  /** Landscape version, shown double width on large screens. */
  wide?: string;
  /** shop = taken in our shop. style = stock photo that shows the look. Replace with shop photos. */
  photo: "shop" | "style";
  /** What the customer chooses before adding it. The first value is preselected. */
  options?: Option[];
  /** Other pictures for a colour, by colour name. */
  shots?: Record<string, string>;
  model?: Model3D;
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

const hex: Record<string, string> = {
  Black: "#17161a", Navy: "#24344f", "Royal navy": "#1f2150", "Deep teal": "#1d4256", Teal: "#0d7b8f", Mauve: "#b3a2a8", Emerald: "#11594b",
  "Bottle green": "#34504c", Plum: "#3d3550", Aubergine: "#47222f", Camel: "#8a6034", Tan: "#8b7355", Olive: "#7c7664", "Slate grey": "#4c5260",
  Cream: "#e6d5bd", "Sky blue": "#7f90dc", "Dusty rose": "#b98a7c", Sage: "#5fa58c", Burgundy: "#7c1f33", Pink: "#e08d98", White: "#f5f3ee",
  "Dark wood": "#4a2413", Amber: "#b5651d", Green: "#143d33", Blue: "#1c2a4a",
};
const colours = (...names: string[]): Option => ({ label: "Colour", values: names.map((name) => ({ name, hex: hex[name] })) });
export const HELP = "Help me choose";
/** Inches, shoulder to hem. */
const length: Option = { label: "Length", values: [HELP, '52"', '54"', '56"', '58"', '60"'].map((name) => ({ name })) };
/** Starting point only. The shop confirms the length on WhatsApp. */
export const heights = [["Under 5'1\"", '52"'], ["5'1\" to 5'2\"", '54"'], ["5'3\" to 5'4\"", '56"'], ["5'5\" to 5'6\"", '58"'], ["5'7\" or taller", '60"']] as const;

/** Colours seen on the shop rail. x and y are percentages of the rail photo. */
export const railColours = [
  { id: "abaya-navy", name: "Navy", hex: hex.Navy, x: 22, y: 67 },
  { id: "abaya-camel", name: "Camel", hex: hex.Camel, x: 58, y: 65 },
  { id: "abaya-aubergine", name: "Aubergine", hex: hex.Aubergine, x: 85, y: 52 },
  { id: "abaya-teal", name: "Teal", hex: hex.Teal, x: 93, y: 33 },
  { id: "abaya-green", name: "Bottle green", hex: hex["Bottle green"], x: 9, y: 44 },
  { id: "abaya-grey", name: "Slate grey", hex: hex["Slate grey"], x: 68, y: 39 },
  { id: "abaya-plum", name: "Plum", hex: hex.Plum, x: 43, y: 32 },
  { id: "abaya-olive", name: "Olive", hex: hex.Olive, x: 32, y: 33 },
  { id: "abaya-tan", name: "Tan", hex: hex.Tan, x: 91, y: 13 },
];

export const products: Product[] = [
  { id: "abaya-royal", name: "Embroidered abaya", detail: "White embroidery on wide cuffs", group: "abayas", image: "abaya-royal", alt: "Woman in a royal navy abaya with white embroidered cuffs and a pale hijab", photo: "style", options: [colours("Royal navy", "Black", "Emerald"), length] },
  { id: "ihram-set", name: "Ihram set", detail: "Two white unstitched pieces", group: "men", image: "ihram", alt: "Man in white ihram with the Kaaba behind him", photo: "style", model: "ihram", options: [{ label: "Size", values: [{ name: "Adult" }, { name: "Child" }] }] },
  { id: "hijab", name: "Plain hijab", detail: "Soft everyday cover in many colours", group: "scarves", image: "hijab", wide: "hijab-wide", alt: "Hijab worn in a soft drape", photo: "style", options: [colours("Dusty rose", "Sage", "Burgundy", "Pink", "Olive", "Deep teal", "Black", "White")] },
  { id: "janamaz", name: "Janamaz", detail: "Prayer mat that rolls up for travel", group: "worship", image: "janamaz", wide: "janamaz-wide", alt: "Prayer mat in window light with a Quran on it", photo: "style", model: "janamaz", options: [colours("Blue", "Aubergine", "Green")] },
  { id: "abaya-mauve", name: "Patterned sleeve abaya", detail: "Tonal pattern from cuff to elbow", group: "abayas", image: "abaya-mauve", alt: "Woman in a mauve abaya with patterned sleeves and a plum hijab", photo: "style", options: [colours("Mauve", "Deep teal", "Black"), length], shots: { "Deep teal": "abaya-teal" } },
  { id: "jilbab-black", name: "Two-piece jilbab", detail: "Long khimar over a full-length dress", group: "abayas", image: "jilbab-black", alt: "Woman in a full-length black jilbab", photo: "style", options: [colours("Black", "Navy", "Sky blue"), length], shots: { "Sky blue": "jilbab-blue" } },
  { id: "abaya-plain", name: "Plain abaya", detail: "Full flare, nine colours on our rail", group: "abayas", image: "abaya-navy", alt: "Navy abaya with a full flare, hanging in the shop", photo: "shop", model: "abaya", options: [{ label: "Colour", values: railColours.map(({ name, hex: h }) => ({ name, hex: h })) }, { label: "Cuffs", values: [{ name: "Plain" }, { name: "Gold trim" }] }, length], shots: { Camel: "abaya-camel", Aubergine: "abaya-aubergine" } },
  { id: "tasbih", name: "Tasbih", detail: "Beads with a tassel", group: "worship", image: "tasbih", alt: "Hand holding a wooden tasbih in front of an open Quran", photo: "style", model: "tasbih", options: [colours("Dark wood", "Amber", "Black", "White"), { label: "Beads", values: [{ name: "33" }, { name: "99" }] }] },
  { id: "abaya-emerald", name: "Floral embroidered abaya", detail: "Embroidered yoke and sleeves", group: "abayas", image: "abaya-emerald", alt: "Woman in an emerald abaya with white floral embroidery", photo: "style", options: [colours("Emerald", "Black", "Navy"), length] },
  { id: "abaya-open", name: "Open front abaya", detail: "Worn over a dress, with a satin border", group: "abayas", image: "abaya-open", alt: "Black open front abaya with a camel satin border", photo: "style", options: [colours("Black", "Navy"), length] },
  { id: "abaya-pearl", name: "Pearl sleeve abaya", detail: "Beaded sleeves, plain body", group: "abayas", image: "abaya-pearl", alt: "Woman in a navy abaya with pearl beaded sleeves and a matching hijab", photo: "style", options: [colours("Navy", "Black"), length] },
  { id: "abaya-lace", name: "Lace overlay abaya", detail: "Sheer lace layer over a satin dress", group: "abayas", image: "abaya-lace", alt: "Woman in a dark plum satin abaya with a lace overlay", photo: "style", options: [colours("Plum", "Black"), length] },
  { id: "abaya-batwing", name: "Batwing abaya", detail: "Wide sleeves cut in one with the body", group: "abayas", image: "abaya-batwing", alt: "Woman in a loose black batwing abaya", photo: "style", options: [colours("Black", "Olive", "Slate grey"), length] },
  { id: "abaya-cream", name: "Occasion abaya", detail: "Light embroidered fabric with lace cuffs", group: "abayas", image: "abaya-cream", alt: "Woman in a cream embroidered abaya and dusty pink hijab", photo: "style", options: [colours("Cream", "Mauve"), length] },
  { id: "khimar", name: "Khimar", detail: "Long one-piece cover to the wrist", group: "scarves", image: "khimar", alt: "Woman in a slate grey khimar", photo: "style", options: [colours("Slate grey", "Black", "Navy", "Olive")] },
  { id: "scarf-print", name: "Printed scarf", detail: "Geometric and floral prints", group: "scarves", image: "scarf-print", alt: "A rail of printed scarves in the shop", photo: "shop" },
  { id: "cap", name: "Prayer cap", detail: "White, close fitting", group: "men", image: "cap", alt: "Man in a white prayer cap, seen from behind", photo: "style", options: [{ label: "Size", values: [{ name: "Medium" }, { name: "Small" }, { name: "Large" }] }] },
  { id: "guide", name: "Umrah guide", detail: "The steps in a book you can carry", group: "worship", image: "guide", alt: "Aubergine Umrah guide booklet", photo: "style" },
];

export const find = (id: string) => products.find((p) => p.id === id);
/** Picture for the chosen colour, if there is one. */
export const shotFor = (p: Product, picks: string[]) => p.shots?.[picks[0]] ?? p.image;
export const defaults = (p: Product) => (p.options ?? []).map((o) => o.values[0].name);

/** One bag line = product id plus its choices, for example `abaya-plain|Navy|Plain|56"`. */
export const lineKey = (id: string, picks: string[] = []) => [id, ...picks].join("|");
export type Line = { id: string; name: string; image: string; choices: string };
export function lookup(key: string): Line | undefined {
  const [id, ...picks] = key.split("|");
  // Bags saved by the first version of the site used one id per rail colour.
  const old = railColours.find((c) => c.id === id);
  if (old && !picks.length) return { id: "abaya-plain", name: "Plain abaya", image: "rail-sm", choices: `Colour: ${old.name}` };
  const p = find(id);
  if (!p) return;
  const o = p.options ?? [];
  if (picks.length && (picks.length !== o.length || !o.every((x, i) => x.values.some((v) => v.name === picks[i])))) return;
  return { id, name: p.name, image: `${shotFor(p, picks)}-s`, choices: picks.map((v, i) => `${o[i].label}: ${v}`).join(", ") };
}
