import Link from "next/link";
import { Mark } from "@/components/Logo";
export default function NotFound() {
  return <main className="lost"><Mark size={72} /><h1>This page does not exist</h1><p>The link may be old or mistyped.</p><Link className="btn btn-solid" href="/#shop">Go to the shop</Link></main>;
}
