import type { Model3D } from "@/lib/products";
export const SHOW = "uk-abaya:3d";
export type ShowDetail = { model: Model3D; picks: string[] };
/** Bring the 3D section into view with this item and these choices. */
export function showIn3D(model: Model3D, picks: string[]) {
  window.dispatchEvent(new CustomEvent<ShowDetail>(SHOW, { detail: { model, picks } }));
  document.getElementById("studio")?.scrollIntoView();
}
