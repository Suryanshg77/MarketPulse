"use client";

import { useState } from "react";
import { BusinessCase, NavModuleId } from "@/lib/types";
import {
  buildReportFromCase,
  evaluateActiveScenario,
  round
} from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import { AlertTriangle, FileText, RefreshCw } from "lucide-react";

interface RecommendationViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
  onNavigate: (id: NavModuleId) => void;
}

export default function RecommendationView({
  activeCase,
  onUpdateCase,
  onNavigate
}: RecommendationViewProps) {
  const [loadingNarrative, setLoadingNarrative] = useState(false);

  const bundle = evaluateActiveScenario(activeCase);
  const { scenario, sizing, rankings, fin, readiness } = bundle;
  const topCity = rankings.ranked[0];
  const secondCity = rankings.ranked[1];

  const regenerateNarrative = async () => {
    setLoadingNarrative(true);
    try {
      const res = await fetch("/api/narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: bundle.caseData.companyName,
          topCity: topCity?.city.name,
          topScore: topCity?.score,
          somCr: sizing.somCr,
          contributionPerOrder: fin.contributionPerOrder,
          breakEvenOrders: fin.breakEvenOrders
        })
      });
      const data = await res.json();
      if (data.narrative) {
        onUpdateCase({
          ...bundle.caseData,
          aiNarrativeOverride: data.narrative,
          narrativeMode: data.mode || "deterministic"
        });
      }
    } finally {
      setLoadingNarrative(false);
    }
  };

  const saveReportSnapshot = () => {
    const snap = buildReportFromCase(bundle.caseData);
    onUpdateCase({
      ...bundle.caseData,
      reports: [snap, ...bundle.caseData.reports]
    });
    onNavigate("reports");
  };

  const budgetCr = bundle.caseData.investmentBudgetCr;
  const allocation = [
    {
      bucket: "Dark-Store Fit-Out & Cold-Chain Capex",
      pct: 36,
      amountCr: round(budgetCr * 0.36, 2),
      note: "Initial micro-warehouses, racking, and refrigeration units"
    },
    {
      bucket: "Working Capital & Perishable Inventory",
      pct: 24,
      amountCr: round(budgetCr * 0.24, 2),
      note: "Direct farm procurement and fast-moving staple buffer"
    },
    {
      bucket: "Hyperlocal Customer Acquisition & Retention",
      pct: 22,
      amountCr: round(budgetCr * 0.22, 2),
      note: "Apartment activation, gated-community trials, and referral credits"
    },
    {
      bucket: "Operating Contingency & Tech Ops Reserve",
      pct: 18,
      amountCr: round(budgetCr * 0.18, 2),
      note: "6-month fixed-cost runway buffer prior to break-even"
    }
  ];

  const defaultSummary = `${bundle.caseData.companyName} should execute a phased ${bundle.caseData.planningHorizonMonths}-month market entry beginning in ${topCity?.city.name || "the top-ranked city"} (weighted score ${topCity?.score ?? 0}/100), targeting an estimated ₹${sizing.somCr.toLocaleString("en-IN")} Cr serviceable obtainable market (${scenario.marketAssumptions.achievableSharePct}% of SAM) under the ${scenario.name} scenario. At ₹${scenario.unitEconomics.aov} AOV and ${scenario.unitEconomics.grossMarginPct}% gross margin, each order generates ₹${fin.contributionPerOrder} contribution against ₹${fin.monthlyFixedCostsLakh} L monthly fixed costs, requiring ${fin.breakEvenOrders !== null ? `${fin.breakEvenOrders.toLocaleString("en-IN")} monthly orders` : "margin improvement"} to break even.`;

  const sections = [
    {
      num: "01",
      title: "Executive Summary",
      body: bundle.caseData.aiNarrativeOverride || defaultSummary
    },
    {
      num: "02",
      title: "Business Problem",
      body: `Allocate ₹${budgetCr} Cr across a ${bundle.caseData.planningHorizonMonths}-month horizon to launch ${bundle.caseData.productOrService} in India without overextending fixed dark-store overhead in saturated metro wards.`
    },
    {
      num: "03",
      title: "Market Opportunity",
      body: `${bundle.caseData.targetSegment} across ${bundle.selectedCities.length} candidate metros represent ${sizing.eligibleCustomers.toLocaleString("en-IN")} eligible households with recurring grocery spend.`
    },
    {
      num: "04",
      title: "TAM, SAM and SOM",
      body: `TAM: ₹${sizing.tamCr.toLocaleString("en-IN")} Cr · SAM: ₹${sizing.samCr.toLocaleString("en-IN")} Cr · SOM (${bundle.caseData.planningHorizonMonths}m): ₹${sizing.somCr.toLocaleString("en-IN")} Cr (${scenario.name} scenario, ${scenario.marketAssumptions.achievableSharePct}% SAM capture).`
    },
    {
      num: "05",
      title: "City Rankings",
      body: rankings.ranked
        .map((r, i) => `#${i + 1} ${r.city.name} (${r.score}/100)`)
        .join(" · ")
    },
    {
      num: "06",
      title: "Recommended Entry City",
      body: topCity
        ? `${topCity.city.name} (${topCity.city.state}) — ${topCity.city.rankingExplanation}`
        : "Select at least one city in Opportunity Setup."
    },
    {
      num: "07",
      title: "Customer Segment",
      body: `${bundle.caseData.targetSegment} — prioritizing high-repeat apartment catchments seeking residue-free fresh produce and reliable scheduled/express delivery.`
    },
    {
      num: "08",
      title: "Competitor Analysis",
      body: `Filing-verified incumbents (Blinkit, Swiggy Instamart) dominate rapid convenience, leaving curated organic and scheduled family replenishment underserved.`
    },
    {
      num: "09",
      title: "Financial Feasibility",
      body: `Steady monthly revenue of ₹${fin.monthlyRevenueLakh} L yields ₹${fin.monthlyOperatingProfitLakh} L operating profit after ₹${fin.monthlyFixedCostsLakh} L fixed costs; break-even sits at ${fin.breakEvenOrders !== null ? `${fin.breakEvenOrders.toLocaleString("en-IN")} orders/month` : "not viable under current inputs"}.`
    },
    {
      num: "10",
      title: "Main Risks",
      body: `Elevated CAC in contested pin codes, perishable shrinkage above 4%, and micro-warehouse rental escalation if expansion accelerates prematurely.`
    },
    {
      num: "11",
      title: "Risk Mitigation",
      body: `Gate Series-2 store openings behind a 60-day ward pilot achieving ≥₹${fin.contributionPerOrder} contribution/order and ≥75% of break-even order density.`
    }
  ];

  const unpassed = readiness.checks.filter((c) => !c.passed);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">
                Strategy Recommendation Brief ({scenario.name})
              </h1>
              <EvidenceBadge status="CALCULATED" />
            </div>
            <p className="text-xs text-subink mt-1">
              Synthesized directly from saved scenario inputs, 8-dimension city scores, and unit economics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={regenerateNarrative}
              disabled={loadingNarrative}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-canvas border border-line text-ink text-xs font-semibold px-3.5 py-2 rounded-md"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-brand ${
                  loadingNarrative ? "animate-spin" : ""
                }`}
              />
              {loadingNarrative ? "Synthesizing..." : "Regenerate Synthesis"}
            </button>
            <button
              type="button"
              onClick={saveReportSnapshot}
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-4 py-2 rounded-md"
            >
              <FileText className="w-3.5 h-3.5" />
              Save Version & Open Report
            </button>
          </div>
        </div>

        {!readiness.isFullyReady && (
          <div className="bg-amber-50 border border-warn rounded-lg p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-warn shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                Preliminary Recommendation Status ({readiness.passedCount}/{readiness.totalCount} Readiness Gates Passed)
              </div>
              <ul className="mt-1 space-y-0.5">
                {unpassed.map((r) => (
                  <li key={r.id}>
                    • {r.label} ({r.detail})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec) => (
            <div
              key={sec.num}
              className={`border border-line rounded-lg p-4 ${
                sec.num === "01" ? "md:col-span-2 bg-ice/35 border-brand/30" : "bg-white"
              }`}
            >
              <div className="text-xs font-bold text-brand">
                {sec.num}. {sec.title}
              </div>
              <p className="text-xs text-ink mt-1.5 leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-line">
          <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
            12. Recommended Investment Allocation (₹{budgetCr} Cr Total)
          </h2>
          <div className="overflow-x-auto border border-line rounded-lg">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-canvas border-b border-line text-navy">
                  <th className="py-2 px-3">Capital Bucket</th>
                  <th className="py-2 px-3 text-right">Share</th>
                  <th className="py-2 px-3 text-right">Allocation</th>
                  <th className="py-2 px-3">Deployment Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {allocation.map((row) => (
                  <tr key={row.bucket}>
                    <td className="py-2 px-3 font-semibold text-navy">
                      {row.bucket}
                    </td>
                    <td className="py-2 px-3 text-right">{row.pct}%</td>
                    <td className="py-2 px-3 text-right font-bold text-brand">
                      ₹{row.amountCr} Cr
                    </td>
                    <td className="py-2 px-3 text-subink">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-line text-xs">
          <div className="border border-line rounded-lg p-4 space-y-1.5">
            <div className="font-bold text-navy">
              13. Market-Entry Sequence
            </div>
            <p className="text-ink">
              <strong>Phase 1 (M1–M4):</strong> 3 dark stores in {topCity?.city.name} core wards.
            </p>
            <p className="text-ink">
              <strong>Phase 2 (M5–M8):</strong> Expand to 8 stores in {topCity?.city.name} upon hitting unit break-even.
            </p>
            <p className="text-ink">
              <strong>Phase 3 (M9–M12):</strong> Enter {secondCity?.city.name || "second metro"} with 3 pilot stores.
            </p>
          </div>

          <div className="border border-line rounded-lg p-4 space-y-1.5">
            <div className="font-bold text-navy">
              14. First 90-Day Execution Plan
            </div>
            <p className="text-ink">
              <strong>Days 1–30:</strong> Finalize leases, FSSAI registrations, and cold-chain vendor contracts.
            </p>
            <p className="text-ink">
              <strong>Days 31–60:</strong> Launch invite-only apartment pilot and calibrate picker dispatch SLA.
            </p>
            <p className="text-ink">
              <strong>Days 61–90:</strong> Audit contribution per order and cohort repeat retention before Phase 2 capex.
            </p>
          </div>

          <div className="border border-line rounded-lg p-4 space-y-1.5">
            <div className="font-bold text-navy">
              15. Key Performance Indicators (KPIs)
            </div>
            <p className="text-ink">
              • Contribution / Order ≥ ₹{fin.contributionPerOrder}
            </p>
            <p className="text-ink">
              • 30-Day Customer Repeat Rate ≥ 45%
            </p>
            <p className="text-ink">
              • Perishable Shrinkage ≤ 3.5% of GMV
            </p>
          </div>
        </div>

        <div className="bg-canvas border border-line rounded-lg p-4 space-y-1.5 text-xs">
          <div className="font-bold text-navy">
            16 & 17. Data Limitations, Sources & Assumptions
          </div>
          <p className="text-subink">
            Macro indicators are sourced from World Bank WDI India, MoSPI HCES 2023–24, and statutory NSE/company annual reports. City attractiveness scores, TAM/SAM/SOM capture percentages, and unit economics inputs represent user-configurable model assumptions and must be validated during the 90-day pilot.
          </p>
        </div>
      </div>
    </div>
  );
}