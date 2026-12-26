// Exact TypeScript port of the verified 2026-27 Canadian/Ontario Game Funding engine.
// All currency values are in CAD.

export type ProjectStage = "game" | "slice" | "tools";
export type CmfStream = "main" | "tp" | "ie" | "proto" | "none";
export type GrindMode = "both" | "neither" | "sr";

export interface FundingParams {
  budget: number;
  labour: number;
  employee: number;
  foreign: number;
  marketing: number;
  research: number;
  old: number;
  domestic: number;
  stage: ProjectStage;
  stream: CmfStream;
  tier: number;
  irap: number;
  partner: number;
  request: number;
  conservative: boolean;
  proxy: boolean;
  ccpc: boolean;
  ordtc: boolean;
  sales: number;
  fee: number;
  lag: number;
}

export interface FundingPreset {
  id: string;
  name: string;
  sub: string;
  badge: string;
  p: FundingParams;
}

export interface TimelinePoint {
  m: number;
  spend: number;
  cmf: number;
  oc: number;
  nrc: number;
  cash: number;
  tax: number;
  draw: number;
}

export interface CalculationResult {
  B: number;
  L: number;
  M: number;
  W: number;
  F: number;
  Q: number;
  denom: number;
  ratio: number;
  wage: number;
  can: number;
  labourOK: boolean;
  S: number;
  I: number;
  A: number;
  P: number;
  match: boolean;
  phase: boolean;
  marketOK: boolean;
  canOK: boolean;
  cap: number;
  C: number;
  a: number;
  c: number;
  eligibleLabour: number;
  eligibleMarketing: number;
  oid: number;
  proxy: number;
  E: number;
  oitc: number;
  ordtc: number;
  fed: number;
  basic: number;
  refunds: number;
  gap: number;
  net: number;
  peak: number;
  peakMonth: number;
  timeline: TimelinePoint[];
}

export interface ComparisonResult {
  r: CalculationResult;
  low: CalculationResult;
  high: CalculationResult;
  hybrid: CalculationResult;
  without: CalculationResult;
  delta: number;
  rate: number;
  retained: number;
  advantage: number;
  cross: number | null;
  paid: number;
  profit: number;
  self: number;
}

export const defaults: FundingParams = {
  budget: 2000000,
  labour: 65,
  employee: 85,
  foreign: 15,
  marketing: 25,
  research: 20,
  old: 0,
  domestic: 90,
  stage: "game",
  stream: "main",
  tier: 250000,
  irap: 0,
  partner: 0,
  request: 75,
  conservative: true,
  proxy: true,
  ccpc: true,
  ordtc: false,
  sales: 3000000,
  fee: 30,
  lag: 18,
};

export const presets: FundingPreset[] = [
  {
    id: "flagship",
    name: "Owned IP Flagship",
    sub: "Full production + CMF",
    badge: "$2.0M",
    p: { ...defaults },
  },
  {
    id: "lean",
    name: "Lean Owned IP",
    sub: "Smaller production + CMF",
    badge: "$1.0M",
    p: { ...defaults, budget: 1000000, employee: 90, foreign: 10, research: 10, request: 60 },
  },
  {
    id: "self-funded",
    name: "Self-Funded",
    sub: "Tax credits only, no CMF",
    badge: "$1.5M",
    p: {
      ...defaults,
      budget: 1500000,
      labour: 75,
      employee: 90,
      foreign: 10,
      marketing: 15,
      research: 15,
      stream: "none",
      tier: 0,
    },
  },
  {
    id: "prototyping",
    name: "Prototyping",
    sub: "Vertical slice + $50K IP",
    badge: "$300K",
    p: {
      ...defaults,
      budget: 300000,
      stage: "slice",
      stream: "proto",
      labour: 75,
      marketing: 15,
      research: 10,
      tier: 50000,
      sales: 0,
    },
  },
  {
    id: "tooling",
    name: "R&D / Engine Tooling",
    sub: "IRAP + SR&ED, no CMF",
    badge: "$600K",
    p: {
      ...defaults,
      budget: 600000,
      stage: "tools",
      stream: "none",
      labour: 75,
      employee: 100,
      foreign: 0,
      marketing: 0,
      research: 80,
      tier: 0,
      irap: 216000,
      sales: 0,
    },
  },
];

function clamp(value: number, min: number, max: number): number {
  const n = Number(value);
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
}

export function normalize(raw: Partial<FundingParams>): FundingParams {
  const p: FundingParams = { ...defaults, ...raw };
  const pctKeys: (keyof FundingParams)[] = [
    "labour",
    "employee",
    "foreign",
    "marketing",
    "research",
    "domestic",
    "partner",
    "request",
    "fee",
  ];
  for (const k of pctKeys) {
    (p[k] as number) = clamp(p[k] as number, 0, 100);
  }
  p.foreign = Math.min(p.foreign, 100 - p.employee);
  p.marketing = Math.min(p.marketing, 100 - p.labour);
  const amtKeys: (keyof FundingParams)[] = ["budget", "sales", "irap", "old"];
  for (const k of amtKeys) {
    (p[k] as number) = clamp(p[k] as number, 0, 1e9);
  }
  p.lag = Math.round(clamp(p.lag, 12, 18));
  if (![0, 50000, 250000, 400000, 500000].includes(p.tier)) p.tier = 0;
  if (!["main", "tp", "ie", "proto", "none"].includes(p.stream)) p.stream = "none";
  if (!["game", "slice", "tools"].includes(p.stage)) p.stage = "game";
  return p;
}

export function calculate(raw: Partial<FundingParams>, mode?: GrindMode): CalculationResult {
  const p = normalize(raw);
  const grind: GrindMode = mode ?? (p.conservative ? "both" : "neither");
  const B = p.budget;
  const L = (B * p.labour) / 100;
  const M = (B * p.marketing) / 100;
  const W = (L * p.employee) / 100;
  const F = (L * p.foreign) / 100;
  const Q = Math.max(0, L - F);
  const denom = L + p.old;
  const ratio = denom ? Q / denom : 0;
  const wage = denom ? W / denom : 0;
  const can = B ? (Q + ((B - L) * p.domestic) / 100) / B : 0;
  const game = p.stage === "game";
  const slice = p.stage === "slice";
  const tp = p.stream === "tp";
  const labourOK = denom > 0 && ratio >= 0.8 - 1e-12 && wage >= 0.25 - 1e-12;
  const S = (W * p.research) / 100;
  const I = Math.min(p.irap, 0.8 * S);

  // IP Fund is modeled to cover up to 50% of remaining Ontario labour after targeted IRAP.
  const pool = Math.max(0, Q - I);
  const tierOK = (slice && p.tier === 50000) || (game && p.tier >= 250000);
  const maxA = tierOK ? Math.min(p.tier, 0.5 * pool) : 0;
  const A = maxA >= (slice ? 15000 : 50000) ? maxA : 0;

  const P = tp ? Math.min((B * p.partner) / 100, Math.max(0, B - A - I)) : 0;
  const match = !tp || (P >= 0.25 * B && B > 750000);
  const phase =
    (game && ["main", "tp", "ie"].includes(p.stream)) || (slice && p.stream === "proto");
  const marketOK = slice
    ? p.marketing >= 10 && p.marketing <= 25
    : p.marketing >= 25 && p.marketing <= 50;
  const canOK = B > 0 && can >= 0.75 - 1e-12;
  const cap = Math.min((tp ? 0.49 : 0.75) * B, p.stream === "proto" ? 250000 : 1500000);
  const C =
    phase && marketOK && canOK && match
      ? Math.min(cap, (p.request * B) / 100, Math.max(0, B - A - I - P))
      : 0;

  const a = pool ? A / pool : 0;
  const c = B > A + I ? C / (B - A - I) : 0;
  const co = grind === "both" ? c : 0;
  const cs = grind === "neither" ? 0 : c;

  const eligibleLabour = (Q - S) * (1 - a) * (1 - co);
  const eligibleMarketing = Math.max(0, Math.min(M, 100000) - M * co);
  const oid = game && labourOK ? 0.4 * (eligibleLabour + eligibleMarketing) : 0;

  // Assumes sufficient corporation-wide proxy room and unused annual CCPC limits.
  const proxy = p.proxy ? 0.55 * S : 0;
  const E = Math.max(0, (S - I) * (1 - a) * (1 - cs) + proxy);
  const oitc = p.ccpc ? 0.08 * Math.min(E, 3000000) : 0;
  const ordtc = p.ordtc ? 0.035 * (E - oitc) : 0;
  const base = E - oitc - ordtc;
  const fed = p.ccpc ? 0.35 * Math.min(base, 6000000) : 0;
  const basic = 0.15 * Math.max(0, base - (p.ccpc ? 6000000 : 0));

  const refunds = oid + oitc + fed;
  const gap = B - A - C - I - P;
  const net = gap - refunds;

  const timeline: TimelinePoint[] = [];
  let peak = 0;
  let peakMonth = 1;
  let draw = 0;
  const cmfSchedule: Record<number, number> = slice
    ? { 1: 0.8, 15: 0.2 }
    : { 1: 0.45, 6: 0.35, 15: 0.2 };
  const ocSchedule: Record<number, number> = { 1: 0.6, 6: 0.15, 13: 0.15, 15: 0.1 };

  for (let m = 1; m <= 30; m++) {
    const spend = m <= 12 ? B / 12 : 0;
    const cmf = C * (cmfSchedule[m] || 0);
    const oc = A * (ocSchedule[m] || 0);
    const nrc = m >= 2 && m <= 13 ? I / 12 : 0;
    const cash = m === 1 ? P : 0;
    const tax = (m === 24 ? oitc + fed : 0) + (m === 12 + p.lag ? oid : 0);
    draw += spend - cmf - oc - nrc - cash - tax;
    if (draw > peak + 1e-7) {
      peak = draw;
      peakMonth = m;
    }
    timeline.push({ m, spend, cmf, oc, nrc, cash, tax, draw });
  }

  return {
    B,
    L,
    M,
    W,
    F,
    Q,
    denom,
    ratio,
    wage,
    can,
    labourOK,
    S,
    I,
    A,
    P,
    match,
    phase,
    marketOK,
    canOK,
    cap,
    C,
    a,
    c,
    eligibleLabour,
    eligibleMarketing,
    oid,
    proxy,
    E,
    oitc,
    ordtc,
    fed,
    basic,
    refunds,
    gap,
    net,
    peak,
    peakMonth,
    timeline,
  };
}

export function compare(raw: Partial<FundingParams>): ComparisonResult {
  const p = normalize(raw);
  const low = calculate(p, "both");
  const high = calculate(p, "neither");
  const hybrid = calculate(p, "sr");
  const r = p.conservative ? low : high;
  // Keep partner, grants, allocation and work identical when removing CMF.
  const without = calculate({ ...p, request: 0 });
  const retained = 1 - p.fee / 100;
  const rate = r.C && p.stage === "game" ? (p.stream === "tp" ? 0.2 * retained : 0.15) : 0;
  const advantage = without.net - r.net;
  const cross = rate > 0 && advantage >= 0 ? advantage / rate : null;
  const paid = rate * p.sales;
  const profit = p.sales * retained - paid - r.net;
  const self = p.sales * retained - without.net;
  return {
    r,
    low,
    high,
    hybrid,
    without,
    delta: high.refunds - low.refunds,
    rate,
    retained,
    advantage,
    cross,
    paid,
    profit,
    self,
  };
}

const fmt0 = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const fmt2 = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(x: number, decimals: 0 | 2 = 0): string {
  const clean = Math.abs(x) < 1e-7 ? 0 : Number(x.toFixed(7));
  return decimals === 2 ? fmt2.format(clean) : fmt0.format(clean);
}

export function shortMoney(x: number): string {
  const sign = x < 0 ? "-" : "";
  const abs = Math.abs(x);
  if (abs >= 1e6) return sign + "$" + Number((abs / 1e6).toFixed(2)) + "M";
  if (abs >= 1000) return sign + "$" + Number((abs / 1000).toFixed(1)) + "K";
  return sign + "$" + Math.round(abs);
}

export function pct(x: number, digits = 1): string {
  return Number((x * 100).toFixed(digits)) + "%";
}
