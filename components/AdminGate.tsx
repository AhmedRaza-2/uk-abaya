"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { call } from "@/lib/call";
import { portable } from "@/lib/order";
import { setLive } from "@/lib/products";
import { itemsOf, noSettings, type Settings } from "@/lib/settings";
import { Admin } from "./Admin";
import { AdminReport } from "./AdminReport";
import { AdminCodes, AdminItems, AdminShop } from "./AdminSettings";
import { previewSettings, savePreview } from "./Catalogue";
import { Logo } from "./Logo";
import { isOrderLink } from "./useLinkOrder";
import { useShopOrders } from "./useShopOrders";

const views = [["orders", "Orders"], ["items", "Products"], ["codes", "Discounts"], ["report", "Reports"], ["shop", "Shop details"]] as const;
type View = (typeof views)[number][0];
export type Save = (s: Settings) => Promise<string | null>;
export function AdminGate() {
  const [state, setState] = useState<"wait" | "out" | "in">("wait");
  const [settings, setSettings] = useState<Settings>(noSettings);
  const [loaded, setLoaded] = useState(false);
  const [store, setStore] = useState("");
  const [err, setErr] = useState("");
  const [view, setView] = useState<View>("orders");
  const [dirty, setDirty] = useState(false);
  const online = state === "in" && loaded && !portable && store !== "none";
  const orders = useShopOrders(online, () => setState("out"));
  // Names and pictures in orders come from the same list as the products page.
  useMemo(() => setLive(itemsOf(settings)), [settings]);
  const waiting = state === "in" ? orders.list.filter((o) => o.status === "new").length : 0;
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ""}Shop admin | UK Abaya`; }, [waiting]);

  const load = async () => {
    if (portable) { setSettings(previewSettings()); setLoaded(true); setState("in"); return; }
    const r = await call("admin/settings");
    if (r.status === 401) { setState("out"); return; }
    setLoaded(r.ok); setErr(r.ok ? "" : r.data.error);
    if (r.ok) { setSettings(r.data.settings); setStore(r.data.store); }
    setState("in");
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stay);
    return () => window.removeEventListener("beforeunload", stay);
  }, [dirty]);

  const save: Save = async (s) => {
    if (portable) { savePreview(s); setSettings(s); setDirty(false); return null; }
    const r = await call("admin/settings", "PUT", { ...s, rev: settings.rev });
    if (r.ok) { setSettings(r.data.settings); setDirty(false); return null; }
    return r.data.error ?? "Nothing was saved. Try again in a minute.";
  };
  const go = (v: View) => { if (v !== view && (!dirty || confirm("You have changes that are not saved. Leave without saving?"))) { setDirty(false); setView(v); } };
  // An order link opened while another page is showing.
  useEffect(() => { const on = () => { if (isOrderLink(location.hash)) go("orders"); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); });
  const leave = async () => { if (dirty && !confirm("You have changes that are not saved. Log out anyway?")) return; await call("admin/session", "DELETE"); setDirty(false); setSettings(noSettings); setState("out"); };

  return (
    <div className="desk">
      <header className="desk-top"><div className="wrap">
        <a href={portable ? "./index.html" : "/"} aria-label="UK Abaya home"><Logo /></a>
        {state === "in" && <nav className="desk-nav" aria-label="Admin">
          {views.map(([id, l]) => <button key={id} aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>{l}{id === "orders" && waiting > 0 && <b><span className="sr">, </span>{waiting}<span className="sr"> new</span></b>}</button>)}
          {!portable && <button onClick={leave}>Log out</button>}
        </nav>}
      </div></header>
      <main className="wrap">
        {state === "wait" && <p role="status">Opening</p>}
        {state === "out" && <Login done={load} />}
        {state === "in" && <>
          {portable && <p className="alert calm">This is a preview, so it opens without a login and changes stay in this browser. On the real website this page asks for a username and password.</p>}
          {err && <p className="alert" role="alert">{err}</p>}
          {store === "none" && <p className="alert">{view === "orders" ? "Orders are not shared between phones yet." : "Changes cannot be saved yet."} In Vercel, open this project, choose Storage, add Upstash for Redis, then redeploy.</p>}
          {!loaded && <button className="btn btn-solid" onClick={load}>Try again</button>}
          {view === "orders" && loaded && <Admin settings={settings} orders={orders} />}
          {view === "codes" && loaded && <AdminCodes start={settings} save={save} dirty={setDirty} />}
          {view === "report" && loaded && <AdminReport orders={orders} />}
          {view === "items" && loaded && <AdminItems start={settings} save={save} dirty={setDirty} />}
          {view === "shop" && loaded && <AdminShop start={settings} save={save} dirty={setDirty} />}
        </>}
      </main>
    </div>
  );
}

function Login({ done }: { done: () => Promise<void> }) {
  const [user, setUser] = useState(""), [password, setPassword] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !password) { setErr("Enter your username and password."); return; }
    setBusy(true); setErr("");
    const r = await call("admin/session", "POST", { user, password });
    if (r.ok) await done(); else setErr(r.data.error ?? "Login did not work. Try again in a minute.");
    setBusy(false);
  };
  return (
    <form className="login" onSubmit={go} noValidate>
      <h1>Shop login</h1>
      <div className="bag-form">
        <label>Username<input id="a-user" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
        <label>Password<input id="a-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn btn-solid" disabled={busy}>{busy ? "Logging in" : "Log in"}</button>
    </form>
  );
}
