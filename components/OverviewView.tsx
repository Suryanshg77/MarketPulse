"use client";

import { BusinessCase, NavModuleId, ScenarioKey } from "@/lib/types";
import { evaluateActiveScenario } from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Plus
} from "lucide-react";

interface OverviewViewProps {
  activeCase: BusinessCase;
  onSelectScenario: (scenario: ScenarioKey) => void;
  onNavigate: (id: NavModuleId) => void;
  onCreateNew: () => void;
}

export default function OverviewView({
  activeCase,
  onSelectScenario,
  onNavigate,
  onCreateNew
}: OverviewViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const { scenarioKey, scenario, sizing, rankings, fin, verification, readiness } =
    bundle;
  const topCity = rankings.ranked[0];
  const visibleReports = bundle.caseData.reports.filter((r) => !r.archived);
  const archivedCount = bundle.caseData.reports.filter((r) => r.archived).length;

  const assumptionsToValidate = [
    `${scenario.name} scenario assumes ${scenario.marketAssumptions.achievableSharePct}% capture of ₹${sizing.samCr.toLocaleString("en-IN")} Cr SAM (= ₹${sizing.somCr.toLocaleString("en-IN")} Cr SOM) and ${scenario.marketAssumptions.month12AdoptionPct}% Month-12 adoption.`,
    `City dimension scores use structured illustrative baselines; verify dark-store lease quotes in ${topCity?.city.name || "target city"} at ≤₹${topCity?.city.darkStoreLeasePerSqFt || 60}/sq.ft.`,
    `Break-even volume (${fin.breakEvenOrders !== null ? `${fin.breakEvenOrders.toLocaleString("en-IN")} orders/mo` : "Not Viable"}) is calculated from ₹${fin.monthlyFixedCostsInr.toLocaleString("en-IN")} fixed opex ÷ ₹${fin.contributionPerOrder} contribution/order.`
  ];

  return (
    <div className="space-y-6">
      {bundle.warning && (
        <div className="bg-amber-50 border border-warn text-amber-950 text-xs px-4 py-3 rounded-md flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warn shrink-0" />
          <span>{bundle.warning}</span>
        </div>
      )}

      <div className="bg-white border border-line rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-brand uppercase tracking-wider">
              Market Entry Overview
            </span>
            <EvidenceBadge status="USER INPUT" />
          </div>
          <h1 className="text-2xl font-bold text-navy">
            {bundle.caseData.companyName} — {bundle.caseData.targetGeography} Expansion
          </h1>
          <p className="text-sm text-subink max-w-3xl">
            {bundle.caseData.businessDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Active Scenario Selector"
            className="flex items-center gap-1 bg-canvas border border-line p-1 rounded-md"
          >
            {(["conservative", "base", "optimistic"] as ScenarioKey[]).map((key) => {
              const selected = scenarioKey === key;
              const label = key[0].toUpperCase() + key.slice(1);
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectScenario(key)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                    selected
                      ? "bg-brand text-white shadow-sm"
                      : "text-subink hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-canvas border border-line text-ink text-xs font-semibold px-3.5 py-2 rounded-md transition"
          >
            <Plus className="w-3.5 h-3.5 text-brand" />
            New Case
          </button>
          <button
            type="button"
            onClick={() => onNavigate("recommendation")}
            className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-4 py-2 rounded-md transition"
          >
            Strategy Brief
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-line rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-subink">
            <span>Industry & Target Segment</span>
            <EvidenceBadge status="USER INPUT" />
          </div>
          <div className="text-base font-bold text-navy">
            {bundle.caseData.industry}
          </div>
          <div className="text-xs text-subink truncate">
            {bundle.caseData.targetSegment}
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-subink">
            <span>Available Investment & Horizon</span>
            <EvidenceBadge status="USER INPUT" />
          </div>
          <div className="text-base font-bold text-navy">
            ₹{bundle.caseData.investmentBudgetCr} Crore · {bundle.caseData.planningHorizonMonths} Months
          </div>
          <div className="text-xs text-subink">
            {bundle.caseData.selectedCityIds.length} candidate Indian cities
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-subink">
            <span>Market Opportunity ({scenario.name})</span>
            <EvidenceBadge status="CALCULATED" />
          </div>
          <div className="text-base font-bold text-brand">
            ₹{sizing.somCr.toLocaleString("en-IN")} Cr SOM ({scenario.marketAssumptions.achievableSharePct}% SAM)
          </div>
          <div className="text-xs text-subink">
            SAM: ₹{sizing.samCr.toLocaleString("en-IN")} Cr · TAM: ₹{sizing.tamCr.toLocaleString("en-IN")} Cr
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-subink">
            <span>Top-Ranked Entry City</span>
            <EvidenceBadge status="CALCULATED" />
          </div>
          <div className="text-base font-bold text-navy">
            {topCity ? `${topCity.city.name} (${topCity.score}/100)` : "None selected"}
          </div>
          <div className="text-xs text-subink">
            {rankings.sensitivitySummary.split(":")[0]}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-line rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy">
              Analysis Readiness Gates
            </h2>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                readiness.isFullyReady
                  ? "bg-ice text-brand"
                  : "bg-amber-50 text-amber-900 border border-warn/40"
              }`}
            >
              {readiness.passedCount}/{readiness.totalCount} Passed
            </span>
          </div>
          <div className="space-y-2">
            {readiness.checks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.nav)}
                className="w-full flex items-start justify-between text-left p-2.5 rounded-md border border-line hover:bg-canvas transition text-xs gap-2"
              >
                <div className="flex items-start gap-2">
                  {item.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium text-ink">{item.label}</div>
                    <div className="text-[11px] text-subink mt-0.5">
                      {item.detail}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-mutedblue shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-line rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy">
              Unit Economics ({scenario.name})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("financial")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Inspect Formula →
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-canvas border border-line rounded-md p-3">
              <div className="text-subink">Contribution / Order</div>
              <div
                className={`text-lg font-bold mt-0.5 ${
                  fin.isViable ? "text-navy" : "text-warn"
                }`}
              >
                ₹{fin.contributionPerOrder}
              </div>
              <div className="text-[10px] text-subink mt-0.5">
                ₹{fin.grossProfitPerOrder} GP − ₹{fin.variableCostPerOrder} var
              </div>
            </div>
            <div className="bg-canvas border border-line rounded-md p-3">
              <div className="text-subink">Monthly Break-Even</div>
              <div className="text-lg font-bold text-navy mt-0.5">
                {fin.breakEvenOrders !== null
                  ? `${fin.breakEvenOrders.toLocaleString("en-IN")} ord`
                  : "Not Viable"}
              </div>
              <div className="text-[10px] text-subink mt-0.5">
                ₹{fin.monthlyFixedCostsLakh} L fixed ÷ ₹{fin.contributionPerOrder}
              </div>
            </div>
            <div className="bg-canvas border border-line rounded-md p-3">
              <div className="text-subink">Monthly Fixed Opex</div>
              <div className="text-lg font-bold text-navy mt-0.5">
                ₹{fin.monthlyFixedCostsLakh} L
              </div>
              <div className="text-[10px] text-subink mt-0.5">
                ₹{fin.monthlyFixedCostsInr.toLocaleString("en-IN")}/mo
              </div>
            </div>
            <div className="bg-canvas border border-line rounded-md p-3">
              <div className="text-subink">Steady Monthly Profit</div>
              <div
                className={`text-lg font-bold mt-0.5 ${
                  fin.monthlyOperatingProfitLakh >= 0 ? "text-navy" : "text-warn"
                }`}
              >
                ₹{fin.monthlyOperatingProfitLakh} L
              </div>
              <div className="text-[10px] text-subink mt-0.5">
                At {fin.monthlyOrders.toLocaleString("en-IN")} orders/mo
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("competitors")}
            className="w-full py-2 rounded-md border border-line text-xs font-semibold text-navy hover:bg-canvas transition"
          >
            Competitor Intelligence ({verification.verifiedCompetitorsCount}/{verification.totalCompetitorsCount} Filing-Verified)
          </button>
        </div>

        <div className="bg-white border border-line rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy">
              Versioned Reports ({visibleReports.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("reports")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Manage Reports →
            </button>
          </div>
          <div className="space-y-2.5">
            {visibleReports.map((rep) => (
              <div
                key={rep.id}
                onClick={() => onNavigate("reports")}
                className="p-3 rounded-md border border-line hover:bg-canvas cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-navy flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-brand shrink-0" />
                    {rep.title}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-ice text-navy shrink-0">
                    {rep.version}
                  </span>
                </div>
                <div className="text-[11px] text-subink">
                  Scenario: {rep.scenarioName} · Top: {rep.topCity} ({rep.topCityScore}) · SOM ₹{rep.somCr} Cr · Fixed ₹{rep.monthlyFixedCostsLakh} L
                </div>
              </div>
            ))}
            {archivedCount > 0 && (
              <div className="text-[11px] text-subink pt-1">
                {archivedCount} legacy/outdated report archived (viewable in Reports).
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-warn/50 rounded-lg p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-navy">
          <AlertTriangle className="w-4 h-4 text-warn" />
          Important Assumptions Requiring Field Validation
        </div>
        <ul className="space-y-1.5 text-xs text-ink">
          {assumptionsToValidate.map((txt, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-warn font-bold">•</span>
              <span>{txt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}