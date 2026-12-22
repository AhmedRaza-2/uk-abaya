export type Step = { id: string; name: string; place: string; body: string[]; bring: string[]; caption: string };

export const steps: Step[] = [
  {
    id: "ihram", name: "Ihram", place: "Before the miqat",
    body: [
      "Bathe, then put on ihram. Men wear two unstitched white pieces. Women wear their own loose, modest clothes, with the face uncovered and no gloves.",
      "Make your intention for Umrah before you cross the miqat, then keep reciting the Talbiyah. If you fly from Islamabad to Jeddah, you cross it in the air, so change before you board or on the plane.",
    ],
    bring: ["ihram-set", "ihram-belt", "abaya-navy"], caption: "In ihram, on the way to the Kaaba",
  },
  {
    id: "tawaf", name: "Tawaf", place: "Around the Kaaba",
    body: [
      "Walk around the Kaaba seven times, anticlockwise, with the Kaaba on your left. Each round starts and ends at the Black Stone.",
      "Afterwards pray two rakats, near Maqam Ibrahim if there is room, and drink Zamzam.",
    ],
    bring: ["tasbih", "janamaz", "socks-women"], caption: "Seven rounds, anticlockwise",
  },
  {
    id: "sai", name: "Sa'i", place: "Between Safa and Marwah",
    body: [
      "Walk between the hills of Safa and Marwah seven times. Safa to Marwah counts as one, and Marwah back to Safa counts as two.",
      "You begin at Safa, so the seventh walk ends at Marwah.",
    ],
    bring: ["guide", "hijab"], caption: "Seven walks, from Safa to Marwah",
  },
  {
    id: "halq", name: "Halq or taqsir", place: "After sa'i",
    body: [
      "Men shave the head or shorten the hair all over. Women trim about a fingertip's length from the ends.",
      "Your Umrah is complete and the limits of ihram are lifted.",
    ],
    bring: ["cap", "thobe-white", "hijab"], caption: "Umrah complete",
  },
];

export const talbiyah = {
  arabic: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
  meaning: "Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise, blessing and dominion are Yours. You have no partner.",
};

/** `product` marks lines the shop can supply. */
export const packing: { id: string; label: string; who: "both" | "women" | "men"; product?: string }[] = [
  { id: "ihram", label: "Ihram set, and a spare", who: "men", product: "ihram-set" },
  { id: "abayas", label: "Two or three loose abayas", who: "women", product: "abaya-navy" },
  { id: "hijabs", label: "Hijabs that stay in place", who: "women", product: "hijab" },
  { id: "cap", label: "Prayer cap for after ihram", who: "men", product: "cap" },
  { id: "janamaz", label: "Light janamaz", who: "both", product: "janamaz" },
  { id: "tasbih", label: "Tasbih", who: "both", product: "tasbih" },
  { id: "guide", label: "Umrah guide with duas", who: "both", product: "guide" },
  { id: "passport", label: "Passport, visa and copies", who: "both" },
  { id: "sandals-m", label: "Sandals that leave the ankle and top of the foot open", who: "men" },
  { id: "sandals-w", label: "Comfortable shoes, already worn in", who: "women" },
  { id: "belt", label: "Ihram belt with a pocket", who: "men", product: "ihram-belt" },
  { id: "prayer", label: "Prayer dress or long khimar", who: "women", product: "prayer-dress" },
  { id: "socks", label: "Cotton socks for walking on marble", who: "women", product: "socks-women" },
  { id: "soap", label: "Unscented soap and lotion for ihram", who: "both" },
  { id: "medicine", label: "Your medicines and prescription", who: "both" },
];
