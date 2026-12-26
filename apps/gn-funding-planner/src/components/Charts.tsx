import { useState } from "react";
import { ComparisonResult, FundingParams, money, shortMoney } from "../engine";

interface StackProps {
  comp: ComparisonResult;
}

const SEGMENTS = [
  { key: "C", label: "CMF", color: "#059669" },
  { key: "A", label: "IP Fund", color: "#34d399" },
  { key: "I", label: "NRC IRAP", color: "#f59e0b" },
  { key: "P", label: "Partner", color: "#6366f1" },
  { key: "oid", label: "OIDMTC (40%)", color: "#0ea5e9" },
  { key: "rd", label: "SR&ED + OITC", color: "#8b5cf6" },
  { key: "net", label: "Studio Net Cost", color: "#e2e8f0" },
] as const;

export function FundingStackChart({ comp }: StackProps) {
  const { r, without } = comp;
  const maxVal = Math.max(r.B, r.B - r.net, r.B - without.net, 1);

  const getVal = (res: typeof r, key: (typeof SEGMENTS)[number]["key"]) => {
    if (key === "rd") return res.fed + res.oitc;
    if (key === "net") return Math.max(0, res.net);
    return Math.max(0, res[key]);
  };

  const rows = [
    { title: "Selected Plan", res: r },
    { title: "Without CMF", res: without },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.title} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">{row.title}</span>
              <span className="tabular-nums font-semibold text-slate-900">
                Studio net:{" "}
                <span className={row.res.net < 0 ? "text-emerald-600" : "text-slate-900"}>
                  {money(row.res.net)}
                </span>
              </span>
            </div>
            <div className="flex h-7 w-full overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200/80">
              {SEGMENTS.map((seg) => {
                const v = getVal(row.res, seg.key);
                const w = (v / maxVal) * 100;
                if (w <= 0.2) return null;
                return (
                  <div
                    key={seg.key}
                    style={{ width: `${w}%`, backgroundColor: seg.color }}
                    className="h-full transition-all duration-300 first:rounded-l-lg last:rounded-r-lg"
                    title={`${seg.label}: ${money(v)}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
        {SEGMENTS.map((seg) => {
          const v = getVal(r, seg.key);
          if (v <= 0 && seg.key !== "net") return null;
          return (
            <div key={seg.key} className="flex items-center gap-1.5 text-xs text-slate-600">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-xs ring-1 ring-black/5"
                style={{ backgroundColor: seg.color }}
              />
              <span>{seg.label}</span>
              <span className="tabular-nums font-semibold text-slate-900">
                {shortMoney(seg.key === "net" ? r.net : v)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface CashBridgeProps {
  comp: ComparisonResult;
}

export function CashBridgeChart({ comp }: CashBridgeProps) {
  const { r, without } = comp;
  const [selectedMonth, setSelectedMonth] = useState<number>(r.peakMonth);

  const activeM = Math.max(1, Math.min(30, selectedMonth));
  const pt = r.timeline[activeM - 1];
  const ptNoCmf = without.timeline[activeM - 1];

  const W = 640;
  const H = 250;
  const padL = 62;
  const padR = 16;
  const padT = 18;
  const padB = 34;

  const allVals = [
    0,
    ...r.timeline.map((t) => t.draw),
    ...without.timeline.map((t) => t.draw),
  ];
  const maxY = Math.max(10000, ...allVals);
  const minY = Math.min(0, ...allVals);
  const spanY = Math.max(1, maxY - minY);

  const xOf = (m: number) => padL + ((W - padL - padR) * (m - 1)) / 29;
  const yOf = (v: number) => padT + ((H - padT - padB) * (maxY - v)) / spanY;

  const pathOf = (arr: typeof r.timeline) =>
    arr
      .map((t, i) => `${i === 0 ? "M" : "L"}${xOf(t.m).toFixed(1)} ${yOf(t.draw).toFixed(1)}`)
      .join(" ");

  const areaPath =
    pathOf(r.timeline) +
    ` L${xOf(30).toFixed(1)} ${yOf(0).toFixed(1)} L${xOf(1).toFixed(1)} ${yOf(0).toFixed(1)} Z`;

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const monthTicks = [1, 6, 12, 18, 24, 30];

  return (
    <div className="space-y-4">
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="30-month cumulative cash bridge chart"
        >
          <defs>
            <linearGradient id="bridgeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridSteps.map((s) => {
            const v = minY + spanY * s;
            const y = yOf(v);
            return (
              <g key={s}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] tabular-nums"
                >
                  {shortMoney(v)}
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            x2={W - padR}
            y1={yOf(0)}
            y2={yOf(0)}
            stroke="#94a3b8"
            strokeWidth="1.2"
          />

          <path d={areaPath} fill="url(#bridgeFill)" />

          <path
            d={pathOf(without.timeline)}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          <path d={pathOf(r.timeline)} fill="none" stroke="#059669" strokeWidth="2.5" />

          {/* Peak marker */}
          <circle
            cx={xOf(r.peakMonth)}
            cy={yOf(r.peak)}
            r="5"
            fill="#d97706"
            stroke="#ffffff"
            strokeWidth="2"
          />

          {/* Selected month vertical guide */}
          <line
            x1={xOf(activeM)}
            x2={xOf(activeM)}
            y1={padT}
            y2={H - padB}
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.45"
          />
          <circle
            cx={xOf(activeM)}
            cy={yOf(pt.draw)}
            r="5"
            fill="#0f172a"
            stroke="#ffffff"
            strokeWidth="2"
          />

          {monthTicks.map((m) => (
            <text
              key={m}
              x={xOf(m)}
              y={H - 10}
              textAnchor={m === 30 ? "end" : "middle"}
              className="fill-slate-500 text-[11px] tabular-nums"
            >
              M{m}
            </text>
          ))}

          {/* Interactive hit targets */}
          {r.timeline.map((t) => (
            <rect
              key={t.m}
              x={xOf(t.m) - 10}
              y={padT}
              width={20}
              height={H - padT - padB}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setSelectedMonth(t.m)}
              onClick={() => setSelectedMonth(t.m)}
            />
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-emerald-600" />
            Selected plan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            Without CMF
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            Peak (M{r.peakMonth}: {shortMoney(r.peak)})
          </span>
        </div>
      </div>

      {/* Month inspector strip */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-700">
            Inspect Month {activeM} Cash Position
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedMonth(r.peakMonth)}
              className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100"
            >
              Jump to Peak (M{r.peakMonth})
            </button>
          </div>
        </div>
        <input
          type="range"
          min={1}
          max={30}
          step={1}
          value={activeM}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          aria-label="Inspect month"
          className="mb-3"
        />
        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/80">
            <div className="text-[11px] text-slate-500">Cumul. Cash Draw</div>
            <div className="tabular-nums font-semibold text-slate-900">{money(pt.draw)}</div>
          </div>
          <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/80">
            <div className="text-[11px] text-slate-500">Without CMF Draw</div>
            <div className="tabular-nums font-semibold text-slate-700">{money(ptNoCmf.draw)}</div>
          </div>
          <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/80">
            <div className="text-[11px] text-slate-500">Monthly Spend</div>
            <div className="tabular-nums font-semibold text-slate-900">{money(pt.spend)}</div>
          </div>
          <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/80">
            <div className="text-[11px] text-slate-500">Inflows This Month</div>
            <div className="tabular-nums font-semibold text-emerald-700">
              {money(pt.cmf + pt.oc + pt.nrc + pt.cash + pt.tax)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface RecoupmentProps {
  comp: ComparisonResult;
  params: FundingParams;
}

export function RecoupmentChart({ comp, params }: RecoupmentProps) {
  const { r, without, rate, retained, cross } = comp;
  const maxSales = Math.max(
    params.sales * 1.25,
    cross ? cross * 1.35 : 0,
    5000000
  );

  const steps = 20;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const s = (maxSales * i) / steps;
    const withCmf = s * retained - rate * s - r.net;
    const noCmf = s * retained - without.net;
    return { s, withCmf, noCmf };
  });

  const W = 640;
  const H = 250;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 34;

  const allY = [0, ...points.flatMap((p) => [p.withCmf, p.noCmf])];
  const maxY = Math.max(10000, ...allY);
  const minY = Math.min(0, ...allY);
  const spanY = Math.max(1, maxY - minY);

  const xOf = (s: number) => padL + ((W - padL - padR) * s) / maxSales;
  const yOf = (v: number) => padT + ((H - padT - padB) * (maxY - v)) / spanY;

  const pathWith = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.s).toFixed(1)} ${yOf(p.withCmf).toFixed(1)}`)
    .join(" ");
  const pathNo = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.s).toFixed(1)} ${yOf(p.noCmf).toFixed(1)}`)
    .join(" ");

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => maxSales * f);

  return (
    <div className="space-y-3">
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="7-year gross sales vs pre-tax profit crossover chart"
        >
          {gridSteps.map((s) => {
            const v = minY + spanY * s;
            const y = yOf(v);
            return (
              <g key={s}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] tabular-nums"
                >
                  {shortMoney(v)}
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            x2={W - padR}
            y1={yOf(0)}
            y2={yOf(0)}
            stroke="#94a3b8"
            strokeWidth="1.2"
          />

          <path
            d={pathNo}
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <path d={pathWith} fill="none" stroke="#059669" strokeWidth="2.5" />

          {/* Crossover marker */}
          {cross !== null && cross <= maxSales && (
            <g>
              <line
                x1={xOf(cross)}
                x2={xOf(cross)}
                y1={padT}
                y2={H - padB}
                stroke="#d97706"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <circle
                cx={xOf(cross)}
                cy={yOf(cross * retained - without.net)}
                r="5"
                fill="#d97706"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Current sales indicator */}
          {params.sales <= maxSales && (
            <circle
              cx={xOf(params.sales)}
              cy={yOf(comp.profit)}
              r="5"
              fill="#0f172a"
              stroke="#ffffff"
              strokeWidth="2"
            />
          )}

          {xTicks.map((v, idx) => (
            <text
              key={idx}
              x={xOf(v)}
              y={H - 10}
              textAnchor={idx === xTicks.length - 1 ? "end" : "middle"}
              className="fill-slate-500 text-[11px] tabular-nums"
            >
              {shortMoney(v)}
            </text>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-emerald-600" />
          With CMF (pre-tax profit)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-500" />
          Without CMF
        </span>
        {cross !== null && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            Crossover: {shortMoney(cross)} gross
          </span>
        )}
      </div>
    </div>
  );
}
