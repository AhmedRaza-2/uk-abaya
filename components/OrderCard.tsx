import { itemsTotal, rupees, showPhone, statusName, total, type Order } from "@/lib/order";
import { ordered } from "@/lib/products";

const steps = ["new", "confirmed", "sent", "done"] as const;
export const when = (o: Order) => new Date(o.at * 60_000).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function Progress({ o }: { o: Order }) {
  if (o.status === "cancelled") return <p className="badge-no">This order was cancelled</p>;
  const at = steps.indexOf(o.status);
  const names = ["Order placed", "Confirmed by the shop", o.how === "Delivery" ? "On its way" : "Ready to collect", "Completed"];
  return <ol className="progress">{names.map((n, i) => <li key={n} className={i <= at ? "on" : ""} aria-current={i === at ? "step" : undefined}>{n}</li>)}</ol>;
}
export function Lines({ o }: { o: Order }) {
  return (
    <>
      <ul className="o-lines">
        {o.lines.map(([k, q], i) => {
          const l = ordered(k), p = o.prices?.[i];
          return <li key={k}><img src={l.src || undefined} alt="" width={56} height={70} /><div><strong>{l.name}</strong>{l.choices && <span>{l.choices}</span>}<span>Quantity {q}</span></div>{!!p && <b>{rupees(p * q)}</b>}</li>;
        })}
      </ul>
      {itemsTotal(o) > 0 && <dl className="o-sum">{!!o.off && <div><dt>Discount{o.code ? ` (${o.code})` : ""}</dt><dd>-{rupees(o.off)}</dd></div>}{!!o.delivery && <div><dt>Delivery</dt><dd>{rupees(o.delivery)}</dd></div>}<div><dt>Total</dt><dd>{rupees(total(o))}</dd></div></dl>}
    </>
  );
}
export function Who({ o }: { o: Order }) {
  return (
    <dl className="o-who">
      <div><dt>Name</dt><dd>{o.name}</dd></div><div><dt>Phone</dt><dd>{showPhone(o.phone)}</dd></div>
      <div><dt>{o.how}</dt><dd>{o.how === "Delivery" ? o.address : "From G-9 Markaz"}</dd></div>
      {o.date && <div><dt>Needed by</dt><dd>{o.date}</dd></div>}{o.track && <div><dt>Courier</dt><dd>{o.track}</dd></div>}{o.note && <div><dt>Note</dt><dd>{o.note}</dd></div>}
    </dl>
  );
}
export const label = (o: Order) => statusName[o.status];
