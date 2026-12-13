"use client";

import { BusinessCase, MarketSizingInputs, ScenarioKey } from "@/lib/types";
import {
  calculateMarketSizing,
  evaluateActiveScenario,
  round
} from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";

interface MarketSizingViewProps {
  activeCase: BusinessCase;
  onSelectScenario: (scenario: ScenarioKey) => void;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function MarketSizingView({
  activeCase,
  onSelectScenario,
  onUpdateCase
}: MarketSizingViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const scenarioKey = bundle.scenarioKey;
  const inputs = bundle.scenario.marketAssumptions;
  const current = bundle.sizing;

  const updateInputs = (patch: Partial<MarketSizingInputs>) => {
    const target = bundle.caseData.scenarios[scenarioKey];
    onUpdateCase({
      ...bundle.caseData,
      scenarios: {
        ...bundle.caseData.scenarios,
        [scenarioKey]: {
          ...target,
          marketAssumptions: {
            ...target.marketAssumptions,
            ...patch
          }
        }
      }
    });
  };

  const scenarioRows = (["conservative", "base", "optimistic"] as ScenarioKey[]).map(
    (s) => {
      const res = calculateMarketSizing(
        bundle.caseData.scenarios[s].marketAssumptions
      );
      return {
        scenario: s[0].toUpperCase() + s.slice(1),
        TAM: res.tamCr,
        SAM: res.samCr,
        SOM: res.somCr
      };
    }
  );

  const sensitivityRows = [5, 8, 10, 12, 15, 18].map((share) => {
    const sim = calculateMarketSizing({
      ...inputs,
      achievableSharePct: share
    });
    return {
      share: `${share}%`,
      somCr: sim.somCr,
      m12RunRateCr: round(sim.somCr * (inputs.month12AdoptionPct / 100), 1)
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-navy">
              Market Sizing Engine (TAM / SAM / SOM)
            </h1>
            <p className="text-xs text-subink mt-1">
              Every output is deterministically derived from scenario-specific customer and spend assumptions.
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-line rounded-lg p-4 bg-canvas/60">
            <div className="flex items-center justify-between text-xs text-subink">
              <span>TAM — Total Addressable Market</span>
              <EvidenceBadge status="CALCULATED" />
            </div>
            <div className="text-2xl font-bold text-navy mt-1.5">
              ₹{current.tamCr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[11px] text-subink mt-1">
              {current.formulas.tam}
            </div>
          </div>

          <div className="border-2 border-brand rounded-lg p-4 bg-ice/40">
            <div className="flex items-center justify-between text-xs text-navy font-medium">
              <span>SAM — Serviceable Available Market</span>
              <EvidenceBadge status="CALCULATED" />
            </div>
            <div className="text-2xl font-bold text-brand mt-1.5">
              ₹{current.samCr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[11px] text-subink mt-1">
              {current.formulas.sam}
            </div>
          </div>

          <div className="border border-line rounded-lg p-4 bg-canvas/60">
            <div className="flex items-center justify-between text-xs text-subink">
              <span>SOM — Serviceable Obtainable Market</span>
              <EvidenceBadge status="MODELLED" />
            </div>
            <div className="text-2xl font-bold text-navy mt-1.5">
              ₹{current.somCr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[11px] text-subink mt-1">
              {current.formulas.som}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-canvas border border-line rounded-lg p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
                Editable Sizing Assumptions ({bundle.scenario.name})
              </h2>
              <EvidenceBadge status="ASSUMPTION" />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Relevant Urban Households</span>
                  <span className="font-semibold text-navy">
                    {inputs.relevantPopulation.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="number"
                  min={10000}
                  step={50000}
                  value={inputs.relevantPopulation}
                  onChange={(e) =>
                    updateInputs({
                      relevantPopulation: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Target Customer Percentage (%)</span>
                  <span className="font-semibold text-brand">
                    {inputs.targetCustomerPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={1}
                  value={inputs.targetCustomerPct}
                  onChange={(e) =>
                    updateInputs({ targetCustomerPct: Number(e.target.value) })
                  }
                  className="w-full accent-[#2878D0]"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Annual Customer Spending (₹)</span>
                  <span className="font-semibold text-navy">
                    ₹{inputs.annualSpending.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={inputs.annualSpending}
                  onChange={(e) =>
                    updateInputs({
                      annualSpending: Math.max(0, Number(e.target.value) || 0)
                    })
                  }
                  className="w-full bg-white border border-line rounded px-2.5 py-1.5 text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Serviceable Geographic Percentage (%)</span>
                  <span className="font-semibold text-brand">
                    {inputs.serviceableGeoPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={1}
                  value={inputs.serviceableGeoPct}
                  onChange={(e) =>
                    updateInputs({ serviceableGeoPct: Number(e.target.value) })
                  }
                  className="w-full accent-[#2878D0]"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Expected Achievable Market Share (%)</span>
                  <span className="font-semibold text-brand">
                    {inputs.achievableSharePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={40}
                  step={0.5}
                  value={inputs.achievableSharePct}
                  onChange={(e) =>
                    updateInputs({ achievableSharePct: Number(e.target.value) })
                  }
                  className="w-full accent-[#2878D0]"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span>Month-12 Adoption Ramp (%)</span>
                  <span className="font-semibold text-navy">
                    {inputs.month12AdoptionPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={inputs.month12AdoptionPct}
                  onChange={(e) =>
                    updateInputs({ month12AdoptionPct: Number(e.target.value) })
                  }
                  className="w-full accent-[#2878D0]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-line rounded-lg p-3.5">
                <div className="text-xs font-bold text-navy mb-2">
                  Scenario Comparison — SAM & SOM (₹ Cr)
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scenarioRows}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E1E8F0" />
                      <XAxis dataKey="scenario" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip
                        formatter={(v: number) => `₹${v.toLocaleString("en-IN")} Cr`}
                      />
                      <Bar dataKey="SAM" fill="#7796BA" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="SOM" fill="#2878D0" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="border border-line rounded-lg p-3.5">
                <div className="text-xs font-bold text-navy mb-2">
                  SOM Sensitivity to Market Share (₹ Cr)
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sensitivityRows}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E1E8F0" />
                      <XAxis dataKey="share" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip
                        formatter={(v: number) => `₹${v.toLocaleString("en-IN")} Cr`}
                      />
                      <Line
                        type="monotone"
                        dataKey="somCr"
                        name="Annual SOM (₹ Cr)"
                        stroke="#2878D0"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="m12RunRateCr"
                        name="Adopted Run-Rate (₹ Cr)"
                        stroke="#E99A43"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-canvas border border-line rounded-lg p-4 space-y-2 text-xs">
              <div className="font-bold text-navy">
                Calculation Methodology & Traceability
              </div>
              <div className="space-y-1 text-ink">
                <div>1. Eligible Customers = {current.formulas.eligible}</div>
                <div>2. TAM = {current.formulas.tam}</div>
                <div>3. SAM = {current.formulas.sam}</div>
                <div>4. SOM = {current.formulas.som}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}