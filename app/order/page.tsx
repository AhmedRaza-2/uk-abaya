import type { Metadata } from "next";
import { MyOrders } from "@/components/MyOrders";
export const metadata: Metadata = { title: "Your orders | UK Abaya", robots: { index: false }, alternates: { canonical: "/order" } };
export default function Page() { return <MyOrders />; }
