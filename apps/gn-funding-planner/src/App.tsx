import { useMemo, useState } from "react";
import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  SlidersHorizontal,
  TrendingUp,
  Wallet,
  Layers,
  BookOpen,
  Scale,
} from "lucide-react";
import {
  FundingParams,
  compare,
  money,
  pct,
  presets,
  shortMoney,
} from "./engine";
import { CashBridgeChart, FundingStackChart, RecoupmentChart } from "./components/Charts";
import { ControlsPanel } from "./components/ControlsPanel";
import { RulesAndChecklist } from "./components/RulesAndChecklist";
import { InfoTip, type InfoKey } from "./components/InfoTip";

type TabId = "overview" | "bridge" | "recoupment" | "rules";

export default function App() {
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [params, setParams] = useState<FundingParams>({ ...presets[0].p });
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileControlsOpen, setMobileControlsOpen] = useState<boolean>(false);

  const comp = useMemo(() => compare(params), [params]);
  const { r, low, high, hybrid, without, delta, cross } = comp;

  const nonDilutive = r.C + r.A + r.I + r.refunds;
  const subsidyPct = r.B > 0 ? nonDilutive / r.B : 0;

  function selectPreset(idx: number) {
    setPresetIdx(idx);
    setParams({ ...presets[idx].p });
  }

  function updateParam<K extends keyof FundingParams>(key: K, value: FundingParams[K]) {
    setParams((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "foreign") {
        next.employee = Math.min(next.employee, 100 - (value as number));
      }
      if (key === "employee") {
        next.foreign = Math.min(next.foreign, 100 - (value as number));
      }
      if (key === "marketing") {
        next.labour = Math.min(next.labour, 100 - (value as number));
      }
      if (key === "labour") {
        next.marketing = Math.min(next.marketing, 100 - (value as number));
      }
      return next;
    });
  }

  function stressTestCliff() {
    setParams((prev) => ({ ...prev, employee: 71, foreign: 29 }));
  }

  const tabs: { id: TabId; label: string; icon: typeof Layers }[] = [
    { id: "overview", label: "Overview & Stack", icon: Layers },
    { id: "bridge", label: "Cash Bridge", icon: Wallet },
    { id: "recoupment", label: "Recoupment", icon: TrendingUp },
    { id: "rules", label: "2027 Rules", icon: BookOpen },
  ];

  const cmfActive = params.stream !== "none" && params.request > 0;

  const cliffs: {
    title: string;
    status: "pass" | "fail" | "na";
    value: string;
    rule: string;
    info: InfoKey;
  }[] = [
    {
      title: "OIDMTC 80/25 Labour Test",
      info: "oidmtcCliff",
      status: params.stage !== "game" ? "na" : r.labourOK ? "pass" : "fail",
      value: `${pct(r.ratio)} ON / ${pct(r.wage)} T4`,
      rule: "Needs >=80% Ontario labour & >=25% Ontario T4 wages across 37-month window.",
    },
    {
      title: "CMF 75% Canadian Cost Test",
      info: "canadianCost",
      status: !cmfActive ? "na" : r.canOK ? "pass" : "fail",
      value: pct(r.can),
      rule: "At least 75% of total production costs must be Canadian.",
    },
    {
      title: "CMF Marketing Allocation Band",
      info: "marketingBand",
      status: !cmfActive ? "na" : r.marketOK ? "pass" : "fail",
      value: `${params.marketing}% (${shortMoney(r.M)})`,
      rule:
        params.stage === "slice"
          ? "Prototyping requires 10% to 25% marketing."
          : "Production requires 25% to 50% marketing.",
    },
    {
      title: "CMF Third-Party Cash Match",
      info: "partner",
      status: params.stream !== "tp" ? "na" : r.match ? "pass" : "fail",
      value: params.stream === "tp" ? `${params.partner}% (${shortMoney(r.P)})` : "Not required",
      rule: "Third-Party stream requires >=25% outside cash and budget >$750K.",
    },
  ];

  const ledgerRows: {
    label: string;
    val: number;
    withoutVal: number;
    bold: boolean;
    muted: boolean;
    info?: InfoKey;
  }[] = [
    { label: "Total Project Budget", val: r.B, withoutVal: without.B, bold: true, muted: false, info: "budget" },
    { label: "CMF Financing", val: -r.C, withoutVal: -without.C, bold: false, muted: false, info: "cmfStream" },
    { label: "Ontario Creates IP Fund", val: -r.A, withoutVal: -without.A, bold: false, muted: false, info: "ipFund" },
    { label: "NRC IRAP Contribution", val: -r.I, withoutVal: -without.I, bold: false, muted: false, info: "irap" },
    { label: "Confirmed Outside Partner Cash", val: -r.P, withoutVal: -without.P, bold: false, muted: r.P === 0 && without.P === 0, info: "partner" },
    { label: "OIDMTC Refundable Credit (40%)", val: -r.oid, withoutVal: -without.oid, bold: false, muted: false, info: "oidmtcCliff" },
    { label: "Federal SR&ED (35% CCPC)", val: -r.fed, withoutVal: -without.fed, bold: false, muted: false, info: "sred" },
    { label: "Ontario OITC (8% CCPC)", val: -r.oitc, withoutVal: -without.oitc, bold: false, muted: false, info: "ccpc" },
    { label: "Studio Net Cost (After Refunds)", val: r.net, withoutVal: without.net, bold: true, muted: false, info: "netCost" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href="../"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              title="Back to Pages Hub"
              aria-label="Back to Pages Hub"
            >
              <ArrowLeft className="h-4 w-4" />
            </a>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  Canadian Game Funding Planner
                </h1>
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-block">
                  2026-27 Rules
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                CMF, Ontario Creates IP Fund, OIDMTC 40%, Bill C-15 SR&amp;ED, and NRC IRAP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Conservative vs Optimistic Tax Treatment Segmented Toggle */}
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs"
              role="group"
              aria-label="CMF tax assistance treatment"
            >
              <button
                type="button"
                onClick={() => updateParam("conservative", true)}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  params.conservative
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Conservative
              </button>
              <button
                type="button"
                onClick={() => updateParam("conservative", false)}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  !params.conservative
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Optimistic
              </button>
            </div>
            <InfoTip topic="grindTreatment" />

            <button
              type="button"
              onClick={() => selectPreset(presetIdx)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              title="Reset current preset"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:py-6">
        {/* Preset Scenario Switcher */}
        <section aria-label="Scenario presets">
          <div className="mb-1.5 flex items-center gap-0.5 px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Scenario Presets</span>
            <InfoTip topic="presets" />
          </div>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {presets.map((preset, idx) => {
              const active = idx === presetIdx;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(idx)}
                  className={`flex min-w-[168px] shrink-0 flex-col items-start justify-between rounded-xl border p-3 text-left transition lg:min-w-0 ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-semibold leading-tight">{preset.name}</span>
                    <span
                      className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                        active ? "bg-white/15 text-emerald-300" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] leading-tight ${
                      active ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {preset.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Executive KPI Strip */}
        <section
          aria-label="Executive metrics"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
        >
          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
                Studio Net Cost
                <InfoTip topic="netCost" />
              </span>
              <span className="tabular-nums rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {pct(subsidyPct, 1)} funded
              </span>
            </div>
            <div
              className={`mt-2 tabular-nums text-2xl font-bold tracking-tight ${
                r.net < 0 ? "text-emerald-600" : "text-slate-900"
              }`}
            >
              {money(r.net)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Without CMF: <span className="tabular-nums font-medium text-slate-700">{money(without.net)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
              Non-Dilutive Stack
              <InfoTip topic="nonDilutive" />
            </span>
            <div className="mt-2 tabular-nums text-xl font-bold tracking-tight text-emerald-700 sm:text-2xl">
              {money(nonDilutive)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Grants {shortMoney(r.C + r.A + r.I)} + Tax {shortMoney(r.refunds)}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
              Peak Cash Bridge
              <InfoTip topic="peakBridge" />
            </span>
            <div className="mt-2 tabular-nums text-xl font-bold tracking-tight text-amber-700 sm:text-2xl">
              {money(r.peak)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Peaks at Month {r.peakMonth} (no CMF: {shortMoney(without.peak)})
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
              7-Yr Gross Crossover
              <InfoTip topic="crossover" />
            </span>
            <div className="mt-2 tabular-nums text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {cross !== null ? money(cross) : "N/A"}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {cross !== null
                ? "Sales where self-funded beats CMF"
                : "No CMF recoupment modeled"}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
              CMF Tax-Refund Swing
              <InfoTip topic="taxSwing" />
            </span>
            <div className="mt-2 tabular-nums text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {money(delta)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {params.conservative ? "Showing conservative" : "Showing optimistic"} case
            </div>
          </div>
        </section>

        {/* Mobile Parameter Drawer Toggle */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileControlsOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-xs"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
              {mobileControlsOpen ? "Hide Model Parameters" : "Adjust Budget, Labour & Funding Parameters"}
            </span>
            <span className="tabular-nums rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
              {shortMoney(params.budget)}
            </span>
          </button>
          {mobileControlsOpen && (
            <div className="mt-3">
              <ControlsPanel
                params={params}
                onChange={updateParam}
                onStressTestCliff={stressTestCliff}
              />
            </div>
          )}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Desktop Sticky Controls Sidebar */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-20">
              <ControlsPanel
                params={params}
                onChange={updateParam}
                onStressTestCliff={stressTestCliff}
              />
            </div>
          </aside>

          {/* Right Workspace: Tabs + Charts + Tables */}
          <div className="space-y-5 lg:col-span-8">
            {/* Segmented Tab Navigation */}
            <nav
              aria-label="Planner views"
              className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* TAB 1: OVERVIEW & STACK */}
            {activeTab === "overview" && (
              <div className="space-y-5">
                {/* Funding Stack Comparison */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                        Funding Stack Comparison
                        <InfoTip topic="stack" />
                      </h2>
                      <p className="text-xs text-slate-500">
                        Selected plan vs identical budget and staffing without CMF
                      </p>
                    </div>
                    <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      CMF net savings: {money(without.net - r.net)}
                    </span>
                  </div>
                  <FundingStackChart comp={comp} />
                </div>

                {/* Live Eligibility Cliff Indicators */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                      Live Eligibility Cliff Checks
                      <InfoTip topic="cliffs" />
                    </h2>
                    <button
                      type="button"
                      onClick={stressTestCliff}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Test 29% Non-ON Cliff
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {cliffs.map((c) => (
                      <div
                        key={c.title}
                        className={`rounded-xl border p-3.5 ${
                          c.status === "pass"
                            ? "border-emerald-200/90 bg-emerald-50/40"
                            : c.status === "fail"
                              ? "border-rose-200 bg-rose-50/60"
                              : "border-slate-200 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            {c.status === "pass" && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {c.status === "fail" && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                            {c.status === "na" && (
                              <AlertTriangle className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <span>{c.title}</span>
                            <InfoTip topic={c.info} className="-my-1" />
                          </div>
                          <span
                            className={`tabular-nums shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                              c.status === "pass"
                                ? "bg-emerald-100 text-emerald-800"
                                : c.status === "fail"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-slate-200/70 text-slate-600"
                            }`}
                          >
                            {c.value}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-snug text-slate-600">{c.rule}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CMF Assistance-Grind Sensitivity Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-3 flex items-center gap-2">
                    <Scale className="h-4 w-4 text-slate-500" />
                    <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                      CMF Assistance-Grind Sensitivity
                      <InfoTip topic="grindTreatment" />
                    </h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        label: "Conservative (Both)",
                        sub: "CMF reduces OIDMTC & SR&ED",
                        res: low,
                        active: params.conservative,
                      },
                      {
                        label: "Hybrid (SR&ED Only)",
                        sub: "CMF reduces SR&ED only",
                        res: hybrid,
                        active: false,
                      },
                      {
                        label: "Optimistic (Neither)",
                        sub: "No CMF tax-base reduction",
                        res: high,
                        active: !params.conservative,
                      },
                    ].map((col) => (
                      <div
                        key={col.label}
                        className={`rounded-xl border p-3.5 ${
                          col.active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50/70 text-slate-900"
                        }`}
                      >
                        <div className="text-xs font-semibold">{col.label}</div>
                        <div
                          className={`mt-0.5 text-[11px] ${
                            col.active ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          {col.sub}
                        </div>
                        <div className="mt-3 space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className={col.active ? "text-slate-300" : "text-slate-500"}>
                              Tax refunds
                            </span>
                            <span className="tabular-nums font-semibold">
                              {money(col.res.refunds)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className={col.active ? "text-slate-300" : "text-slate-500"}>
                              Net cost
                            </span>
                            <span className="tabular-nums font-bold">{money(col.res.net)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Funding Ledger Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <div className="border-b border-slate-100 px-5 py-3.5">
                    <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                      Line-Item Funding Ledger (CAD)
                      <InfoTip topic="ledger" />
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                          <th className="px-5 py-2.5 font-semibold">Line Item</th>
                          <th className="px-5 py-2.5 text-right font-semibold">Selected Plan</th>
                          <th className="px-5 py-2.5 text-right font-semibold">Without CMF</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ledgerRows.map((row) => (
                          <tr
                            key={row.label}
                            className={row.bold ? "bg-slate-50/60 font-semibold text-slate-900" : ""}
                          >
                            <td className="px-5 py-2.5 text-slate-700">
                              <span className="inline-flex items-center gap-0.5">
                                {row.label}
                                {row.info && <InfoTip topic={row.info} className="-my-1" />}
                              </span>
                            </td>
                            <td
                              className={`tabular-nums px-5 py-2.5 text-right ${
                                row.val < 0 && !row.bold ? "text-emerald-700" : "text-slate-900"
                              }`}
                            >
                              {money(row.val)}
                            </td>
                            <td className="tabular-nums px-5 py-2.5 text-right text-slate-600">
                              {money(row.withoutVal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CASH-FLOW BRIDGE */}
            {activeTab === "bridge" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                        30-Month Cash-Flow Bridge Timeline
                        <InfoTip topic="cashBridge" />
                      </h2>
                      <p className="text-xs text-slate-500">
                        12-month production spend vs milestone grants and tax-credit receipts
                      </p>
                    </div>
                    <div className="w-full max-w-[220px] space-y-1">
                      <div className="flex justify-between text-[11px] font-medium text-slate-600">
                        <span className="inline-flex items-center gap-0.5">
                          OIDMTC Lag After M12
                          <InfoTip topic="oidmtcLag" />
                        </span>
                        <span className="tabular-nums font-semibold text-slate-900">
                          {params.lag} months
                        </span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={18}
                        step={1}
                        value={params.lag}
                        onChange={(e) => updateParam("lag", Number(e.target.value))}
                        aria-label="OIDMTC refund lag in months"
                      />
                    </div>
                  </div>
                  <CashBridgeChart comp={comp} />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs font-semibold text-slate-900">CMF Milestones</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {params.stage === "slice"
                        ? "Prototyping: 80% at M1, 20% at M15 delivery."
                        : "Production: 45% at M1, 35% at M6 beta, 20% at M15 final delivery."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs font-semibold text-slate-900">Ontario Creates &amp; IRAP</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      IP Fund modeled at 60% M1, 15% M6, 15% M13, 10% M15. IRAP reimburses monthly
                      from M2 to M13.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs font-semibold text-slate-900">Tax-Credit Receipts</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      SR&amp;ED and OITC modeled at M24; OIDMTC arrives at Month {12 + params.lag}{" "}
                      based on your lag slider.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: RECOUPMENT CROSSOVER */}
            {activeTab === "recoupment" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-4">
                    <h2 className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-900">
                      7-Year Recoupment Crossover Analysis
                      <InfoTip topic="recoupment" />
                    </h2>
                    <p className="text-xs text-slate-500">
                      Compare pre-tax studio profit with CMF vs self-funding the same budget
                    </p>
                  </div>

                  {params.stage === "game" && r.C > 0 ? (
                    <>
                      <div className="mb-5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="inline-flex items-center gap-0.5 font-medium text-slate-700">
                              7-Year Gross Revenue
                              <InfoTip topic="sales" />
                            </span>
                            <span className="tabular-nums font-semibold text-slate-900">
                              {money(params.sales)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={25000000}
                            step={25000}
                            value={params.sales}
                            onChange={(e) => updateParam("sales", Number(e.target.value))}
                            aria-label="7-year gross revenue"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="inline-flex items-center gap-0.5 font-medium text-slate-700">
                              Platform / Store Fee
                              <InfoTip topic="platformFee" />
                            </span>
                            <span className="tabular-nums font-semibold text-slate-900">
                              {params.fee}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={50}
                            step={1}
                            value={params.fee}
                            onChange={(e) => updateParam("fee", Number(e.target.value))}
                            aria-label="Platform fee percentage"
                          />
                        </div>
                      </div>

                      <RecoupmentChart comp={comp} params={params} />

                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <div className="text-[11px] text-slate-500">CMF Paid Over 7 Yrs</div>
                          <div className="mt-1 tabular-nums text-sm font-bold text-slate-900">
                            {money(comp.paid)}
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <div className="text-[11px] text-slate-500">Profit With CMF</div>
                          <div className="mt-1 tabular-nums text-sm font-bold text-emerald-700">
                            {money(comp.profit)}
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <div className="text-[11px] text-slate-500">Profit Without CMF</div>
                          <div className="mt-1 tabular-nums text-sm font-bold text-slate-900">
                            {money(comp.self)}
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <div className="text-[11px] text-slate-500">Crossover Gross</div>
                          <div className="mt-1 tabular-nums text-sm font-bold text-amber-700">
                            {cross !== null ? money(cross) : "N/A"}
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                        {params.stream === "tp"
                          ? "Third-Party stream modeled at 20% of revenue after platform fees over 7 years. Partner recoupment is excluded."
                          : "Production Main / I&E modeled at 15% of gross revenue before platform fees over 7 years, including continuing participation after principal recovery."}
                      </p>
                    </>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
                      {params.stage === "slice"
                        ? `No commercial sales are modeled at the prototype stage. At production, plan to repay ${money(r.C)} or document conversion into recoupable production financing.`
                        : params.stage === "tools"
                          ? "Internal R&D / engine tooling projects have no standalone title sales or CMF recoupment in this model."
                          : "Select a CMF production stream (CPP Main, Third-Party, or I&E) with a non-zero ask to inspect the 7-year recoupment crossover curve."}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: 2027 RULES & CHECKLIST */}
            {activeTab === "rules" && <RulesAndChecklist />}
          </div>
        </div>

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
          All figures are planning estimates based on 2026-27 public program guidelines and are not
          tax, legal, or accounting advice. All awards are treated as conditional.
        </footer>
      </main>
    </div>
  );
}
