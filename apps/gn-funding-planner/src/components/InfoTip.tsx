import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";

export interface InfoContent {
  title: string;
  body: string[];
}

// Plain-English explanations for terms that are not obvious at a glance.
// Keep every string free of em-dashes, en-dashes, personal names, and private deal terms.
export const INFO = {
  netCost: {
    title: "Studio Net Cost",
    body: [
      "What the studio ultimately pays out of its own pocket for the project. It is the budget minus grants, CMF financing, partner cash, and refundable tax credits.",
      "The badge shows the share of the budget covered by non-dilutive funding. A negative net cost means modeled funding exceeds the budget, which needs review.",
    ],
  },
  nonDilutive: {
    title: "Non-Dilutive Stack",
    body: [
      "Total money from sources that do not give away equity: CMF financing, the Ontario Creates IP Fund, NRC IRAP, and refundable tax credits (OIDMTC, SR&ED, OITC).",
      "CMF financing is recoupable, so it is repaid from sales later. It is still non-dilutive because no shares are issued.",
    ],
  },
  peakBridge: {
    title: "Peak Cash Bridge",
    body: [
      "The most cash the studio must have on hand at any point over the 30-month timeline. Grants arrive in milestones and tax credits arrive months after spending, so costs are paid before funding comes in.",
      "Plan liquidity of at least this amount, plus a reserve in case refunds are delayed.",
    ],
  },
  crossover: {
    title: "7-Year Gross Crossover",
    body: [
      "The seven-year gross sales level at which the same project without CMF would earn more profit than with CMF. Below this point, taking CMF leaves the studio better off.",
      "Above it, CMF repayments and continuing participation cost more than the funding saved, although the studio would still need to carry the larger cash bridge without CMF.",
    ],
  },
  taxSwing: {
    title: "CMF Tax-Refund Swing (Assistance Grind)",
    body: [
      "The difference in tax refunds between the optimistic and conservative readings of whether recoupable CMF financing counts as government assistance.",
      "If it does, it reduces (grinds) the OIDMTC and SR&ED credit bases, so refunds shrink. A large swing means the cash plan depends heavily on how this question is answered.",
    ],
  },
  grindTreatment: {
    title: "Assistance-Grind Treatment",
    body: [
      "Conservative assumes CMF financing reduces both the OIDMTC and SR&ED credit bases. Optimistic assumes it reduces neither.",
      "A middle Hybrid case, where only SR&ED is reduced, is shown in the Assistance-Grind Sensitivity panel. Until there is written guidance, plan cash around the conservative case.",
    ],
  },
  presets: {
    title: "Scenario Presets",
    body: [
      "Each preset loads a starting budget, labour mix, and funding plan. Owned IP presets assume the studio owns the game it is building.",
      "Owned IP matters because CMF production funding, the Ontario Creates IP Fund, and the 40% OIDMTC are aimed at products the applicant owns. Work on licensed IP, such as publishing or live operations for a title owned by someone else, is generally outside those programs and is not modeled here.",
    ],
  },
  stage: {
    title: "Project Stage",
    body: [
      "Full Game Production unlocks CMF production streams, production IP Fund tiers, and the 40% OIDMTC. Prototyping covers a playable vertical slice with its own CMF and $50K IP Fund rules.",
      "Internal R&D / Engine Tooling is modeled through IRAP and SR&ED only, with no CMF or sales.",
    ],
  },
  budget: {
    title: "Total Project Budget",
    body: [
      "The full cost of the project in Canadian dollars, including labour, marketing, and other costs.",
      "Every percentage slider is a share of this budget or of its labour portion.",
    ],
  },
  labourShare: {
    title: "Development Labour Share",
    body: [
      "The share of the budget spent on development labour, meaning employees and contractors building the game.",
      "Labour drives the OIDMTC claim and the Ontario labour tests, so a higher labour share usually means larger tax credits.",
    ],
  },
  marketing: {
    title: "Marketing Budget Share",
    body: [
      "The share of the budget set aside for marketing. CMF checks this band: production needs 25% to 50%, and prototyping needs 10% to 25%.",
      "OIDMTC can also refund 40% of eligible marketing, capped at $100K of marketing expense.",
    ],
  },
  ontarioEmployees: {
    title: "Ontario Employees and the OIDMTC 80/25 Cliff",
    body: [
      "The share of labour dollars paid to Ontario employees on payroll (T4 wages). OIDMTC requires at least 25% of product labour to be Ontario employee wages.",
      "It also requires at least 80% of product labour to be Ontario-based. If either test fails, the 40% credit drops to zero, which is why it is called a cliff.",
    ],
  },
  foreignContractors: {
    title: "Non-Ontario Contractor Share",
    body: [
      "The share of labour dollars paid to contractors outside Ontario, including other provinces and other countries.",
      "These costs lower the Ontario labour ratio. Once Ontario labour falls below 80%, or Ontario employee wages fall below 25%, the OIDMTC is lost entirely. Use the stress-test button to see that cliff.",
    ],
  },
  canadianCost: {
    title: "CMF 75% Canadian-Cost Rule",
    body: [
      "CMF requires at least 75% of total production costs to be Canadian. This slider sets how much of the non-labour spending goes to Canadian suppliers.",
      "If the Canadian share of the whole budget falls below 75%, the modeled CMF amount drops to zero.",
    ],
  },
  priorLabour: {
    title: "Prior Ineligible Labour",
    body: [
      "Labour already spent on the product before this budget, such as earlier work by a previous owner, that falls inside the 37-month OIDMTC window.",
      "It sits outside this budget but is added to the denominator of the 80/25 tests, which can push the Ontario ratios down.",
    ],
  },
  cmfStream: {
    title: "CMF Stream",
    body: [
      "CPP Main is recoupable financing for commercial production, up to 75% of budget and $1.5M. Third-Party is for projects with confirmed outside investment, capped at 49% of budget.",
      "Innovation & Experimentation funds bold owned IP with novel ideas, and Prototyping funds a playable vertical slice up to $250K. CMF commercialization and marketing support is separate from production financing and is not modeled here.",
    ],
  },
  cmfAsk: {
    title: "CMF Ask",
    body: [
      "The share of the budget requested from CMF. The model caps it at the stream maximum and at the financing room left after other funding.",
      "Setting it to zero shows the same project without CMF.",
    ],
  },
  partner: {
    title: "Partner / Third-Party Co-Funding",
    body: [
      "Confirmed cash from an outside investor, publisher, or partner. The CMF Third-Party stream requires at least 25% of the budget in outside cash and a budget above $750K.",
      "Partner recoupment is not modeled, so profit figures are before any partner payments.",
    ],
  },
  ipFund: {
    title: "Ontario Creates IP Fund",
    body: [
      "An Ontario grant for owned interactive IP. It covers up to half of eligible Ontario labour left after IRAP, up to the selected tier: $50K for pre-production, or $250K, $400K, and $500K for production.",
      "It is paid in milestones and reduces the base for tax credits on the labour it funds.",
    ],
  },
  sred: {
    title: "SR&ED-Eligible Share and Bill C-15",
    body: [
      "The share of Ontario wages spent on genuine technical R&D, such as new engine, tooling, or AI work with technical uncertainty. Routine game production does not qualify.",
      "Bill C-15 raised the enhanced 35% refundable federal SR&ED limit for CCPCs to $6M of expenditures. SR&ED wages still count in the OIDMTC 80/25 tests but leave the 40% OIDMTC base.",
    ],
  },
  irap: {
    title: "NRC IRAP Contribution",
    body: [
      "A negotiated contribution from the National Research Council for technical innovation, reimbursed monthly. The model caps it at 80% of the selected SR&ED wages.",
      "IRAP counts as government assistance, so it reduces the SR&ED base on the wages it funds.",
    ],
  },
  proxy: {
    title: "55% SR&ED Overhead Proxy",
    body: [
      "Instead of tracking actual overhead, SR&ED lets you add 55% of eligible salaries as overhead.",
      "The model assumes the corporation has enough room to use the full proxy.",
    ],
  },
  ccpc: {
    title: "CCPC Refundable Limits",
    body: [
      "A Canadian-controlled private corporation (CCPC) can earn enhanced, refundable SR&ED credits: 35% federal up to the $6M limit, plus 8% Ontario OITC up to $3M.",
      "Turn this off to stress-test a case with no refundable R&D credits.",
    ],
  },
  ordtc: {
    title: "Ontario Research and Development Tax Credit",
    body: [
      "An optional 3.5% Ontario credit that is non-refundable, so it only offsets Ontario tax owing and is not counted as cash here.",
      "Claiming it reduces the federal SR&ED base.",
    ],
  },
  stack: {
    title: "Funding Stack Comparison",
    body: [
      "Each bar splits the project budget into the sources that pay for it: CMF, IP Fund, IRAP, partner cash, tax credits, and the studio's own net cost.",
      "The second bar keeps the same budget and staffing but removes CMF, so you can see how much CMF changes the studio's cost.",
    ],
  },
  cliffs: {
    title: "Live Eligibility Cliff Checks",
    body: [
      "These checks update as you move the sliders. A cliff is an all-or-nothing rule: missing it by a little removes the whole benefit.",
      "Green means the test passes, red means it fails, and grey means the test does not apply to the current stage or stream.",
    ],
  },
  oidmtcCliff: {
    title: "OIDMTC 80/25 Labour Test",
    body: [
      "Across the full 37-month product window, at least 80% of total product labour must be Ontario-based, and at least 25% must be Ontario employee (T4) wages.",
      "The 40% OIDMTC is all-or-nothing, so failing either test removes the entire credit.",
    ],
  },
  marketingBand: {
    title: "CMF Marketing Allocation Band",
    body: [
      "CMF expects a meaningful marketing budget: 25% to 50% of the budget for production, and 10% to 25% for prototyping.",
      "Outside that band, the modeled CMF amount is zero.",
    ],
  },
  ledger: {
    title: "Line-Item Funding Ledger",
    body: [
      "Each funding source subtracted from the budget, ending with the studio net cost after refunds.",
      "The right column shows the same project without CMF.",
    ],
  },
  cashBridge: {
    title: "Cash-Flow Bridge Timeline",
    body: [
      "Shows the running cash the studio has paid out, month by month, over 30 months. Spending is spread evenly over the first 12 months.",
      "The line rises while costs outpace incoming funding and falls as milestones and tax credits arrive. The highest point is the Peak Cash Bridge.",
    ],
  },
  oidmtcLag: {
    title: "OIDMTC Refund Lag",
    body: [
      "How many months after the end of production (Month 12) the OIDMTC refund is expected to arrive.",
      "A longer lag keeps cash tied up for longer and can raise the peak cash need.",
    ],
  },
  recoupment: {
    title: "Recoupment and the Crossover",
    body: [
      "CMF production financing is repaid from sales. Main and I&E are modeled at 15% of gross revenue, and Third-Party at 20% of revenue after platform fees, over seven years.",
      "The chart compares studio profit with and without CMF as sales grow. The crossover is where the two lines meet.",
    ],
  },
  sales: {
    title: "7-Year Gross Revenue",
    body: [
      "Total gross sales of the game over the seven-year CMF recoupment term, before platform fees.",
      "Move it to see profit with and without CMF at different sales levels.",
    ],
  },
  platformFee: {
    title: "Platform / Store Fee",
    body: [
      "The share of gross sales kept by the store or platform.",
      "It reduces the revenue the studio keeps and affects Third-Party recoupment, which is calculated after fees.",
    ],
  },
  ownedIp: {
    title: "Owned IP vs Licensed IP",
    body: [
      "Owned IP means the studio owns the game. Licensed IP means the studio works on a title owned by someone else, for example as a publisher or live-operations partner.",
      "CMF production funding, the Ontario Creates IP Fund, and the 40% OIDMTC are built around owned products, so licensed work is generally not eligible for them. This planner models owned IP only.",
    ],
  },
  commercialization: {
    title: "Commercialization Support",
    body: [
      "Commercialization funding helps bring a finished product to market, such as marketing and discoverability support, rather than paying for development.",
      "This planner models development funding only: CMF production, prototyping, and I&E, plus the IP Fund, tax credits, and IRAP.",
    ],
  },
} satisfies Record<string, InfoContent>;

export type InfoKey = keyof typeof INFO;

interface InfoTipProps {
  topic: InfoKey;
  className?: string;
  tone?: "light" | "dark";
}

const MOBILE_QUERY = "(max-width: 639px)";
const POPOVER_WIDTH = 320;
const GAP = 8;
const EDGE = 12;

export function InfoTip({ topic, className = "", tone = "light" }: InfoTipProps) {
  const content = INFO[topic];
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [vv, setVv] = useState<{ left: number; width: number; bottom: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const place = useCallback(() => {
    const btn = buttonRef.current;
    const panel = panelRef.current;
    if (!btn) return;
    const isMobile = window.matchMedia(MOBILE_QUERY).matches;
    setMobile(isMobile);
    if (isMobile) {
      setPos(null);
      // Anchor to the visual viewport so the sheet stays fully visible on phones,
      // even when the layout viewport is larger (zoomed or emulated mobile).
      const v = window.visualViewport;
      if (v) {
        setVv({
          left: v.offsetLeft,
          width: v.width,
          bottom: Math.max(0, window.innerHeight - (v.offsetTop + v.height)),
        });
      } else {
        setVv(null);
      }
      return;
    }
    const r = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(POPOVER_WIDTH, vw - EDGE * 2);
    const h = panel?.offsetHeight ?? 200;
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(EDGE, Math.min(left, vw - w - EDGE));
    let top = r.bottom + GAP;
    if (top + h > vh - EDGE) {
      const above = r.top - GAP - h;
      top = above >= EDGE ? above : Math.max(EDGE, vh - h - EDGE);
    }
    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    };
    const onReflow = () => place();
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReflow);
    window.addEventListener("scroll", onReflow, true);
    window.visualViewport?.addEventListener("resize", onReflow);
    window.visualViewport?.addEventListener("scroll", onReflow);
    const isMobile = window.matchMedia(MOBILE_QUERY).matches;
    const prevOverflow = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReflow);
      window.removeEventListener("scroll", onReflow, true);
      window.visualViewport?.removeEventListener("resize", onReflow);
      window.visualViewport?.removeEventListener("scroll", onReflow);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
    };
  }, [open, close, place]);

  const toneClass =
    tone === "dark"
      ? "text-slate-300 hover:bg-white/10 hover:text-white"
      : "text-slate-400 hover:bg-slate-100 hover:text-slate-700";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={"About " + content.title}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={
          "relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full align-middle transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 before:absolute before:-inset-2.5 before:content-[''] " +
          toneClass +
          (open ? " bg-slate-100 text-slate-800" : "") +
          " " +
          className
        }
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[100]" data-infotip-layer="">
            <div
              className={
                "absolute inset-0 " + (mobile ? "bg-slate-900/45" : "bg-slate-900/10")
              }
              onClick={close}
              aria-hidden="true"
            />
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className={
                mobile
                  ? "info-sheet absolute max-h-[82%] overflow-y-auto rounded-t-2xl bg-white px-5 pt-3 shadow-2xl"
                  : "info-pop absolute w-[320px] max-w-[calc(100vw-24px)] rounded-xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
              }
              style={
                mobile
                  ? {
                      paddingBottom: "max(20px, env(safe-area-inset-bottom))",
                      left: vv ? vv.left : 0,
                      width: vv ? vv.width : "100%",
                      bottom: vv ? vv.bottom : 0,
                    }
                  : pos
                    ? { top: pos.top, left: pos.left }
                    : { top: -9999, left: -9999 }
              }
            >
              {mobile && (
                <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200" aria-hidden="true" />
              )}
              <div className="flex items-start justify-between gap-3">
                <h3 id={titleId} className="text-sm font-semibold leading-snug text-slate-900">
                  {content.title}
                </h3>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close explanation"
                  className="-mr-2 -mt-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-1.5 space-y-2">
                {content.body.map((p, i) => (
                  <p key={i} className="text-[13px] leading-relaxed text-slate-600">
                    {p}
                  </p>
                ))}
              </div>
              {mobile && (
                <button
                  type="button"
                  onClick={close}
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white"
                >
                  Got it
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

// Small inline label plus info button, used in headings and KPI cards.
export function InfoLabel({
  topic,
  children,
  className = "",
}: {
  topic: InfoKey;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={"inline-flex items-center gap-0.5 " + className}>
      {children}
      <InfoTip topic={topic} />
    </span>
  );
}
