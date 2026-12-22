"use client";
import { useEffect } from "react";

/** Reads the part of an order link after # once, then tidies the address bar. */
export function useLinkOrder(got: (hash: string) => void) {
  useEffect(() => {
    const read = () => {
      const h = location.hash;
      if (!isOrderLink(h)) return;
      history.replaceState(null, "", location.pathname + location.search);
      got(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
export const isOrderLink = (hash: string) => /^#(o|id|t)=/.test(hash);
