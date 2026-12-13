"use client";

import { BusinessCase, FinancialInputs, ScenarioKey } from "@/lib/types";
import {
  calculateFinancialFeasibility,
  evaluateActiveScenario,
  round
} from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";
import { AlertTriangle } from "lucide-react";

interface FinancialViewProps {
  activeCase: BusinessCase;
  onSelectScenario: (scenario: ScenarioKey) => void;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function FinancialView({
  activeCase,
  onSelectScenario,
  onUpdateCase
}: FinancialViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const scenarioKey = bundle.scenarioKey;
  const inputs = bundle.scenario.unitEconomics;
  const fe = bundle.fin;

  const updateInputs = (patch: Partial<FinancialInputs>) => {
    const target = bundle.caseData.scenarios[scenarioKey];
    onUpdateCase({
      ...bundle.caseData,
      scenarios: {
        ...bundle.caseData.scenarios,
        [scenarioKey]: {
          ...target,
          unitEconomics: {
            ...target.unitEconomics,
            ...patch
          }
        }
      }
    });
  };

  const scenarioComparison = (
    ["conservative", "base", "optimistic"] as ScenarioKey[]
  ).map((s) => {
    const res = calculateFinancialFeasibility(
      bundle.caseData.scenarios[s].unitEconomics,
      bundle.caseData.planningHorizonMonths
    );
    return {
      name: s[0].toUpperCase() + s.slice(1),
      ...res
    };
  });

  const aovSensitivity = [420, 470, 520, 570, 620].map((testAov) => {
    const sim = calculateFinancialFeasibility(
      { ...inputs, aov: testAov },
      bundle.caseData.planningHorizonMonths
    );
    return {
      aov: `₹${testAov}`,
      contrib: sim.contributionPerOrder,
      breakEven: sim.breakEvenOrders,
      opProfitLakh: sim.monthlyOperatingProfitLakh
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">
                Financial Feasibility & Unit Economics
              </h1>
              <EvidenceBadge status="CALCULATED" />
            </div>
            <p className="text-xs text-subink mt-1">
              Deterministic order-level contribution, inspectable fixed-cost break-even formula, and monthly operating profit projections.
            </p>
          </div>

          <div className="flex items-center gap-1 bg-canvas border border-line p-1 rounded-md">
            {(["conservative", "base", "optimistic"] as ScenarioKey[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSelectScenario(s)}
                className={`px-3 py-1.5 rounded text-xs font-semibold capitalize transition ${
                  scenarioKey === s
                    ? "bg-brand text-white"
                    : "text-subink hover:text-ink"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {!fe.isViable && (
          <div className="bg-amber-50 border border-warn rounded-lg p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-warn shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                Zero or Negative Contribution Per Order (₹{fe.contributionPerOrder})
              </div>
              <p className="mt-0.5">
                Gross profit per order (₹{fe.grossProfitPerOrder}) does not exceed variable costs per order (₹{fe.variableCostPerOrder}). Break-even order volume is undefined until unit contribution turns positive.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="border border-line rounded-lg p-3.5 bg-canvas/50">
            <div className="text-[11px] text-subink">Monthly Revenue</div>
            <div className="text-xl font-bold text-navy mt-1">
              ₹{fe.monthlyRevenueLakh} L
            </div>
            <div className="text-[11px] text-subink mt-0.5">
              {fe.monthlyOrders.toLocaleString("en-IN")} orders/mo
            </div>
          </div>

          <div className="border border-line rounded-lg p-3.5 bg-canvas/50">
            <div className="text-[11px] text-subink">Contribution / Order</div>
            <div
              className={`text-xl font-bold mt-1 ${
                fe.isViable ? "text-brand" : "text-warn"
              }`}
            >
              ₹{fe.contributionPerOrder}
            </div>
            <div className="text-[11px] text-subink mt-0.5">
              {fe.contributionMarginPct}% contribution margin
            </div>
          </div>

          <div className="border border-line rounded-lg p-3.5 bg-canvas/50">
            <div className="text-[11px] text-subink">Monthly Fixed Opex</div>
            <div className="text-xl font-bold text-navy mt-1">
              ₹{fe.monthlyFixedCostsLakh} L
            </div>
            <div className="text-[11px] text-subink mt-0.5">
              ₹{fe.monthlyFixedCostsInr.toLocaleString("en-IN")} / mo
            </div>
          </div>

          <div className="border border-line rounded-lg p-3.5 bg-canvas/50">
            <div className="text-[11px] text-subink">Break-Even Orders</div>
            <div className="text-xl font-bold text-navy mt-1">
              {fe.breakEvenOrders !== null
                ? fe.breakEvenOrders.toLocaleString("en-IN")
                : "Not Viable"}
            </div>
            <div className="text-[11px] text-subink mt-0.5">
              {fe.breakEvenRevenueLakh !== null
                ? `₹${fe.breakEvenRevenueLakh} L monthly rev`
                : "Requires positive margin"}
            </div>
          </div>

          <div className="border border-line rounded-lg p-3.5 bg-canvas/50">
            <div className="text-[11px] text-subink">Monthly Operating Profit</div>
            <div
              className={`text-xl font-bold mt-1 ${
                fe.monthlyOperatingProfitLakh >= 0 ? "text-navy" : "text-warn"
              }`}
            >
              ₹{fe.monthlyOperatingProfitLakh} L
            </div>
            <div className="text-[11px] text-subink mt-0.5">
              Contrib: ₹{fe.monthlyContributionLakh} L
            </div>
          </div>
        </div>

        <div className="bg-ice/35 border border-brand/25 rounded-lg p-4 space-y-1.5 text-xs">
          <div className="font-bold text-navy">
            Inspectable Break-Even & Contribution Derivation ({bundle.scenario.name})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-ink">
            <div>1. Gross Profit / Order = {fe.formulas.grossProfit}</div>
            <div>2. Variable Costs / Order = {fe.formulas.variableCost}</div>
            <div>3. Contribution / Order = {fe.formulas.contribution}</div>
            <div className="font-semibold text-navy">
              4. Break-Even Volume = {fe.formulas.breakEven}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-canvas border border-line rounded-lg p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-navy">
                Unit Economics Inputs ({bundle.scenario.name})
              </span>
              <EvidenceBadge status="USER INPUT" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-ink block mb-1">
                  Average Order Value (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={inputs.aov}
                  onChange={(e) =>
                    updateInputs({ aov: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Gross Margin (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={inputs.grossMarginPct}
                  onChange={(e) =>
                    updateInputs({
                      grossMarginPct: Math.min(100, Math.max(0, Number(e.target.value) || 0))
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Delivery Cost / Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.deliveryCostPerOrder}
                  onChange={(e) =>
                    updateInputs({
                      deliveryCostPerOrder: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Packaging Cost / Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.packagingCostPerOrder}
                  onChange={(e) =>
                    updateInputs({
                      packagingCostPerOrder: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Payment Processing / Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.paymentProcessingCostPerOrder}
                  onChange={(e) =>
                    updateInputs({
                      paymentProcessingCostPerOrder: Math.max(
                        0,
                        Number(e.target.value) || 0
                      )
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Other Variable Cost / Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs.otherVariableCostPerOrder}
                  onChange={(e) =>
                    updateInputs({
                      otherVariableCostPerOrder: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Expected Active Customers
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={inputs.expectedActiveCustomers}
                  onChange={(e) =>
                    updateInputs({
                      expectedActiveCustomers: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="font-medium text-ink block mb-1">
                  Orders / Customer / Month
                </label>
                <input
                  type="number"
                  min={0.5}
                  step={0.1}
                  value={inputs.expectedOrdersPerCustomer}
                  onChange={(e) =>
                    updateInputs({
                      expectedOrdersPerCustomer: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>

              <div className="col-span-2">
                <label className="font-medium text-ink block mb-1">
                  Monthly Fixed Operating Costs (₹ — ₹{(inputs.monthlyFixedCosts / 100_000).toFixed(2)} Lakh)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={inputs.monthlyFixedCosts}
                  onChange={(e) =>
                    updateInputs({
                      monthlyFixedCosts: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
            </div>
          </div>

          <div className="xl:col-span-7 space-y-4">
            <div className="border border-line rounded-lg p-4">
              <div className="text-xs font-bold text-navy mb-2">
                {bundle.caseData.planningHorizonMonths}-Month Revenue & Operating Profit Ramp (₹ Lakhs)
              </div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={fe.projections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E1E8F0" />
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip formatter={(v: number) => `₹${v} L`} />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar dataKey="revenueLakh" name="Revenue (₹ L)" fill="#2878D0" radius={[3, 3, 0, 0]} />
                    <Line type="monotone" dataKey="profitLakh" name="Operating Profit (₹ L)" stroke="#E99A43" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-line rounded-lg overflow-hidden">
                <div className="bg-canvas px-3 py-2 text-xs font-bold text-navy border-b border-line">
                  Scenario Comparison
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-subink">
                      <th className="py-2 px-3">Scenario</th>
                      <th className="py-2 px-3 text-right">Fixed Opex</th>
                      <th className="py-2 px-3 text-right">Contrib/Ord</th>
                      <th className="py-2 px-3 text-right">Break-Even</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {scenarioComparison.map((row) => (
                      <tr key={row.name}>
                        <td className="py-2 px-3 font-semibold">{row.name}</td>
                        <td className="py-2 px-3 text-right">₹{row.monthlyFixedCostsLakh} L</td>
                        <td className="py-2 px-3 text-right">₹{row.contributionPerOrder}</td>
                        <td className="py-2 px-3 text-right">
                          {row.breakEvenOrders !== null ? row.breakEvenOrders.toLocaleString("en-IN") : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-line rounded-lg overflow-hidden">
                <div className="bg-canvas px-3 py-2 text-xs font-bold text-navy border-b border-line">
                  AOV Sensitivity Table
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-subink">
                      <th className="py-2 px-3">Test AOV</th>
                      <th className="py-2 px-3 text-right">Contrib/Ord</th>
                      <th className="py-2 px-3 text-right">Break-Even</th>
                      <th className="py-2 px-3 text-right">Op Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {aovSensitivity.map((row) => (
                      <tr key={row.aov}>
                        <td className="py-2 px-3 font-semibold">{row.aov}</td>
                        <td className="py-2 px-3 text-right">₹{row.contrib}</td>
                        <td className="py-2 px-3 text-right">
                          {row.breakEven !== null ? row.breakEven.toLocaleString("en-IN") : "N/A"}
                        </td>
                        <td className="py-2 px-3 text-right">₹{round(row.opProfitLakh, 1)} L</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}