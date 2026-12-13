"use client";

import { useState } from "react";
import { BusinessCase, SavedReportSnapshot } from "@/lib/types";
import { CITY_DIMENSIONS } from "@/lib/data";
import {
  buildReportFromCase,
  calculateCityRankings,
  calculateFinancialFeasibility,
  calculateMarketSizing,
  evaluateActiveScenario
} from "@/lib/engine";
import { INDIA_CITIES } from "@/lib/data";
import { EvidenceBadge } from "./Badges";
import { Archive, Download, FilePlus2, Printer } from "lucide-react";

interface ReportsViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function ReportsView({
  activeCase,
  onUpdateCase
}: ReportsViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const [selectedReportId, setSelectedReportId] = useState<string>(
    bundle.caseData.reports[0]?.id || ""
  );

  const generateNewSnapshot = () => {
    const snap = buildReportFromCase(bundle.caseData);
    onUpdateCase({
      ...bundle.caseData,
      reports: [snap, ...bundle.caseData.reports]
    });
    setSelectedReportId(snap.id);
  };

  const archiveReport = (id: string) => {
    onUpdateCase({
      ...bundle.caseData,
      reports: bundle.caseData.reports.map((r) =>
        r.id === id
          ? {
              ...r,
              archived: true,
              archiveReason: "Marked outdated by analyst."
            }
          : r
      )
    });
  };

  const activeReport: SavedReportSnapshot | undefined =
    bundle.caseData.reports.find((r) => r.id === selectedReportId) ||
    bundle.caseData.reports[0];

  const snapshotScenario =
    activeReport?.assumptionSnapshot?.scenario || bundle.scenario;
  const snapshotWeights =
    activeReport?.assumptionSnapshot?.cityWeights || bundle.caseData.cityWeights;
  const snapshotCityIds =
    activeReport?.assumptionSnapshot?.selectedCityIds ||
    bundle.caseData.selectedCityIds;
  const snapshotHorizon =
    activeReport?.assumptionSnapshot?.planningHorizonMonths ||
    bundle.caseData.planningHorizonMonths;
  const snapshotBudget =
    activeReport?.assumptionSnapshot?.investmentBudgetCr ||
    bundle.caseData.investmentBudgetCr;

  const repCities = INDIA_CITIES.filter((c) => snapshotCityIds.includes(c.id));
  const repRankings = calculateCityRankings(repCities, snapshotWeights);
  const repSizing = calculateMarketSizing(snapshotScenario.marketAssumptions);
  const repFin = calculateFinancialFeasibility(
    snapshotScenario.unitEconomics,
    snapshotHorizon
  );

  const exportJson = () => {
    const payload = {
      platform: "MARKETPULSE",
      preparedBy: "suryansh",
      exportedAt: new Date().toISOString(),
      reportMetadata: activeReport || null,
      reproducedCalculations: {
        sizing: repSizing,
        rankings: repRankings.ranked.map((r, idx) => ({
          rank: idx + 1,
          city: r.city.name,
          score: r.score,
          breakdown: r.breakdown
        })),
        financials: repFin
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `marketpulse_${bundle.caseData.companyName.toLowerCase().replace(/\s+/g, "_")}_${snapshotScenario.id}_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-line rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-navy">
              Reproducible Strategy Reports
            </h1>
            <p className="text-xs text-subink mt-1">
              Each report stores its business case ID, scenario ID, calculation version, timestamp, assumption snapshot, and source citations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={generateNewSnapshot}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-canvas border border-line text-navy text-xs font-semibold px-3.5 py-2 rounded-md"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-brand" />
              Snapshot Active ({bundle.scenario.name})
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-canvas border border-line text-ink text-xs font-semibold px-3.5 py-2 rounded-md"
            >
              <Download className="w-3.5 h-3.5 text-brand" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-4 py-2 rounded-md"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {bundle.caseData.reports.map((rep) => {
            const selected = activeReport?.id === rep.id;
            return (
              <div
                key={rep.id}
                onClick={() => setSelectedReportId(rep.id)}
                className={`p-3.5 rounded-lg border cursor-pointer transition space-y-1.5 ${
                  selected
                    ? "bg-ice/50 border-brand"
                    : rep.archived
                    ? "bg-slate-50 border-line opacity-75"
                    : "bg-white border-line hover:bg-canvas"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-navy truncate">
                    {rep.title}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                      rep.archived
                        ? "bg-amber-50 text-amber-900 border border-warn/40"
                        : "bg-brand text-white"
                    }`}
                  >
                    {rep.archived ? "OUTDATED" : rep.version}
                  </span>
                </div>
                <div className="text-[11px] text-subink">
                  SOM: ₹{rep.somCr} Cr · Contrib: ₹{rep.contributionPerOrder}/ord · Fixed: ₹{rep.monthlyFixedCostsLakh} L
                </div>
                <div className="flex items-center justify-between text-[10px] text-subink pt-1">
                  <span>{rep.generatedAt.slice(0, 10)} · {rep.calculationVersion}</span>
                  {!rep.archived && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        archiveReport(rep.id);
                      }}
                      className="inline-flex items-center gap-1 text-subink hover:text-warn"
                    >
                      <Archive className="w-3 h-3" />
                      Archive
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-line rounded-lg p-8 space-y-8">
        <section className="border-b-2 border-navy pb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-widest uppercase text-brand">
              MARKETPULSE · REPRODUCIBLE STRATEGY REPORT
            </span>
            <span className="text-xs text-subink">
              Prepared by suryansh · {activeReport?.generatedAt || new Date().toISOString()}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy">
            {bundle.caseData.companyName}: {bundle.caseData.targetGeography} Expansion Plan
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs">
            <div className="bg-canvas border border-line rounded p-3">
              <div className="text-subink">Business Case ID</div>
              <div className="font-semibold text-navy mt-0.5 truncate">
                {activeReport?.businessCaseId || bundle.caseData.id}
              </div>
            </div>
            <div className="bg-canvas border border-line rounded p-3">
              <div className="text-subink">Scenario</div>
              <div className="font-bold text-brand uppercase mt-0.5">
                {snapshotScenario.name} ({snapshotScenario.id})
              </div>
            </div>
            <div className="bg-canvas border border-line rounded p-3">
              <div className="text-subink">Calculation Version</div>
              <div className="font-semibold text-navy mt-0.5">
                {activeReport?.calculationVersion || "calc-v2.1.0"}
              </div>
            </div>
            <div className="bg-canvas border border-line rounded p-3">
              <div className="text-subink">Capital Envelope</div>
              <div className="font-bold text-navy mt-0.5">₹{snapshotBudget} Crore</div>
            </div>
            <div className="bg-canvas border border-line rounded p-3">
              <div className="text-subink">Planning Horizon</div>
              <div className="font-bold text-navy mt-0.5">{snapshotHorizon} Months</div>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy">
              1. Executive Summary & Market Sizing ({snapshotScenario.name})
            </h3>
            <EvidenceBadge status="CALCULATED" />
          </div>
          <p className="text-xs text-ink leading-relaxed">
            Based on {repCities.length} evaluated Indian metros, <strong>{repRankings.ranked[0]?.city.name}</strong> ranks first with a weighted attractiveness score of <strong>{repRankings.ranked[0]?.score}/100</strong>. Under the <strong>{snapshotScenario.name}</strong> scenario ({snapshotScenario.marketAssumptions.targetCustomerPct}% target household share, ₹{snapshotScenario.marketAssumptions.annualSpending.toLocaleString("en-IN")}/yr spend, {snapshotScenario.marketAssumptions.serviceableGeoPct}% serviceable wards, and {snapshotScenario.marketAssumptions.achievableSharePct}% capture rate), TAM is <strong>₹{repSizing.tamCr.toLocaleString("en-IN")} Cr</strong>, SAM is <strong>₹{repSizing.samCr.toLocaleString("en-IN")} Cr</strong>, and 12-month SOM is <strong>₹{repSizing.somCr.toLocaleString("en-IN")} Cr</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy">
              2. 8-Dimension City Attractiveness Decomposition
            </h3>
            <EvidenceBadge status="ASSUMPTION" />
          </div>
          <table className="w-full text-left border-collapse text-xs border border-line">
            <thead>
              <tr className="bg-canvas border-b border-line text-navy">
                <th className="py-2 px-3">Dimension (Weight)</th>
                {repRankings.ranked.map((r, idx) => (
                  <th key={r.city.id} className="py-2 px-3 text-center">
                    #{idx + 1} {r.city.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CITY_DIMENSIONS.map((dim) => (
                <tr key={dim.key}>
                  <td className="py-1.5 px-3 font-medium">
                    {dim.label} ({snapshotWeights[dim.key]}%)
                  </td>
                  {repRankings.ranked.map((r) => (
                    <td key={r.city.id} className="py-1.5 px-3 text-center">
                      {r.city.scores[dim.key]} ({r.breakdown[dim.key].toFixed(2)})
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="bg-canvas font-bold text-navy">
                <td className="py-2 px-3">Total Weighted Score (100%)</td>
                {repRankings.ranked.map((r) => (
                  <td key={r.city.id} className="py-2 px-3 text-center text-brand">
                    {r.score} / 100
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-bold text-navy">
            3. Competitor Landscape & Verification Status
          </h3>
          <table className="w-full text-left border-collapse text-xs border border-line">
            <thead>
              <tr className="bg-canvas border-b border-line text-navy">
                <th className="py-2 px-3">Player</th>
                <th className="py-2 px-3">Model</th>
                <th className="py-2 px-3">Supporting Evidence & Filing Date</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bundle.caseData.competitors.map((comp) => (
                <tr key={comp.id}>
                  <td className="py-2 px-3 font-semibold text-navy">{comp.name}</td>
                  <td className="py-2 px-3">{comp.businessModel}</td>
                  <td className="py-2 px-3">
                    <div>{comp.supportingEvidence}</div>
                    <div className="text-[10px] text-subink mt-0.5">
                      Published: {comp.publicationDate} {comp.sourceUrl ? `· ${comp.sourceUrl}` : ""}
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <EvidenceBadge status={comp.verificationStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy">
              4. Unit Economics & Inspectable Break-Even Derivation
            </h3>
            <EvidenceBadge status="CALCULATED" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="border border-line rounded p-3">
              <div className="text-subink">Contribution / Order</div>
              <div className="text-base font-bold text-navy mt-0.5">₹{repFin.contributionPerOrder}</div>
            </div>
            <div className="border border-line rounded p-3">
              <div className="text-subink">Monthly Fixed Opex</div>
              <div className="text-base font-bold text-navy mt-0.5">₹{repFin.monthlyFixedCostsLakh} L</div>
            </div>
            <div className="border border-line rounded p-3">
              <div className="text-subink">Break-Even Orders</div>
              <div className="text-base font-bold text-navy mt-0.5">
                {repFin.breakEvenOrders !== null ? `${repFin.breakEvenOrders.toLocaleString("en-IN")}/mo` : "Not Viable"}
              </div>
            </div>
            <div className="border border-line rounded p-3">
              <div className="text-subink">Steady Monthly Revenue</div>
              <div className="text-base font-bold text-navy mt-0.5">₹{repFin.monthlyRevenueLakh} L</div>
            </div>
            <div className="border border-line rounded p-3">
              <div className="text-subink">Steady Operating Profit</div>
              <div className="text-base font-bold text-brand mt-0.5">₹{repFin.monthlyOperatingProfitLakh} L</div>
            </div>
          </div>
          <div className="bg-canvas border border-line rounded p-3 text-xs text-ink space-y-1">
            <div>• <strong>Gross Profit / Order:</strong> {repFin.formulas.grossProfit}</div>
            <div>• <strong>Variable Cost / Order:</strong> {repFin.formulas.variableCost}</div>
            <div>• <strong>Contribution / Order:</strong> {repFin.formulas.contribution}</div>
            <div>• <strong>Break-Even Formula:</strong> {repFin.formulas.breakEven}</div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-bold text-navy">
            5. Tracked Evidence, Sources & Scenario Assumptions
          </h3>
          <table className="w-full text-left border-collapse text-xs border border-line">
            <thead>
              <tr className="bg-canvas border-b border-line text-navy">
                <th className="py-2 px-3">Metric</th>
                <th className="py-2 px-3">Value</th>
                <th className="py-2 px-3">Source & Supporting Evidence</th>
                <th className="py-2 px-3">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bundle.caseData.evidenceRecords.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2 px-3 font-medium">{ev.metricName}</td>
                  <td className="py-2 px-3 font-semibold">{ev.value} {ev.unit}</td>
                  <td className="py-2 px-3">
                    <div className="font-medium">{ev.sourceName} ({ev.publicationDate})</div>
                    <div className="text-[11px] text-subink">{ev.supportingEvidence}</div>
                  </td>
                  <td className="py-2 px-3">
                    <EvidenceBadge status={ev.verificationStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}