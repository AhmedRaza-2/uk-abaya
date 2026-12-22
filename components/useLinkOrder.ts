"use client";
import { useEffect } from "react";
import { codeIn, unpack, type Order } from "@/lib/order";

/** Reads an order from the page link once, then tidies the address bar. */
export function useLinkOrder(got: (o: Order | null) => void) {
  useEffect(() => {
    const read = () => {
      const code = codeIn(location.hash);
      if (!code) return;
      got(unpack(code));
      history.replaceState(null, "", location.pathname + location.search);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
