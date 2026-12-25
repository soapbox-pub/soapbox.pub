/**
 * concordprotocol.org's index.html (gzip, 8.5 KB), the same bytes from all
 * three. Median requests per second of three rounds.
 */
const RESULTS = [
  { name: "npanel", rps: 41549, color: "#ff8a1f" },
  { name: "nginx", rps: 36852, color: "#0a8cf0" },
  { name: "Caddy", rps: 8891, color: "#7c52e0" },
];

/** Requests per second, drawn to scale. */
export function Benchmark() {
  return (
    <dl className="space-y-5">
      {RESULTS.map((r) => (
        <div key={r.name}>
          <div className="flex items-baseline justify-between gap-4 font-display text-2xl font-extrabold">
            <dt>{r.name}</dt>
            <dd className="tabular-nums">{r.rps.toLocaleString("en-US")}</dd>
          </div>
          <div className="mt-1.5 h-7 rounded-full bg-soap-mist" aria-hidden="true">
            <div className="h-full rounded-full" style={{ width: `${(r.rps / RESULTS[0].rps) * 100}%`, backgroundColor: r.color }} />
          </div>
        </div>
      ))}
    </dl>
  );
}
