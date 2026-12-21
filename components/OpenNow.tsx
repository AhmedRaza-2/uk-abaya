"use client";
import { useSyncExternalStore } from "react";
import { shop } from "@/lib/shop";

const tick = (fn: () => void) => { const t = setInterval(fn, 60_000); return () => clearInterval(t); };
const hour = () => Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Karachi" }).format(new Date()));

/** Server output shows the plain hours; the browser adds whether the shop is open right now. */
export function OpenNow() {
  const h = useSyncExternalStore(tick, hour, () => -1);
  if (h < 0) return <>{shop.hours.label}</>;
  const open = h >= shop.hours.open && h < shop.hours.close;
  return <><strong className={open ? "is-open" : ""}>{open ? "Open now" : "Closed now"}</strong>, {shop.hours.label}</>;
}
