import type { Metadata } from "next";
import { AdminGate } from "@/components/AdminGate";
export const metadata: Metadata = { title: "Shop admin | UK Abaya", robots: { index: false, follow: false }, alternates: { canonical: "/admin" } };
export default function Page() { return <AdminGate />; }
