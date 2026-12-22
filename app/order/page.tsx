import type { Metadata } from "next";
import { CatalogueProvider } from "@/components/Catalogue";
import { MyOrders } from "@/components/MyOrders";
import { forVisitors } from "@/lib/settings";
import { readSettings } from "@/lib/settings-store";
export const metadata: Metadata = { title: "Your orders | UK Abaya", robots: { index: false }, alternates: { canonical: "/order" }, referrer: "no-referrer" };
export const revalidate = 300;
export default async function Page() { return <CatalogueProvider settings={forVisitors(await readSettings())}><MyOrders /></CatalogueProvider>; }
