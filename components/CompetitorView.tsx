"use client";

import { useState } from "react";
import {
  BusinessCase,
  CityCoverageStatus,
  CompetitorCityCoverage,
  CompetitorProfile
} from "@/lib/types";
import { INDIA_CITIES } from "@/lib/data";
import {
  enforceCoverageStatus,
  enforceEvidenceLabel,
  evaluateActiveScenario
} from "@/lib/engine";
import { CoverageBadge, EvidenceBadge } from "./Badges";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  LabelList
} from "recharts";
import { ExternalLink, Plus, Trash2 } from "lucide-react";

interface CompetitorViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
}

const COVERAGE_OPTIONS: CityCoverageStatus[] = [
  "Verified active",
  "Announced",
  "Not confirmed",
  "Not active",
  "Unknown"
];

export default function CompetitorView({
  activeCase,
  onUpdateCase
}: CompetitorViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const [name, setName] = useState("");
  const [companyProfile, setCompanyProfile] = useState("");
  const [businessModel, setBusinessModel] = useState("");
  const [targetCustomer, setTargetCustomer] = useState("");
  const [pricingPosition, setPricingPosition] = useState(65);
  const [serviceDifferentiation, setServiceDifferentiation] = useState(70);
  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [supportingEvidence, setSupportingEvidence] = useState("");
  const [publicationDate, setPublicationDate] = useState("2026-12-13");
  const [sourceUrl, setSourceUrl] = useState("");
  const [newGap, setNewGap] = useState("");

  const activeCities = INDIA_CITIES.filter((c) =>
    bundle.caseData.selectedCityIds.includes(c.id)
  );

  const handleCoverageChange = (
    compId: string,
    cityId: string,
    nextStatus: CityCoverageStatus
  ) => {
    const nextComps = bundle.caseData.competitors.map((comp) => {
      if (comp.id !== compId) return comp;
      const existing = comp.cityCoverage[cityId] || {
        status: "Unknown",
        evidence: "",
        sourceUrl: comp.sourceUrl || "",
        verifiedDate: new Date().toISOString().slice(0, 10)
      };
      const candidate: CompetitorCityCoverage = {
        ...existing,
        status: nextStatus,
        sourceUrl: existing.sourceUrl || comp.sourceUrl || "",
        evidence:
          existing.evidence ||
          comp.supportingEvidence ||
          "Analyst status update",
        verifiedDate: new Date().toISOString().slice(0, 10)
      };
      return {
        ...comp,
        cityCoverage: {
          ...comp.cityCoverage,
          [cityId]: enforceCoverageStatus(candidate)
        }
      };
    });

    onUpdateCase({
      ...bundle.caseData,
      competitors: nextComps
    });
  };

  const handleAddCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanUrl = sourceUrl.trim();
    const cleanEvidence =
      supportingEvidence.trim() ||
      "Manual analyst entry without linked statutory filing.";
    const status = enforceEvidenceLabel(
      cleanUrl ? "USER INPUT" : "UNVERIFIED HYPOTHESIS",
      cleanUrl,
      publicationDate,
      cleanEvidence
    );

    const cityCoverage: Record<string, CompetitorCityCoverage> = {};
    INDIA_CITIES.forEach((c) => {
      cityCoverage[c.id] = {
        status: "Not confirmed",
        evidence: "Initial entry; per-city coverage awaiting verification.",
        sourceUrl: cleanUrl,
        verifiedDate: new Date().toISOString().slice(0, 10)
      };
    });

    const item: CompetitorProfile = {
      id: `comp-${Date.now()}`,
      name: name.trim(),
      companyProfile: companyProfile.trim() || "Regional or emerging market operator",
      businessModel: businessModel.trim() || "Scheduled / express delivery",
      productCategories: ["Groceries", "Fresh essentials"],
      cityCoverage,
      targetCustomer: targetCustomer.trim() || "Urban households",
      pricingPosition,
      serviceDifferentiation,
      strengths: strengths.trim() || "User-entered strength observation",
      weaknesses: weaknesses.trim() || "Limited geographic footprint",
      publicExpansionInfo: "User-logged market entry note",
      supportingEvidence: cleanEvidence,
      sourceUrl: cleanUrl,
      publicationDate: publicationDate || new Date().toISOString().slice(0, 10),
      lastVerifiedDate: new Date().toISOString().slice(0, 10),
      verificationStatus: status
    };

    onUpdateCase({
      ...bundle.caseData,
      competitors: [...bundle.caseData.competitors, item]
    });
    setName("");
    setCompanyProfile("");
    setBusinessModel("");
    setTargetCustomer("");
    setStrengths("");
    setWeaknesses("");
    setSupportingEvidence("");
    setSourceUrl("");
  };

  const removeCompetitor = (id: string) => {
    onUpdateCase({
      ...bundle.caseData,
      competitors: bundle.caseData.competitors.filter((c) => c.id !== id)
    });
  };

  const addGap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGap.trim()) return;
    onUpdateCase({
      ...bundle.caseData,
      marketGaps: [...bundle.caseData.marketGaps, newGap.trim()]
    });
    setNewGap("");
  };

  const scatterData = bundle.caseData.competitors.map((c) => {
    const verifiedCities = Object.values(c.cityCoverage).filter(
      (cov) => cov.status === "Verified active"
    ).length;
    return {
      name: c.name,
      price: c.pricingPosition,
      differentiation: c.serviceDifferentiation,
      reach: Math.max(1, verifiedCities) * 45
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-navy">
              Competitor Intelligence
            </h1>
            <p className="text-xs text-subink mt-1">
              City coverage is tracked individually per competitor and city. Verified active status requires an official filing URL and evidence.
            </p>
          </div>
          <span className="text-xs font-semibold text-navy bg-ice px-3 py-1 rounded">
            {bundle.verification.verifiedCompetitorsCount}/{bundle.verification.totalCompetitorsCount} Filing-Verified Competitors
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 border border-line rounded-lg p-4">
            <div className="text-xs font-bold text-navy mb-2">
              Positioning Matrix (Pricing Position vs. Service Differentiation)
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 18, right: 24, bottom: 18, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E1E8F0" />
                  <XAxis
                    type="number"
                    dataKey="price"
                    name="Pricing Position"
                    domain={[20, 100]}
                    fontSize={11}
                    label={{
                      value: "Pricing Position (Value → Premium)",
                      position: "insideBottom",
                      offset: -10,
                      fontSize: 11
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="differentiation"
                    name="Differentiation"
                    domain={[20, 100]}
                    fontSize={11}
                  />
                  <ZAxis type="number" dataKey="reach" range={[90, 260]} />
                  <Tooltip />
                  <Scatter data={scatterData} fill="#2878D0">
                    <LabelList dataKey="name" position="top" fontSize={11} fill="#18345B" />
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-6 space-y-4">
            <div className="border border-line rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy">
                  Per-City Geographic Coverage Matrix
                </span>
                <span className="text-[11px] text-subink">
                  Select cell to update status
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-canvas border-b border-line text-navy">
                      <th className="py-2 px-2.5">Player</th>
                      {activeCities.map((city) => (
                        <th key={city.id} className="py-2 px-2 text-center">
                          {city.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {bundle.caseData.competitors.map((comp) => (
                      <tr key={comp.id}>
                        <td className="py-2 px-2.5 font-semibold text-navy">
                          {comp.name}
                        </td>
                        {activeCities.map((city) => {
                          const cov = comp.cityCoverage[city.id] || {
                            status: "Unknown" as CityCoverageStatus,
                            evidence: "",
                            sourceUrl: "",
                            verifiedDate: ""
                          };
                          return (
                            <td key={city.id} className="py-2 px-1.5 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <CoverageBadge status={cov.status} />
                                <select
                                  aria-label={`${comp.name} coverage in ${city.name}`}
                                  value={cov.status}
                                  onChange={(e) =>
                                    handleCoverageChange(
                                      comp.id,
                                      city.id,
                                      e.target.value as CityCoverageStatus
                                    )
                                  }
                                  className="bg-canvas border border-line rounded px-1 py-0.5 text-[10px] text-ink"
                                >
                                  {COVERAGE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-canvas border border-line rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy">
                  Potential Market-Gap Hypotheses
                </span>
                <EvidenceBadge status="UNVERIFIED HYPOTHESIS" />
              </div>
              <ul className="space-y-1.5 text-xs text-ink">
                {bundle.caseData.marketGaps.map((gap, idx) => (
                  <li key={idx}>• {gap}</li>
                ))}
              </ul>
              <form onSubmit={addGap} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newGap}
                  onChange={(e) => setNewGap(e.target.value)}
                  placeholder="Add white-space hypothesis..."
                  className="flex-1 bg-white border border-line rounded px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="bg-navy text-white text-xs font-semibold px-3 py-1.5 rounded"
                >
                  Add
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas border-b border-line text-navy">
                <th className="py-2.5 px-3">Competitor & Profile</th>
                <th className="py-2.5 px-3">Business Model & Target</th>
                <th className="py-2.5 px-3">Strengths & Weaknesses</th>
                <th className="py-2.5 px-3">Supporting Evidence & Source</th>
                <th className="py-2.5 px-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bundle.caseData.competitors.map((comp) => (
                <tr key={comp.id} className="hover:bg-canvas/50 align-top">
                  <td className="py-3 px-3">
                    <div className="font-bold text-navy">{comp.name}</div>
                    <div className="text-subink mt-0.5">{comp.companyProfile}</div>
                    <div className="mt-1.5">
                      <EvidenceBadge status={comp.verificationStatus} />
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-ink">{comp.businessModel}</div>
                    <div className="text-subink mt-0.5">{comp.targetCustomer}</div>
                  </td>
                  <td className="py-3 px-3 space-y-1">
                    <div className="text-ink">
                      <strong>+</strong> {comp.strengths}
                    </div>
                    <div className="text-subink">
                      <strong>−</strong> {comp.weaknesses}
                    </div>
                  </td>
                  <td className="py-3 px-3 space-y-1 max-w-sm">
                    <div className="text-ink leading-relaxed">
                      {comp.supportingEvidence}
                    </div>
                    <div className="text-[11px] text-subink">
                      Published: {comp.publicationDate} · Checked: {comp.lastVerifiedDate}
                    </div>
                    {comp.sourceUrl ? (
                      <a
                        href={comp.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-brand hover:underline font-semibold"
                      >
                        View Official Source <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-warn font-medium block">
                        No public statutory filing URL
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeCompetitor(comp.id)}
                      className="text-subink hover:text-rose-600 p-1"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddCompetitor}
          className="bg-canvas border border-line rounded-lg p-4 space-y-3"
        >
          <div className="text-xs font-bold text-navy">
            Add Competitor Profile Manually
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Competitor name *"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={companyProfile}
              onChange={(e) => setCompanyProfile(e.target.value)}
              placeholder="Company profile / parent"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={businessModel}
              onChange={(e) => setBusinessModel(e.target.value)}
              placeholder="Business & delivery model"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
              placeholder="Target customer"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Key strengths"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={weaknesses}
              onChange={(e) => setWeaknesses(e.target.value)}
              placeholder="Key weaknesses"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="text"
              value={supportingEvidence}
              onChange={(e) => setSupportingEvidence(e.target.value)}
              placeholder="Supporting evidence quote / metric"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Source URL (https://...)"
              className="bg-white border border-line rounded px-3 py-2"
            />
            <input
              type="date"
              value={publicationDate}
              onChange={(e) => setPublicationDate(e.target.value)}
              className="bg-white border border-line rounded px-3 py-2"
            />
            <div className="flex items-center gap-2 bg-white border border-line rounded px-3 py-1.5">
              <span>Price:</span>
              <input
                type="number"
                min={10}
                max={100}
                value={pricingPosition}
                onChange={(e) => setPricingPosition(Number(e.target.value))}
                className="w-12 font-semibold"
              />
              <span>Diff:</span>
              <input
                type="number"
                min={10}
                max={100}
                value={serviceDifferentiation}
                onChange={(e) =>
                  setServiceDifferentiation(Number(e.target.value))
                }
                className="w-12 font-semibold"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-4 py-2 rounded-md transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Competitor
          </button>
        </form>
      </div>
    </div>
  );
}