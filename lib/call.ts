/** Calls the site's own API. Never throws: a lost connection is an answer too. */
export async function call(path: string, method = "GET", body?: unknown, ms = 20_000) {
  try {
    const form = body instanceof FormData;
    // keepalive lets a save finish when the phone switches to WhatsApp. Browsers allow it only for small requests.
    const text = body === undefined || form ? undefined : JSON.stringify(body);
    const r = await fetch(`/api/${path}`, { method, body: form ? body : text, headers: text ? { "Content-Type": "application/json" } : undefined, keepalive: !!text && text.length < 30_000, signal: AbortSignal.timeout(ms) });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
  } catch { return { ok: false, status: 0, data: { error: "No connection. Check the internet and try again." } }; }
}
