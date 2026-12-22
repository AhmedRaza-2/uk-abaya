/** One of the groups below, or one the shop added in /admin. */
export type Group = string;
export type Model3D = "abaya" | "open" | "batwing" | "burqa" | "thobe" | "ihram" | "tasbih" | "janamaz" | "cap";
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
  /** shop = taken in our shop. style = stock photo that shows the look. model = drawn picture. Replace the last two with shop photos. */
  photo: "shop" | "style" | "model";
  /** What the customer chooses before adding it. The first value is preselected. */
  options?: Option[];
  /** Other pictures for a colour, by colour name. */
  shots?: Record<string, string>;
  model?: Model3D;
  /** A longer description, shown when the product is opened. */
  about?: string;
  /** Every picture, when there is more than one. */
  more?: string[];
  /** Rupees. Leave out and the price is confirmed on WhatsApp. */
  price?: number;
};

export const groups: { id: Group; label: string }[] = [
  { id: "abayas", label: "Abayas" },
  { id: "burqa", label: "Burqa and jilbab" },
  { id: "scarves", label: "Hijabs and more" },
  { id: "men", label: "Men" },
  { id: "worship", label: "Umrah and prayer" },
];

export const hex: Record<string, string> = {
  Black: "#17161a", Navy: "#24344f", "Royal navy": "#1f2150", "Deep teal": "#1d4256", Teal: "#0d7b8f", Mauve: "#b3a2a8", Emerald: "#11594b",
  "Bottle green": "#34504c", Plum: "#3d3550", Aubergine: "#47222f", Camel: "#8a6034", Tan: "#8b7355", Olive: "#7c7664", "Slate grey": "#4c5260",
  Cream: "#e6d5bd", "Sky blue": "#7f90dc", "Dusty rose": "#b98a7c", Sage: "#5fa58c", Burgundy: "#7c1f33", Pink: "#e08d98", White: "#f5f3ee",
  "Dark wood": "#4a2413", Amber: "#b5651d", Green: "#143d33", Blue: "#1c2a4a", "Royal blue": "#1a3fb8", Yellow: "#e2ab1d", Red: "#a5122a", Gold: "#c9ac7c", Lilac: "#8c7496", Taupe: "#8c8078", "Ice blue": "#8fb0cb", Forest: "#4c6a5e", Grey: "#8d9094", "Red check": "#c2314a", Brown: "#5b3b28", Mint: "#cfe3d6",
};
const colours = (...names: string[]): Option => ({ label: "Colour", values: names.map((name) => ({ name, hex: hex[name] })) });
export const HELP = "Help me choose";
/** Inches, shoulder to hem. */
const length: Option = { label: "Length", values: [HELP, '52"', '54"', '56"', '58"', '60"'].map((name) => ({ name })) };
/** Starting point only. The shop confirms the length on WhatsApp. */
export const heights = [["Under 5'1\"", '52"'], ["5'1\" to 5'2\"", '54"'], ["5'3\" to 5'4\"", '56"'], ["5'5\" to 5'6\"", '58"'], ["5'7\" or taller", '60"']] as const;

const sizes: Option = { label: "Size", values: ["Medium", "Small", "Large", "XL", "XXL"].map((name) => ({ name })) };
const shoes: Option = { label: "Shoe size (EU)", values: ["42", "39", "40", "41", "43", "44", "45"].map((name) => ({ name })) };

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
  { id: "velvet-gold", name: "Gold work velvet abaya", detail: "Deep plum velvet with gold embroidery on the cuffs and hem", group: "abayas", image: "velvet-gold", alt: "Plum velvet dress with gold embroidered cuffs and hem", photo: "style", model: "abaya", options: [colours("Plum", "Black", "Aubergine"), { label: "Cuffs", values: [{ name: "Gold trim" }, { name: "Plain" }] }, length] },
  { id: "ihram-set", name: "Ihram set", detail: "Two white unstitched pieces", group: "worship", image: "ihram", alt: "Man in white ihram with the Kaaba behind him", photo: "style", model: "ihram", options: [{ label: "Size", values: [{ name: "Adult" }, { name: "Child" }] }] },
  { id: "hijab", name: "Plain hijab", detail: "Soft everyday cover in many colours", group: "scarves", image: "hijab", alt: "Hijab worn in a soft drape", photo: "style", options: [colours("Dusty rose", "Sage", "Burgundy", "Pink", "Olive", "Deep teal", "Black", "White")] },
  { id: "thobe-white", name: "White thobe", detail: "Round neck, loose cut", group: "men", image: "thobe-white", alt: "Plain white thobe with a round neck", photo: "style", model: "thobe", options: [colours("White", "Cream"), sizes] },
  { id: "burqa-full", name: "Full burqa with niqab", detail: "Long khimar, skirt and face cover", group: "burqa", image: "burqa-full", alt: "Woman in a black burqa and niqab", photo: "style", model: "burqa", options: [colours("Black", "Navy", "Slate grey", "Brown"), length] },
  { id: "abaya-royal", name: "Embroidered abaya", detail: "White embroidery on wide cuffs", group: "abayas", image: "abaya-royal", alt: "Woman in a royal navy abaya with white embroidered cuffs and a pale hijab", photo: "style", options: [colours("Royal navy", "Black", "Emerald"), length] },
  { id: "janamaz", name: "Janamaz", detail: "Prayer mat that rolls up for travel", group: "worship", image: "janamaz", wide: "janamaz-wide", alt: "Prayer mat in window light with a Quran on it", photo: "style", model: "janamaz", options: [colours("Blue", "Aubergine", "Green")] },
  { id: "abaya-open-gold", name: "Bordered open abaya", detail: "Gold border down both sides, worn over a dress", group: "abayas", image: "open-gold", alt: "Black open front abaya with a wide gold border, worn over a black dress", photo: "style", model: "open", options: [colours("Black", "Burgundy", "Emerald", "Camel"), { label: "Border", values: [{ name: "Gold trim" }, { name: "Plain" }] }, length] },
  { id: "shalwar-navy", name: "Shalwar kameez", detail: "Everyday suit in a plain colour", group: "men", image: "shalwar-navy", alt: "Man in a navy shalwar kameez with a matching shawl", photo: "style", options: [colours("Navy", "Brown", "Black", "Grey"), sizes], shots: { Brown: "shalwar-brown" } },
  { id: "abaya-mauve", name: "Patterned sleeve abaya", detail: "Tonal pattern from cuff to elbow", group: "abayas", image: "abaya-mauve", alt: "Woman in a mauve abaya with patterned sleeves and a plum hijab", photo: "style", options: [colours("Mauve", "Deep teal", "Black"), length], shots: { "Deep teal": "abaya-teal" } },
  { id: "kaftan-blush", name: "Embroidered kaftan", detail: "Chiffon layers with gold motifs down the front", group: "abayas", image: "kaftan-blush", alt: "Woman in a blush chiffon kaftan with gold motifs and a matching hijab", photo: "style", options: [colours("Pink", "Black", "Cream"), length] },
  { id: "abaya-plain", name: "Plain abaya", detail: "Full flare, nine colours on our rail", group: "abayas", image: "abaya-navy", alt: "Navy abaya with a full flare, hanging in the shop", photo: "shop", model: "abaya", options: [{ label: "Colour", values: railColours.map(({ name, hex: h }) => ({ name, hex: h })) }, { label: "Cuffs", values: [{ name: "Plain" }, { name: "Gold trim" }] }, length], shots: { Camel: "abaya-camel", Aubergine: "abaya-aubergine" } },
  { id: "socks-men", name: "Men's socks", detail: "Ribbed cotton. Not worn in ihram", group: "men", image: "socks-men", alt: "Black and cream ribbed cotton socks", photo: "style", options: [colours("Black", "White"), { label: "Pack", values: [{ name: "1 pair" }, { name: "3 pairs" }, { name: "6 pairs" }] }] },
  { id: "abaya-everyday", name: "Belted flare abaya", detail: "Full satin skirt with a beaded waist", group: "abayas", image: "abaya-flared", alt: "Smiling woman in an olive satin abaya with a full skirt and a blue hijab", photo: "style", options: [colours("Olive", "Black", "Navy", "Camel", "Mauve"), length] },
  { id: "jilbab-black", name: "Two-piece jilbab", detail: "Long khimar over a full-length dress", group: "burqa", image: "jilbab-black", alt: "Woman in a full-length black jilbab", photo: "style", options: [colours("Black", "Navy", "Sky blue"), length] },
  { id: "tasbih", name: "Tasbih", detail: "Beads with a tassel", group: "worship", image: "tasbih", alt: "Hand holding a wooden tasbih in front of an open Quran", photo: "style", model: "tasbih", options: [colours("Dark wood", "Amber", "Black", "White"), { label: "Beads", values: [{ name: "33" }, { name: "99" }] }] },
  { id: "shalwar-white", name: "White shalwar kameez", detail: "Light cotton for Friday and Eid", group: "men", image: "shalwar-white", alt: "Man in a white shalwar kameez", photo: "style", options: [colours("White", "Mint"), sizes], shots: { Mint: "shalwar-mint" } },
  { id: "abaya-emerald", name: "Floral embroidered abaya", detail: "Embroidered yoke and sleeves", group: "abayas", image: "abaya-emerald", alt: "Woman in an emerald abaya with white floral embroidery", photo: "style", options: [colours("Emerald", "Black", "Navy"), length] },
  { id: "kimono", name: "Printed kimono abaya", detail: "Light printed layer over a plain dress", group: "abayas", image: "kimono", alt: "Woman in an ice blue printed kimono abaya and white hijab", photo: "style", options: [colours("Ice blue", "Dusty rose"), length] },
  { id: "niqab", name: "Niqab", detail: "Soft face cover that ties at the back", group: "burqa", image: "niqab", alt: "Woman in a black niqab", photo: "style", options: [colours("Black", "Navy", "Brown"), { label: "Layers", values: [{ name: "One" }, { name: "Two" }, { name: "Three" }] }] },
  { id: "abaya-butterfly", name: "Butterfly abaya", detail: "Wide shoulder, narrow wrist", group: "abayas", image: "butterfly", alt: "Woman in a black butterfly abaya with wide sleeves and a black hijab", photo: "style", model: "batwing", options: [colours("Black", "Forest", "Dusty rose", "Navy"), { label: "Cuffs", values: [{ name: "Plain" }, { name: "Gold trim" }] }, length] },
  { id: "abaya-satin", name: "Satin panel abaya", detail: "Matte black with a satin and lace front panel", group: "abayas", image: "abaya-satin", alt: "Black abaya with a satin panel down the front", photo: "style", options: [colours("Black", "Navy"), length] },
  { id: "abaya-beads", name: "Beaded shoulder abaya", detail: "Loose cut with hand beading on the shoulders", group: "abayas", image: "abaya-beads", alt: "Loose black abaya with beaded shoulders", photo: "style", options: [colours("Black", "Navy"), length] },
  { id: "thobe-collar", name: "Banded collar jubba", detail: "Straight cut with a neat collar", group: "men", image: "thobe-collar", alt: "Man in a white thobe and embroidered cap", photo: "style", model: "thobe", options: [colours("White", "Grey", "Navy", "Brown"), sizes] },
  { id: "abaya-open", name: "Open front abaya", detail: "Worn over a dress, with a satin border", group: "abayas", image: "abaya-open", alt: "Black open front abaya with a camel satin border", photo: "style", model: "open", options: [colours("Black", "Navy"), length] },
  { id: "kaftan-yellow", name: "Festive embroidered set", detail: "Light cotton with lace edges and a matching hijab", group: "abayas", image: "kaftan-yellow", alt: "Woman in a yellow embroidered dress and matching hijab", photo: "style", options: [colours("Yellow", "Emerald", "Red"), length] },
  { id: "abaya-pearl", name: "Pearl sleeve abaya", detail: "Beaded sleeves, plain body", group: "abayas", image: "abaya-pearl", alt: "Woman in a navy abaya with pearl beaded sleeves and a matching hijab", photo: "style", options: [colours("Navy", "Black"), length] },
  { id: "jilbab-long", name: "Long khimar jilbab", detail: "Long soft drape over a full-length dress", group: "burqa", image: "jilbab-navy", alt: "Woman in navy with a long draped khimar, holding its edge", photo: "style", options: [colours("Navy", "Black", "Olive", "Dusty rose"), length] },
  { id: "ajrak", name: "Ajrak shawl", detail: "Block print in red and indigo", group: "men", image: "ajrak", alt: "Man in a white kurta with a red and indigo printed shawl", photo: "style", options: [colours("Red", "Blue")] },
  { id: "chadar", name: "Embroidered chadar set", detail: "Long dress with a wide embroidered shawl", group: "abayas", image: "chadar", alt: "Woman in a burgundy embroidered dress with a matching shawl over her head", photo: "style", options: [colours("Burgundy", "Plum", "Black"), length] },
  { id: "gown-lilac", name: "Draped occasion gown", detail: "Full length, with a draped panel", group: "abayas", image: "gown-lilac", alt: "Woman in a lilac full length gown and pale hijab", photo: "style", options: [colours("Lilac", "Navy", "Burgundy"), length] },
  { id: "khimar", name: "Khimar", detail: "Long soft cover with a full drape", group: "scarves", image: "khimar", alt: "Woman in a pale blue draped head cover, seen from the side", photo: "style", options: [colours("Ice blue", "Black", "Navy", "Olive")] },
  { id: "sandals", name: "Open sandals", detail: "Flat soles for long walks", group: "men", image: "sandals", alt: "Navy two strap sandals on wooden boards", photo: "style", options: [shoes] },
  { id: "abaya-batwing", name: "Batwing abaya", detail: "Wide sleeves cut in one with the body", group: "abayas", image: "abaya-batwing", alt: "Woman in a loose black batwing abaya", photo: "style", model: "batwing", options: [colours("Black", "Olive", "Slate grey"), length] },
  { id: "abaya-tone", name: "Tonal set with shayla", detail: "Abaya and matching shayla", group: "abayas", image: "abaya-pair", alt: "Two women walking in rose and mauve abayas", photo: "style", options: [colours("Dusty rose", "Mauve"), length] },
  { id: "cap", name: "Prayer cap", detail: "Plain white or embroidered", group: "men", image: "cap", alt: "Man in an embroidered cap and dark kurta", photo: "style", model: "cap", options: [{ label: "Style", values: [{ name: "White" }, { name: "Embroidered" }] }, { label: "Size", values: [{ name: "Medium" }, { name: "Small" }, { name: "Large" }] }] },
  { id: "abaya-cream", name: "Occasion abaya", detail: "Light embroidered fabric with lace cuffs", group: "abayas", image: "abaya-cream", alt: "Woman in a cream embroidered abaya and dusty pink hijab", photo: "style", options: [colours("Cream", "Mauve"), length] },
  { id: "kaftan-red", name: "Gold work kaftan", detail: "Heavy gold work at the neck and edges", group: "abayas", image: "kaftan-red", alt: "Red kaftan with gold work at the neck", photo: "style", options: [colours("Red", "Black", "Emerald"), length] },
  { id: "scarf-print", name: "Printed scarf", detail: "Geometric and floral prints", group: "scarves", image: "scarf-print", alt: "A rail of printed scarves in the shop", photo: "shop" },
  { id: "kurta-blue", name: "Kurta", detail: "Knee length, with a band collar", group: "men", image: "kurta-blue", alt: "Man in a blue kurta", photo: "style", options: [colours("Blue", "White", "Black"), sizes] },
  { id: "abaya-border", name: "Contrast border abaya", detail: "Open front with a wide pale border", group: "abayas", image: "abaya-border", alt: "Black open abaya with a wide cream border", photo: "style", model: "open", options: [colours("Black", "Navy"), length] },
  { id: "ihram-belt", name: "Ihram belt", detail: "Holds the izar, with a pocket for your phone", group: "worship", image: "ihram-belt", alt: "Cotton ihram belt with a zip pocket", photo: "model" },
  { id: "embroidered-grey", name: "Tonal embroidered abaya", detail: "Grey with silver thread work and a matching shawl", group: "abayas", image: "embroidered-grey", alt: "Grey embroidered dress and shawl with silver thread work", photo: "style", options: [colours("Grey", "Black", "Navy"), length] },
  { id: "burqa-cuff", name: "Elastic cuff burqa", detail: "Gathered cuffs that stay in place", group: "burqa", image: "burqa-cuff", alt: "Woman in a black burqa with gathered cuffs and niqab", photo: "style", model: "burqa", options: [colours("Black", "Navy"), length] },
  { id: "kurta-embroidered", name: "Embroidered kurta", detail: "Stitched collar and front panel", group: "men", image: "kurta-embroidered", alt: "Man in a camel kurta with an embroidered collar", photo: "style", options: [colours("Camel", "White", "Black"), sizes] },
  { id: "abaya-piping", name: "Piped open abaya", detail: "Fine piping along the front and cuffs", group: "abayas", image: "abaya-piping", alt: "Black open front abaya with fine piping", photo: "style", model: "open", options: [colours("Black", "Slate grey"), length] },
  { id: "cape", name: "Cape abaya", detail: "Short cape over the shoulders", group: "abayas", image: "cape", alt: "Woman in a black cape and dusty pink hijab", photo: "style", options: [colours("Black", "Navy", "Camel"), length] },
  { id: "underscarf", name: "Underscarf cap", detail: "Keeps a hijab from slipping", group: "scarves", image: "underscarf", alt: "Black underscarf worn under a pale hijab", photo: "style", options: [colours("Black", "White", "Dusty rose", "Navy")] },
  { id: "waistcoat", name: "Waistcoat", detail: "Worn over a kurta or shalwar kameez", group: "men", image: "waistcoat", alt: "Man in a brown waistcoat over a dark shalwar kameez", photo: "style", options: [colours("Brown", "Deep teal", "Black"), sizes], shots: { "Deep teal": "waistcoat-teal" } },
  { id: "sherwani", name: "Sherwani", detail: "Woven gold pattern for the groom", group: "men", image: "sherwani", alt: "Groom in a black and gold sherwani and turban", photo: "style", options: [colours("Black", "Cream"), sizes] },
  { id: "waistcoat-white", name: "Wedding waistcoat set", detail: "White on white with gold buttons", group: "men", image: "waistcoat-white", alt: "Man in a white waistcoat and kurta with gold buttons", photo: "style", options: [colours("White", "Cream"), sizes] },
  { id: "gown-gold", name: "Embroidered occasion dress", detail: "Long sleeves, embroidered all over", group: "abayas", image: "gown-gold", alt: "Pale gold embroidered long sleeve dress", photo: "style", options: [colours("Gold", "Cream"), length] },
  { id: "abaya-leaf", name: "Leaf embroidered abaya", detail: "Open abaya and inner dress with dark leaf motifs", group: "abayas", image: "abaya-leaf", alt: "Woman walking in a sage abaya with dark leaf embroidery and a matching hijab", photo: "style", options: [colours("Sage", "Black", "Mauve"), length] },
  { id: "prayer-dress", name: "Prayer dress", detail: "One piece to slip on for salah", group: "burqa", image: "prayer-dress", alt: "Woman in a white prayer dress in a mosque", photo: "style", options: [colours("White", "Dusty rose", "Black")] },
  { id: "attar", name: "Attar", detail: "Alcohol free roll-on scent. Not for use in ihram", group: "worship", image: "attar", alt: "Three small attar bottles on wood", photo: "style", options: [{ label: "Scent", values: [{ name: "Oud" }, { name: "Musk" }, { name: "Rose" }] }] },
  { id: "kurta-festive", name: "Festive waistcoat set", detail: "Cream with gold motifs", group: "men", image: "kurta-festive", alt: "Man in a cream waistcoat with gold motifs over a matching kurta", photo: "style", options: [colours("Cream", "White"), sizes] },
  { id: "shawl", name: "Men's shawl", detail: "Warm wrap with a fringed end", group: "men", image: "shawl", alt: "Man in a cream shawl and pakol cap", photo: "style", options: [colours("Cream", "Brown", "Grey")] },
  { id: "socks-women", name: "Women's socks", detail: "Soft cotton, opaque", group: "scarves", image: "socks-women", alt: "Three rolled pairs of cotton socks", photo: "style", options: [{ label: "Pack", values: [{ name: "1 pair" }, { name: "3 pairs" }, { name: "6 pairs" }] }] },
  { id: "tasbih-white", name: "Crystal look tasbih", detail: "Clear beads with a white tassel", group: "worship", image: "tasbih-white", alt: "White tasbih resting on a Quran", photo: "style", options: [{ label: "Beads", values: [{ name: "33" }, { name: "99" }] }] },
  { id: "guide", name: "Umrah guide", detail: "The steps in a book you can carry", group: "worship", image: "guide", alt: "Aubergine Umrah guide booklet", photo: "style" },
];

/** The products as the code has them, before any change made in /admin. */
export const base = (id: string) => products.find((p) => p.id === id);
/** What the shop sells now, with /admin changes and added products. Set by CatalogueProvider and by the order API. */
let live = new Map(products.map((p) => [p.id, p]));
export const setLive = (list: Product[]) => { live = new Map(list.map((p) => [p.id, p])); };
export const find = (id: string) => live.get(id);

/** Pictures from /admin are named u- plus a code and come from the shop's store. The rest are files in public/img. */
export const isUpload = (image: string) => /^u-[0-9a-f]{16}$/.test(image);
export function pic(image: string, small = false): string {
  if (!isUpload(image)) return `/img/${image}${small ? "-s" : ""}.webp`;
  if (process.env.NEXT_PUBLIC_PORTABLE === "1") { try { return localStorage.getItem(`uk-abaya-pic:${image}`) ?? ""; } catch { return ""; } }
  return `/api/photo/${image}${small ? "-s" : ""}`;
}
/** Picture for the chosen colour, if there is one. */
export const shotFor = (p: Product, picks: string[]) => p.shots?.[picks[0]] ?? p.image;
export const defaults = (p: Product) => (p.options ?? []).map((o) => o.values[0].name);
/** Keeps earlier choices this product still offers, and fills in the rest. */
export const carry = (p: Product, from: string[]) => (p.options ?? []).map((o) => o.values.find((v) => from.includes(v.name))?.name ?? o.values[0].name);

/** One bag line = product id plus its choices, for example `abaya-plain|Navy|Plain|56"`. */
export const lineKey = (id: string, picks: string[] = []) => [id, ...picks].join("|");
export type Line = { id: string; name: string; src: string; choices: string };
/** A line that can be bought now. Anything the shop does not offer gives nothing. */
export function lookup(key: string): Line | undefined {
  const [id, ...picks] = key.split("|");
  // Bags saved by the first version of the site used one id per rail colour.
  const old = railColours.find((c) => c.id === id);
  if (old && !picks.length) return { id: "abaya-plain", name: "Plain abaya", src: "/img/rail-sm.webp", choices: `Colour: ${old.name}` };
  const p = find(id);
  if (!p) return;
  const o = p.options ?? [];
  if (picks.length && (picks.length !== o.length || !o.every((x, i) => x.values.some((v) => v.name === picks[i])))) return;
  return { id, name: p.name, src: pic(shotFor(p, picks), true), choices: picks.map((v, i) => `${o[i].label}: ${v}`).join(", ") };
}
/** A line in an order. It still reads well after the shop changes a product's choices or removes it. */
export function ordered(key: string): Line {
  const [id, ...picks] = key.split("|"), p = find(id);
  return lookup(key) ?? { id, name: p?.name ?? "Item no longer listed", src: p ? pic(p.image, true) : "", choices: picks.join(", ") };
}
