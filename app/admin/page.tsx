import type { Metadata } from "next";
import { Admin } from "@/components/Admin";
export const metadata: Metadata = { title: "Shop orders | UK Abaya", robots: { index: false, follow: false }, alternates: { canonical: "/admin" } };
export default function Page() { return <Admin />; }
