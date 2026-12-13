"use client";

import { useState } from "react";
import { BusinessCase } from "@/lib/types";
import { evaluateStrategies, ShockFlags } from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface ScenarioViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function ScenarioView({
  activeCase,
  onUpdateCase
}: ScenarioViewProps) {
  const [shocks, setShocks] = useState<ShockFlags>({
    opexPlus15: false,
    adoptionMinus20: false,
    competitorPriceCut: false,
    aovPlus12: false,
    budgetMinus25: false
  });

  const strategies = evaluateStrategies(activeCase, shocks);

  const toggleShock = (key: keyof ShockFlags) => {
    setShocks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const shockControls: { key: keyof ShockFlags; label: string }[] = [
    { key: "opexPlus15", label: "Operating & delivery costs +15%" },
    { key: "adoptionMinus20", label: "Customer adoption -20%" },
    { key: "competitorPriceCut", label: "Competitor price war (-6% AOV, -3.5% GM)" },
    { key: "aovPlus12", label: "Average order value +12%" },
    { key: "budgetMinus25", label: "Available investment -25%" }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">
                Scenario Analysis & Strategy Comparison
              </h1>
              <EvidenceBadge status="CALCULATED" />
            </div>
            <p className="text-xs text-subink mt-1">
              Compare Conservative, Aggressive, Multi-City, and Custom rollout strategies under live stress-test shocks.
            </p>
          </div>
        </div>

        <div className="bg-canvas border border-line rounded-lg p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-navy">
            Interactive Sensitivity & Stress-Test Shocks
          </div>
          <div className="flex flex-wrap gap-2">
            {shockControls.map((sc) => {
              const active = shocks[sc.key];
              return (
                <button
                  key={sc.key}
                  type="button"
                  onClick={() => toggleShock(sc.key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition ${
                    active
                      ? "bg-warn text-white border-warn"
                      : "bg-white text-ink border-line hover:bg-slate-50"
                  }`}
                >
                  {active ? "Active: " : "+ "}
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {strategies.map((st) => (
            <div
              key={st.id}
              className="border border-line rounded-lg p-4 flex flex-col justify-between space-y-4 bg-white"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-navy">{st.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-ice text-navy font-semibold">
                    {st.citiesCount} {st.citiesCount === 1 ? "City" : "Cities"} · {st.stores} Stores
                  </span>
                  <span className="px-2 py-0.5 rounded bg-canvas border border-line text-subink">
                    Risk: {st.riskLevel}
                  </span>
                </div>

                <div className="pt-2 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-subink">12m Capital Required:</span>
                    <span className="font-bold text-navy">
                      ₹{st.total12mCapitalCr} Cr
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-subink">Effective Budget:</span>
                    <span className="font-semibold text-ink">
                      ₹{st.effectiveBudgetCr} Cr
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-subink">Expected M12 Rev:</span>
                    <span className="font-semibold text-brand">
                      ₹{st.expectedM12RevLakh} L/mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-subink">Contribution Margin:</span>
                    <span className="font-semibold text-ink">
                      {st.contributionMarginPct}% (₹{st.contributionPerOrder}/ord)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-subink">Break-Even Volume:</span>
                    <span className="font-semibold text-ink">
                      {st.breakEvenOrders !== null
                        ? `${st.breakEvenOrders.toLocaleString("en-IN")} ord/mo`
                        : "Not Viable"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-subink">Steady Operating Profit:</span>
                    <span
                      className={`font-bold ${
                        st.monthlyOperatingProfitLakh >= 0
                          ? "text-navy"
                          : "text-warn"
                      }`}
                    >
                      ₹{st.monthlyOperatingProfitLakh} L/mo
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-line text-[11px]">
                <div className="text-ink">
                  <strong>Advantage:</strong> {st.advantages}
                </div>
                <div className="text-subink">
                  <strong>Uncertainty:</strong> {st.uncertainties}
                </div>
                <div
                  className={`flex items-center gap-1.5 font-semibold pt-1 ${
                    st.withinBudget && st.isViable ? "text-brand" : "text-warn"
                  }`}
                >
                  {st.withinBudget && st.isViable ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Feasible within capital envelope
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {!st.withinBudget
                        ? "Exceeds available capital"
                        : "Unit contribution non-viable"}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-canvas border border-line rounded-lg p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-navy">
            Configure Custom Strategy (Strategy D)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <label className="block text-subink mb-1">Cities Count</label>
              <input
                type="number"
                min={1}
                max={7}
                value={activeCase.customStrategy.citiesCount}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      citiesCount: Math.max(1, Number(e.target.value) || 1)
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block text-subink mb-1">Stores / City</label>
              <input
                type="number"
                min={1}
                max={25}
                value={activeCase.customStrategy.storesPerCity}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      storesPerCity: Math.max(1, Number(e.target.value) || 1)
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block text-subink mb-1">Capex / Store (₹ L)</label>
              <input
                type="number"
                min={10}
                value={activeCase.customStrategy.capexPerStoreLakh}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      capexPerStoreLakh: Math.max(10, Number(e.target.value) || 50)
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block text-subink mb-1">Fixed Opex / Store (₹ L)</label>
              <input
                type="number"
                min={2}
                value={activeCase.customStrategy.monthlyFixedPerStoreLakh}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      monthlyFixedPerStoreLakh: Math.max(
                        2,
                        Number(e.target.value) || 10
                      )
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block text-subink mb-1">Customers / Store</label>
              <input
                type="number"
                min={200}
                step={100}
                value={activeCase.customStrategy.targetCustomersPerStore}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      targetCustomersPerStore: Math.max(
                        200,
                        Number(e.target.value) || 1000
                      )
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block text-subink mb-1">CAC Multiplier</label>
              <input
                type="number"
                min={0.5}
                max={3}
                step={0.05}
                value={activeCase.customStrategy.cacMultiplier}
                onChange={(e) =>
                  onUpdateCase({
                    ...activeCase,
                    customStrategy: {
                      ...activeCase.customStrategy,
                      cacMultiplier: Math.max(0.5, Number(e.target.value) || 1)
                    }
                  })
                }
                className="w-full bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}