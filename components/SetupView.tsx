"use client";

import { useState } from "react";
import { BusinessCase, NavModuleId } from "@/lib/types";
import { INDIA_CITIES, INDUSTRIES } from "@/lib/data";
import { EvidenceBadge } from "./Badges";
import { Check, Copy, Save, Trash2 } from "lucide-react";

interface SetupViewProps {
  activeCase: BusinessCase;
  totalCases: number;
  onSaveCase: (updated: BusinessCase) => void;
  onDuplicateCase: () => void;
  onDeleteCase: () => void;
  onNavigate: (id: NavModuleId) => void;
}

export default function SetupView({
  activeCase,
  totalCases,
  onSaveCase,
  onDuplicateCase,
  onDeleteCase,
  onNavigate
}: SetupViewProps) {
  const [form, setForm] = useState<BusinessCase>(activeCase);
  const [savedBanner, setSavedBanner] = useState(false);

  const selectedIndustryMeta = INDUSTRIES.find(
    (ind) => ind.id === form.industry
  );

  const toggleCity = (cityId: string) => {
    const exists = form.selectedCityIds.includes(cityId);
    if (exists && form.selectedCityIds.length <= 1) return;
    const next = exists
      ? form.selectedCityIds.filter((id) => id !== cityId)
      : [...form.selectedCityIds, cityId];
    setForm({ ...form, selectedCityIds: next });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCase({
      ...form,
      updatedAt: new Date().toISOString()
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy">
                Opportunity Setup
              </h1>
              <EvidenceBadge status="USER INPUT" />
            </div>
            <p className="text-xs text-subink mt-1">
              Define business scope, capital constraints, and candidate Indian cities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDuplicateCase}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-canvas border border-line text-ink text-xs font-semibold px-3 py-2 rounded-md"
            >
              <Copy className="w-3.5 h-3.5 text-brand" />
              Save as Copy
            </button>
            {totalCases > 1 && (
              <button
                type="button"
                onClick={onDeleteCase}
                className="inline-flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-line text-rose-700 text-xs font-semibold px-3 py-2 rounded-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Case
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-4 py-2 rounded-md"
            >
              <Save className="w-3.5 h-3.5" />
              Save Case
            </button>
          </div>
        </div>

        {savedBanner && (
          <div className="bg-ice border border-brand/30 text-navy text-xs font-medium px-4 py-2.5 rounded-md">
            Business case saved and synced across all analysis modules.
          </div>
        )}

        {selectedIndustryMeta && !selectedIndustryMeta.fullSupport && (
          <div className="bg-amber-50 border border-warn/50 text-amber-950 text-xs px-4 py-3 rounded-md">
            <strong>Configurable Framework Notice:</strong> Quick Commerce includes pre-loaded competitor and micro-fulfillment benchmarks. For <strong>{form.industry}</strong>, configure your own sizing, city weights, and unit economics inputs below.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Company Name
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">Industry</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.id} {ind.fullSupport ? "(Full Benchmark Dataset)" : "(Configurable Criteria)"}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Business Description
            </label>
            <textarea
              rows={2}
              value={form.businessDescription}
              onChange={(e) =>
                setForm({ ...form, businessDescription: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Product or Service
            </label>
            <input
              type="text"
              value={form.productOrService}
              onChange={(e) =>
                setForm({ ...form, productOrService: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Target Customer Segment
            </label>
            <input
              type="text"
              value={form.targetSegment}
              onChange={(e) =>
                setForm({ ...form, targetSegment: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Target Geography
            </label>
            <input
              type="text"
              value={form.targetGeography}
              onChange={(e) =>
                setForm({ ...form, targetGeography: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Business Model
            </label>
            <input
              type="text"
              value={form.businessModel}
              onChange={(e) =>
                setForm({ ...form, businessModel: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-navy">
                Investment (Cr)
              </label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={form.investmentBudgetCr}
                onChange={(e) =>
                  setForm({
                    ...form,
                    investmentBudgetCr: Math.max(0.5, Number(e.target.value) || 0)
                  })
                }
                className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-navy">Currency</label>
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currency: e.target.value as "INR" | "USD"
                  })
                }
                className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-navy">
                Horizon (Months)
              </label>
              <input
                type="number"
                min={3}
                max={60}
                value={form.planningHorizonMonths}
                onChange={(e) =>
                  setForm({
                    ...form,
                    planningHorizonMonths: Math.max(3, Number(e.target.value) || 12)
                  })
                }
                className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy">
              Launch Objective
            </label>
            <input
              type="text"
              value={form.launchObjective}
              onChange={(e) =>
                setForm({ ...form, launchObjective: e.target.value })
              }
              className="w-full bg-canvas border border-line rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-line">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-navy">
              Initial Candidate Cities
            </label>
            <span className="text-xs text-subink">
              {form.selectedCityIds.length} cities selected
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {INDIA_CITIES.map((city) => {
              const selected = form.selectedCityIds.includes(city.id);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => toggleCity(city.id)}
                  className={`p-3 rounded-md border text-left transition ${
                    selected
                      ? "bg-ice border-brand text-navy"
                      : "bg-canvas border-line text-subink hover:text-ink"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{city.name}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-brand" />}
                  </div>
                  <div className="text-[11px] mt-1">
                    {city.metroPopMillion}M pop
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => {
              onSaveCase({ ...form, updatedAt: new Date().toISOString() });
              onNavigate("sizing");
            }}
            className="bg-navy hover:bg-brand text-white text-xs font-semibold px-4 py-2 rounded-md transition"
          >
            Save & Continue to Market Sizing →
          </button>
        </div>
      </div>
    </form>
  );
}