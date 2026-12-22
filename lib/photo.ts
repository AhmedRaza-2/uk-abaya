/** The picture type, read from the file itself and not from its name. Only these two are accepted. */
export function photoType(b: Uint8Array): "image/webp" | "image/jpeg" | null {
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b.length > 200 && at(0, "RIFF") && at(8, "WEBP")) return "image/webp";
  if (b.length > 200 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}
