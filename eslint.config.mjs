import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [...next, ...ts, { ignores: [".next/**", "out/**", "artifact/**", ".vercel/**"] },
  // Images are pre-sized WebP files with srcset, so the same build works on any static host.
  { rules: { "@next/next/no-img-element": "off" } }];
export default config;
