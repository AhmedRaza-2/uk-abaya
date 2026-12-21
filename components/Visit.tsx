import { mapPaths } from "@/lib/map-data";
import { helloMessage, shop, waLink } from "@/lib/shop";
import { WhatsApp } from "./Icons";
import { OpenNow } from "./OpenNow";

const marks: [number, number, string, "start" | "end"][] = [
  [589, 381, "Servis Shoes", "start"], [605, 338, "Masjid Al Ehsan", "start"],
  [433, 250, "Madina Cash & Carry", "end"], [549, 462, "National Bank", "start"], [384, 309, "G-9 Markaz bus stop", "end"],
];

export function Visit() {
  return (
    <section id="visit" className="visit" aria-labelledby="visit-h">
      <a className="map" href={shop.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Open UK Abaya in Google Maps">
        <svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path className="m-park" d={mapPaths.park} /><path className="m-build" d={mapPaths.building} />
          <path className="m-lane" d={mapPaths.lane} /><path className="m-street" d={mapPaths.street} /><path className="m-main" d={mapPaths.main} />
          {marks.map(([x, y, t, a]) => <g key={t}><circle cx={x} cy={y} r={5} /><text x={a === "start" ? x + 11 : x - 11} y={y + 5} textAnchor={a}>{t}</text></g>)}
          <g transform="translate(476 322)"><path className="pin" d="M24 0a27 27 0 0 1 27 27c0 18-20 24-27 36C17 51-3 45-3 27A27 27 0 0 1 24 0Z" /><g transform="translate(9.500 8) scale(.6)"><path style={{ fill: "var(--marble)" }} d="M18.500 3.500C21 8 27 8 29.500 3.500L35 6.200C41.500 14 45.400 28 47 40.200L38.400 42.400L34.900 28C35.600 37 38 46 41.500 52.600C30 56.200 18 56.200 6.500 52.600C10 46 12.400 37 13.100 28L9.600 42.400L1 40.200C2.600 28 6.500 14 13 6.200Z" /><path style={{ fill: "var(--gold)" }} d="M13.300 23.200C20 25 28 25 34.700 23.200L35 27.200C28 29 20 29 13 27.200Z" /></g></g>
        </svg>
        <span className="osm">Map data © OpenStreetMap contributors</span>
      </a>
      <div className="visit-t">
        <h2 id="visit-h">Come and feel the fabric</h2>
        <dl>
          <div><dt>Address</dt><dd>{shop.addressLines.map((l) => <span key={l}>{l}</span>)}<span>Plus code {shop.plusCode}</span></dd></div>
          <div><dt>Hours</dt><dd><OpenNow /></dd></div>
          <div><dt>Phone</dt><dd><a href={shop.phoneHref}>{shop.phoneDisplay}</a></dd></div>
          <div><dt>Google rating</dt><dd><a href={shop.mapsUrl} target="_blank" rel="noopener noreferrer">{shop.rating} out of 5</a></dd></div>
        </dl>
        <div className="row">
          <a className="btn btn-solid" href={shop.directionsUrl} target="_blank" rel="noopener noreferrer">Get directions</a>
          <a className="btn btn-line" href={waLink(helloMessage)} target="_blank" rel="noopener noreferrer"><WhatsApp />WhatsApp us</a>
        </div>
      </div>
    </section>
  );
}
