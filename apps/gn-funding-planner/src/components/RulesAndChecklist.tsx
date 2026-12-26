import { ExternalLink, CheckCircle2, ShieldAlert } from "lucide-react";
import { InfoTip, type InfoKey } from "./InfoTip";

const PROGRAMS = [
  {
    name: "CMF Commercial Projects (Main & Third-Party)",
    cap: "Up to 75% of budget (max $1.5M Main; 49% Third-Party)",
    details:
      "Requires Canadian-controlled corporation, >=75% Canadian production costs, and 25% to 50% marketing allocation for production. Recoupment is modeled at 15% of gross revenue (Main) or 20% after platform fees (Third-Party) over 7 years.",
    url: "https://cmf-fmc.ca/document/idm-core-guidelines/",
    info: "cmfStream" as InfoKey,
  },
  {
    name: "CMF Prototyping & Innovation / Experimentation",
    cap: "Up to $250K (Prototyping) or $1.5M (I&E)",
    details:
      "Prototyping funds playable vertical slices (10% to 25% marketing band, 80% / 20% disbursement). Innovation & Experimentation funds bold owned IP with novel technical or creative breakthroughs.",
    url: "https://cmf-fmc.ca/document/idm-core-guidelines/",
    info: "ownedIp" as InfoKey,
  },
  {
    name: "Ontario Creates IP Fund (Interactive Content)",
    cap: "$50K (Pre-Prod) to $250K / $400K / $500K (Production)",
    details:
      "Non-dilutive grant covering up to 50% of eligible Ontario labour remaining after targeted IRAP. Disbursed across 4 milestones (60% / 15% / 15% / 10%). Confirm 10% outside cash requirement for production tiers.",
    url: "https://www.ontariocreates.ca/",
    info: "ipFund" as InfoKey,
  },
  {
    name: "OIDMTC (Ontario Interactive Digital Media Tax Credit)",
    cap: "40% refundable on Ontario labour + up to $100K marketing",
    details:
      "All-or-nothing 80/25 cliff: across the full 37-month product window, at least 80% of total product labour must be Ontario-based and at least 25% must be Ontario T4 employee wages. SR&ED wages count in the 80/25 test but leave the 40% claim base.",
    url: "https://www.ontariocreates.ca/tax-incentives/oidmtc/oidmtc-guidelines-non-specified",
    info: "oidmtcCliff" as InfoKey,
  },
  {
    name: "Federal SR&ED (Bill C-15) + Ontario OITC",
    cap: "35% federal up to $6M CCPC limit + 8% OITC up to $3M",
    details:
      "Bill C-15 raised the enhanced 35% refundable CCPC expenditure limit to $6M. Includes optional 55% salary proxy for overhead. Provincial credits (OITC and optional 3.5% ORDTC) reduce the federal SR&ED expenditure base.",
    url: "https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program/assistance-contract-payments-policy.html",
    info: "sred" as InfoKey,
  },
  {
    name: "NRC IRAP",
    cap: "Up to 80% of eligible technical R&D employee wages",
    details:
      "Monthly reimbursement (modeled M2 through M13) for novel engine, tooling, or AI R&D. Counts as government assistance reducing the SR&ED base on funded wages, so keep IRAP scoped cleanly to R&D work.",
    url: "https://cnrc.canada.ca/en/support-technology-innovation/financial-support-technology-innovation",
    info: "irap" as InfoKey,
  },
];

const CHECKLIST = [
  "Confirm CCPC status and Canadian control (citizenship, board composition, voting control, and Investment Canada Act sections 26 to 28) with tax and corporate counsel.",
  "Audit total product labour over the full 37-month window so non-Ontario contractors never push Ontario labour below 80% or Ontario T4 wages below 25%.",
  "Obtain written guidance on CMF recoupable financing assistance-grind treatment (conservative reduces both OIDMTC and SR&ED; optimistic reduces neither; SR&ED-only is the middle case).",
  "Secure liquidity equal to Peak Cash Bridge plus a 3 to 6 month tax-refund delay reserve before signing production commitments.",
  "Keep one production title per program per application intake and target April readiness for annual CMF and Ontario Creates calls (verify exact release dates).",
  "Track SR&ED technical uncertainty logs and monthly time sheets separately from routine game production labour.",
];

export function RulesAndChecklist() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1 text-xs leading-relaxed text-amber-950">
            <p className="inline-flex items-center gap-0.5 font-semibold">
              CMF Assistance-Grind Sensitivity
              <InfoTip topic="grindTreatment" />
            </p>
            <p>
              Whether recoupable CMF financing counts as government assistance that reduces OIDMTC
              and SR&amp;ED tax credit bases can swing refunds by over $300K on a $2M budget. Use
              the Conservative / Optimistic toggle in the header to inspect both ends before
              locking a cash plan.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">2026-27 Program Reference</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-0.5">
            Owned IP vs licensed IP
            <InfoTip topic="ownedIp" />
          </span>
          <span className="inline-flex items-center gap-0.5">
            Commercialization support
            <InfoTip topic="commercialization" />
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {PROGRAMS.map((prog) => (
            <div
              key={prog.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-900">
                  {prog.name}
                  <InfoTip topic={prog.info} className="-my-1" />
                </div>
                <div className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {prog.cap}
                </div>
                <p className="pt-1 text-xs leading-relaxed text-slate-600">{prog.details}</p>
              </div>
              <a
                href={prog.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-700"
              >
                Official guidelines
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Application Readiness Checklist
        </h3>
        <ul className="space-y-2.5">
          {CHECKLIST.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
