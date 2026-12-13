"use client";

import { useState } from "react";
import { BusinessCase, CityDimensionKey } from "@/lib/types";
import { CITY_DIMENSIONS } from "@/lib/data";
import { evaluateActiveScenario, round } from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Legend
} from "recharts";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface CityIntelligenceViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function CityIntelligenceView({
  activeCase,
  onUpdateCase
}: CityIntelligenceViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const evaluation = bundle.rankings;
  const [selectedCityId, setSelectedCityId] = useState<string>(
    evaluation.ranked[0]?.city.id || "bengaluru"
  );

  const inspected =
    evaluation.ranked.find((r) => r.city.id === selectedCityId) ||
    evaluation.ranked[0];

  const handleWeightChange = (key: CityDimensionKey, val: number) => {
    onUpdateCase({
      ...bundle.caseData,
      cityWeights: {
        ...bundle.caseData.cityWeights,
        [key]: val
      }
    });
  };

  const normalizeTo100 = () => {
    if (evaluation.totalWeight <= 0) return;
    const keys = Object.keys(bundle.caseData.cityWeights) as CityDimensionKey[];
    const next = { ...bundle.caseData.cityWeights };
    let running = 0;
    keys.forEach((k, idx) => {
      if (idx === keys.length - 1) {
        next[k] = Math.max(0, 100 - running);
      } else {
        const scaled = Math.round(
          (bundle.caseData.cityWeights[k] / evaluation.totalWeight) * 100
        );
        next[k] = scaled;
        running += scaled;
      }
    });
    onUpdateCase({ ...bundle.caseData, cityWeights: next });
  };

  const radarData = CITY_DIMENSIONS.map((d) => ({
    dimension: d.shortLabel,
    TopRanked: evaluation.ranked[0]?.city.scores[d.key] ?? 0,
    Inspected: inspected?.city.scores[d.key] ?? 0
  }));

  const heatCellClass = (score: number) => {
    if (score >= 85) return "bg-brand text-white font-semibold";
    if (score >= 75) return "bg-ice text-navy font-medium";
    if (score >= 65) return "bg-slate-100 text-ink";
    return "bg-amber-50 text-amber-900 font-medium";
  };

  const topEntry = evaluation.ranked[0];
  const secondEntry = evaluation.ranked[1];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">
                City Intelligence Engine
              </h1>
              <EvidenceBadge status="ASSUMPTION" />
            </div>
            <p className="text-xs text-subink mt-1">
              8-dimension weighted scoring across candidate Indian metros. Every score shows raw score, weight, weighted contribution, provenance label, and confidence level.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                evaluation.isValid
                  ? "bg-ice text-navy border-brand/30"
                  : "bg-amber-50 text-amber-900 border-warn"
              }`}
            >
              Total Weight: {evaluation.totalWeight}%
            </span>
            {!evaluation.isValid && (
              <button
                type="button"
                onClick={normalizeTo100}
                className="inline-flex items-center gap-1 bg-warn text-white text-xs font-semibold px-3 py-1 rounded hover:opacity-90"
              >
                <RotateCcw className="w-3 h-3" />
                Normalize to 100%
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-canvas border border-line rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy">
                Geographic Distribution
              </span>
              <span className="text-[11px] text-subink">
                Click marker to inspect
              </span>
            </div>

            <svg viewBox="0 0 280 315" className="w-full h-64 select-none">
              <polygon
                points="115,18 148,36 142,66 168,88 214,122 252,116 260,142 224,166 202,196 154,244 134,296 112,298 94,250 74,196 52,164 74,138 66,112 94,82 102,48"
                fill="#E5F1FF"
                stroke="#7796BA"
                strokeWidth="1.2"
              />
              {evaluation.ranked.map((entry, idx) => {
                const isSelected = entry.city.id === inspected?.city.id;
                return (
                  <g
                    key={entry.city.id}
                    onClick={() => setSelectedCityId(entry.city.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={entry.city.mapX}
                      cy={entry.city.mapY}
                      r={isSelected ? 9 : 6.5}
                      fill={idx === 0 ? "#18345B" : isSelected ? "#E99A43" : "#2878D0"}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={entry.city.mapX + 11}
                      y={entry.city.mapY + 3}
                      fontSize="9.5"
                      fontWeight={isSelected ? "700" : "600"}
                      fill="#243247"
                    >
                      #{idx + 1} {entry.city.name} ({entry.score})
                    </text>
                  </g>
                );
              })}
            </svg>

            {inspected && (
              <div className="bg-white border border-line rounded-md p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy text-sm">
                    {inspected.city.name}, {inspected.city.state}
                  </span>
                  <span className="font-semibold text-brand">
                    {inspected.score} / 100
                  </span>
                </div>
                <p className="text-ink leading-relaxed">
                  {inspected.city.rankingExplanation}
                </p>
                <div className="text-[11px] text-subink">
                  Metro Pop: {inspected.city.metroPopMillion}M · Dark-store lease: ₹{inspected.city.darkStoreLeasePerSqFt}/sq.ft
                </div>
              </div>
            )}
          </div>

          <div className="xl:col-span-7 space-y-4">
            <div className="space-y-2.5">
              {evaluation.ranked.map((entry, idx) => {
                const active = entry.city.id === inspected?.city.id;
                return (
                  <div
                    key={entry.city.id}
                    onClick={() => setSelectedCityId(entry.city.id)}
                    className={`p-3.5 rounded-lg border cursor-pointer transition ${
                      active
                        ? "bg-ice/50 border-brand"
                        : "bg-white border-line hover:bg-canvas"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="inline-block w-6 text-xs font-bold text-brand">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-bold text-navy">
                          {entry.city.name}
                        </span>
                        <span className="text-xs text-subink ml-2">
                          {entry.city.region}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-navy">
                        {entry.score} / 100
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full bg-canvas rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? "bg-navy" : "bg-brand"
                        }`}
                        style={{ width: `${entry.score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-canvas border border-line rounded-md p-3 flex items-start gap-2 text-xs text-ink">
              <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" />
              <span>{evaluation.sensitivitySummary}</span>
            </div>

            {topEntry && secondEntry && (
              <div className="bg-canvas border border-line rounded-md p-3.5 space-y-1.5 text-xs">
                <div className="font-bold text-navy">
                  Head-to-Head Decomposition: {topEntry.city.name} ({topEntry.score}) vs. {secondEntry.city.name} ({secondEntry.score})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {CITY_DIMENSIONS.map((dim) => {
                    const diff = round(
                      topEntry.breakdown[dim.key] - secondEntry.breakdown[dim.key],
                      2
                    );
                    return (
                      <div
                        key={dim.key}
                        className="bg-white border border-line rounded px-2.5 py-1.5"
                      >
                        <div className="text-[10px] text-subink truncate">
                          {dim.shortLabel} ({bundle.caseData.cityWeights[dim.key]}%)
                        </div>
                        <div
                          className={`font-semibold text-xs ${
                            diff > 0
                              ? "text-brand"
                              : diff < 0
                              ? "text-warn"
                              : "text-subink"
                          }`}
                        >
                          {diff > 0 ? `+${diff}` : diff} pts
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-4 border-t border-line">
          <div className="xl:col-span-7 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
              Criterion Weights (8 Dimensions — Must Total 100%)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CITY_DIMENSIONS.map((dim) => (
                <div
                  key={dim.key}
                  className="bg-canvas border border-line rounded-md p-3"
                >
                  <div className="flex justify-between text-xs font-semibold text-navy mb-1">
                    <span>{dim.label}</span>
                    <span className="text-brand">
                      {bundle.caseData.cityWeights[dim.key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={2}
                    value={bundle.caseData.cityWeights[dim.key]}
                    onChange={(e) =>
                      handleWeightChange(dim.key, Number(e.target.value))
                    }
                    className="w-full accent-[#2878D0]"
                  />
                  <p className="text-[11px] text-subink mt-1">
                    {dim.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
              Multi-Axis Profile & City Trade-Offs
            </h2>
            <div className="h-56 border border-line rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E1E8F0" />
                  <PolarAngleAxis dataKey="dimension" fontSize={10} />
                  <Radar
                    name={evaluation.ranked[0]?.city.name || "Top"}
                    dataKey="TopRanked"
                    stroke="#18345B"
                    fill="#18345B"
                    fillOpacity={0.2}
                  />
                  <Radar
                    name={inspected?.city.name || "Selected"}
                    dataKey="Inspected"
                    stroke="#2878D0"
                    fill="#2878D0"
                    fillOpacity={0.25}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {inspected && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-canvas border border-line rounded-md p-3 space-y-1">
                  <div className="font-bold text-navy">Strengths</div>
                  {inspected.city.strengths.map((s, i) => (
                    <div key={i} className="text-ink">
                      • {s}
                    </div>
                  ))}
                </div>
                <div className="bg-canvas border border-line rounded-md p-3 space-y-1">
                  <div className="font-bold text-warn">Weaknesses & Risks</div>
                  {inspected.city.weaknesses.map((w, i) => (
                    <div key={i} className="text-ink">
                      • {w}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-line">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-navy">
              8-Dimension Score, Weight, Contribution & Provenance Matrix
            </h2>
            <span className="text-[11px] text-subink">
              Cell format: Raw Score (Weighted Contribution Pts)
            </span>
          </div>
          <div className="overflow-x-auto border border-line rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-canvas border-b border-line text-navy">
                  <th className="py-2.5 px-3 font-semibold">Dimension</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Weight</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Basis</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Confidence</th>
                  {evaluation.ranked.map((r) => (
                    <th key={r.city.id} className="py-2.5 px-3 text-center font-semibold">
                      {r.city.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {CITY_DIMENSIONS.map((dim) => (
                  <tr key={dim.key}>
                    <td className="py-2 px-3 font-medium text-ink">
                      {dim.label}
                    </td>
                    <td className="py-2 px-3 text-center font-semibold text-brand">
                      {bundle.caseData.cityWeights[dim.key]}%
                    </td>
                    <td className="py-2 px-3 text-center">
                      <EvidenceBadge status={dim.sourceOrAssumption} />
                    </td>
                    <td className="py-2 px-3 text-center text-subink">
                      {dim.confidence}
                    </td>
                    {evaluation.ranked.map((r) => (
                      <td
                        key={r.city.id}
                        className={`py-2 px-3 text-center ${heatCellClass(
                          r.city.scores[dim.key]
                        )}`}
                      >
                        {r.city.scores[dim.key]}{" "}
                        <span className="opacity-85 text-[11px]">
                          ({r.breakdown[dim.key].toFixed(2)})
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-canvas font-bold text-navy">
                  <td className="py-2.5 px-3">Total Weighted Score</td>
                  <td className="py-2.5 px-3 text-center">{evaluation.totalWeight}%</td>
                  <td className="py-2.5 px-3 text-center">
                    <EvidenceBadge status="CALCULATED" />
                  </td>
                  <td className="py-2.5 px-3 text-center">—</td>
                  {evaluation.ranked.map((r) => (
                    <td key={r.city.id} className="py-2.5 px-3 text-center text-brand">
                      {r.score} / 100
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}