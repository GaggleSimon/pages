import { useState } from "react";
import { SlidersHorizontal, AlertTriangle, ChevronDown } from "lucide-react";
import { CmfStream, FundingParams, ProjectStage, money, shortMoney } from "../engine";
import { InfoTip, type InfoKey } from "./InfoTip";

interface ControlsProps {
  params: FundingParams;
  onChange: <K extends keyof FundingParams>(key: K, value: FundingParams[K]) => void;
  onStressTestCliff: () => void;
}

interface SliderRowProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  hint?: string;
  info?: InfoKey;
  onChange: (val: number) => void;
}

function SliderRow({ id, label, value, min, max, step = 1, display, hint, info, onChange }: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="inline-flex items-center gap-0.5">
          <label htmlFor={id} className="text-xs font-medium text-slate-700">
            {label}
          </label>
          {info && <InfoTip topic={info} />}
        </span>
        <output htmlFor={id} className="tabular-nums text-xs font-semibold text-slate-900">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="text-[11px] leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}

const GROUPS = [
  { id: "mix", label: "Project Mix" },
  { id: "labour", label: "Labour & Location" },
  { id: "funding", label: "Funding Apps" },
  { id: "tax", label: "R&D & Tax" },
] as const;

export function ControlsPanel({ params, onChange, onStressTestCliff }: ControlsProps) {
  const [openGroup, setOpenGroup] = useState<(typeof GROUPS)[number]["id"]>("mix");
  const otherPct = Math.max(0, 100 - params.labour - params.marketing);
  const onContractorsPct = Math.max(0, 100 - params.employee - params.foreign);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Model Parameters</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          All CAD
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {GROUPS.map((g) => {
          const isOpen = openGroup === g.id;
          return (
            <div key={g.id}>
              <button
                type="button"
                onClick={() => setOpenGroup(g.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 hover:bg-slate-50"
              >
                <span>{g.label}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="space-y-4 px-4 pb-4 pt-1">
                  {g.id === "mix" && (
                    <>
                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-0.5">
                          <label htmlFor="stage" className="text-xs font-medium text-slate-700">
                            Project Stage
                          </label>
                          <InfoTip topic="stage" />
                        </span>
                        <select
                          id="stage"
                          value={params.stage}
                          onChange={(e) => onChange("stage", e.target.value as ProjectStage)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
                        >
                          <option value="game">Full Game Production</option>
                          <option value="slice">Prototyping / Vertical Slice</option>
                          <option value="tools">Internal R&amp;D / Engine Tooling</option>
                        </select>
                      </div>

                      <SliderRow
                        id="budget"
                        label="Total Project Budget"
                        value={params.budget}
                        min={50000}
                        max={10000000}
                        step={10000}
                        display={money(params.budget)}
                        info="budget"
                        onChange={(v) => onChange("budget", v)}
                      />
                      <SliderRow
                        id="labour"
                        label="Development Labour Share"
                        value={params.labour}
                        min={0}
                        max={100}
                        display={`${params.labour}% (${shortMoney((params.budget * params.labour) / 100)})`}
                        info="labourShare"
                        onChange={(v) => onChange("labour", v)}
                      />
                      <SliderRow
                        id="marketing"
                        label="Marketing Budget Share"
                        value={params.marketing}
                        min={0}
                        max={100}
                        display={`${params.marketing}% (${shortMoney((params.budget * params.marketing) / 100)})`}
                        hint="CMF production requires 25% to 50% marketing; prototyping requires 10% to 25%."
                        info="marketing"
                        onChange={(v) => onChange("marketing", v)}
                      />

                      <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                        <div className="mb-1.5 flex justify-between font-medium">
                          <span>Labour {params.labour}%</span>
                          <span>Mktg {params.marketing}%</span>
                          <span>Other {otherPct}%</span>
                        </div>
                        <div className="flex h-2 overflow-hidden rounded-full bg-slate-200">
                          <div style={{ width: `${params.labour}%` }} className="bg-slate-800" />
                          <div style={{ width: `${params.marketing}%` }} className="bg-emerald-500" />
                          <div style={{ width: `${otherPct}%` }} className="bg-slate-300" />
                        </div>
                      </div>
                    </>
                  )}

                  {g.id === "labour" && (
                    <>
                      <SliderRow
                        id="employee"
                        label="Ontario Employees (% of Labour)"
                        value={params.employee}
                        min={0}
                        max={100}
                        display={`${params.employee}%`}
                        info="ontarioEmployees"
                        onChange={(v) => onChange("employee", v)}
                      />
                      <SliderRow
                        id="foreign"
                        label="Non-Ontario Contractors (% of Labour)"
                        value={params.foreign}
                        min={0}
                        max={100}
                        display={`${params.foreign}%`}
                        hint={`Ontario contractors: ${onContractorsPct}%. Crossing 20% non-Ontario labour triggers the OIDMTC 80/25 cliff.`}
                        info="foreignContractors"
                        onChange={(v) => onChange("foreign", v)}
                      />
                      <SliderRow
                        id="domestic"
                        label="Canadian Share of Non-Labour Costs"
                        value={params.domestic}
                        min={0}
                        max={100}
                        display={`${params.domestic}%`}
                        hint="CMF requires at least 75% total Canadian production costs."
                        info="canadianCost"
                        onChange={(v) => onChange("domestic", v)}
                      />
                      <SliderRow
                        id="old"
                        label="Prior Ineligible Labour (37-Mo Window)"
                        value={params.old}
                        min={0}
                        max={1000000}
                        step={5000}
                        display={money(params.old)}
                        hint="Outside this budget, but counts in the OIDMTC 80/25 denominator."
                        info="priorLabour"
                        onChange={(v) => onChange("old", v)}
                      />
                      <button
                        type="button"
                        onClick={onStressTestCliff}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Stress-Test 29% Non-Ontario Cliff
                      </button>
                    </>
                  )}

                  {g.id === "funding" && (
                    <>
                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-0.5">
                          <label htmlFor="stream" className="text-xs font-medium text-slate-700">
                            CMF Stream
                          </label>
                          <InfoTip topic="cmfStream" />
                        </span>
                        <select
                          id="stream"
                          value={params.stream}
                          onChange={(e) => onChange("stream", e.target.value as CmfStream)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
                        >
                          <option value="main">CPP Main (Commercial Production)</option>
                          <option value="tp">CPP Third-Party Investment</option>
                          <option value="ie">Innovation &amp; Experimentation</option>
                          <option value="proto">Prototyping</option>
                          <option value="none">No CMF</option>
                        </select>
                      </div>

                      <SliderRow
                        id="request"
                        label="CMF Ask (% of Budget)"
                        value={params.request}
                        min={0}
                        max={75}
                        display={`${params.request}%`}
                        info="cmfAsk"
                        onChange={(v) => onChange("request", v)}
                      />

                      {params.stream === "tp" && (
                        <SliderRow
                          id="partner"
                          label="Confirmed Outside Cash (% of Budget)"
                          value={params.partner}
                          min={0}
                          max={100}
                          display={`${params.partner}%`}
                          hint="Third-Party stream requires at least 25% outside cash and >$750K budget."
                          info="partner"
                          onChange={(v) => onChange("partner", v)}
                        />
                      )}

                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-0.5">
                          <label htmlFor="tier" className="text-xs font-medium text-slate-700">
                            Ontario Creates IP Fund Tier
                          </label>
                          <InfoTip topic="ipFund" />
                        </span>
                        <select
                          id="tier"
                          value={params.tier}
                          onChange={(e) => onChange("tier", Number(e.target.value))}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
                        >
                          <option value={0}>No IP Fund</option>
                          <option value={50000}>Pre-Production / Slice ($50K)</option>
                          <option value={250000}>Production ($250K)</option>
                          <option value={400000}>Recent Release ($400K)</option>
                          <option value={500000}>Proven / Partner ($500K)</option>
                        </select>
                      </div>
                    </>
                  )}

                  {g.id === "tax" && (
                    <>
                      <SliderRow
                        id="research"
                        label="SR&ED Share of Ontario Wages"
                        value={params.research}
                        min={0}
                        max={100}
                        display={`${params.research}%`}
                        hint="SR&ED wages count toward OIDMTC 80/25 tests, then exit the 40% OIDMTC base."
                        info="sred"
                        onChange={(v) => onChange("research", v)}
                      />
                      <SliderRow
                        id="irap"
                        label="NRC IRAP Contribution Request"
                        value={params.irap}
                        min={0}
                        max={1000000}
                        step={1000}
                        display={money(params.irap)}
                        hint="Capped at 80% of selected SR&ED wages."
                        info="irap"
                        onChange={(v) => onChange("irap", v)}
                      />
                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-start gap-1"><label className="flex flex-1 cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={params.proxy}
                            onChange={(e) => onChange("proxy", e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                          />
                          <span>Apply 55% SR&amp;ED overhead proxy (assumes corporate room)</span>
                        </label><InfoTip topic="proxy" className="-ml-1.5" /></div>
                        <div className="flex items-start gap-1"><label className="flex flex-1 cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={params.ccpc}
                            onChange={(e) => onChange("ccpc", e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                          />
                          <span>Full CCPC refundable limits (8% OITC up to $3M, 35% federal up to $6M)</span>
                        </label><InfoTip topic="ccpc" className="-ml-1.5" /></div>
                        <div className="flex items-start gap-1"><label className="flex flex-1 cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={params.ordtc}
                            onChange={(e) => onChange("ordtc", e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                          />
                          <span>Claim non-refundable 3.5% ORDTC (reduces federal SR&amp;ED base)</span>
                        </label><InfoTip topic="ordtc" className="-ml-1.5" /></div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
