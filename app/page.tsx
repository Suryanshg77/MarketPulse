"use client";

import { useEffect, useState } from "react";
import { BusinessCase, NavModuleId, ScenarioKey } from "@/lib/types";
import { createDefaultCase } from "@/lib/data";
import { normalizeBusinessCase } from "@/lib/engine";
import { loadCasesFromStorage, saveCasesToStorage } from "@/lib/storage";
import Shell from "@/components/Shell";
import OverviewView from "@/components/OverviewView";
import SetupView from "@/components/SetupView";
import MarketSizingView from "@/components/MarketSizingView";
import CityIntelligenceView from "@/components/CityIntelligenceView";
import CompetitorView from "@/components/CompetitorView";
import FinancialView from "@/components/FinancialView";
import ScenarioView from "@/components/ScenarioView";
import RecommendationView from "@/components/RecommendationView";
import ReportsView from "@/components/ReportsView";
import DataSourcesView from "@/components/DataSourcesView";
import SettingsView from "@/components/SettingsView";

export default function MarketPulseApp() {
  const [activeNav, setActiveNav] = useState<NavModuleId>("overview");
  const [cases, setCases] = useState<BusinessCase[]>([createDefaultCase()]);
  const [activeCaseId, setActiveCaseId] = useState<string>("case-freshcart-001");
  const [hydrated, setHydrated] = useState(false);
  const [runtimeNotice, setRuntimeNotice] = useState<string | null>(null);

  useEffect(() => {
    const { cases: loaded, migrationNotice } = loadCasesFromStorage();
    setCases(loaded);
    setActiveCaseId(loaded[0].id);
    if (migrationNotice) setRuntimeNotice(migrationNotice);
    setHydrated(true);
  }, []);

  const persist = (nextCases: BusinessCase[]) => {
    setCases(nextCases);
    saveCasesToStorage(nextCases);
  };

  const rawActiveCase =
    cases.find((c) => c.id === activeCaseId) || cases[0] || createDefaultCase();
  const { normalized: activeCase } = normalizeBusinessCase(rawActiveCase);

  const updateActiveCase = (updated: BusinessCase) => {
    const { normalized, warning } = normalizeBusinessCase(updated);
    if (warning) setRuntimeNotice(warning);
    const next = cases.map((c) => (c.id === normalized.id ? normalized : c));
    persist(next);
  };

  const handleSelectScenario = (scenario: ScenarioKey) => {
    if (!["conservative", "base", "optimistic"].includes(scenario)) {
      setRuntimeNotice(`Invalid scenario "${scenario}" requested.`);
      return;
    }
    setRuntimeNotice(null);
    updateActiveCase({
      ...activeCase,
      activeScenario: scenario,
      updatedAt: new Date().toISOString()
    });
  };

  const createNewCase = () => {
    const base = createDefaultCase();
    const fresh: BusinessCase = {
      ...base,
      id: `case-${Date.now()}`,
      companyName: `Expansion Case #${cases.length + 1}`,
      updatedAt: new Date().toISOString()
    };
    const next = [fresh, ...cases];
    persist(next);
    setActiveCaseId(fresh.id);
    setActiveNav("setup");
  };

  const duplicateCase = () => {
    const copy: BusinessCase = {
      ...activeCase,
      id: `case-${Date.now()}`,
      companyName: `${activeCase.companyName} (Copy)`,
      updatedAt: new Date().toISOString()
    };
    const next = [copy, ...cases];
    persist(next);
    setActiveCaseId(copy.id);
  };

  const deleteActiveCase = () => {
    if (cases.length <= 1) return;
    const filtered = cases.filter((c) => c.id !== activeCase.id);
    persist(filtered);
    setActiveCaseId(filtered[0].id);
    setActiveNav("overview");
  };

  const resetWorkspace = () => {
    const def = [createDefaultCase()];
    persist(def);
    setActiveCaseId(def[0].id);
    setRuntimeNotice(null);
    setActiveNav("overview");
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-xs text-subink">
        Loading MARKETPULSE workspace...
      </div>
    );
  }

  return (
    <Shell
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      cases={cases}
      activeCase={activeCase}
      onSwitchCase={(id) => setActiveCaseId(id)}
      onCreateNewCase={createNewCase}
    >
      {runtimeNotice && (
        <div className="mb-4 bg-amber-50 border border-warn text-amber-950 text-xs px-4 py-2.5 rounded-md flex items-center justify-between gap-2">
          <span>{runtimeNotice}</span>
          <button
            type="button"
            onClick={() => setRuntimeNotice(null)}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeNav === "overview" && (
        <OverviewView
          activeCase={activeCase}
          onSelectScenario={handleSelectScenario}
          onNavigate={setActiveNav}
          onCreateNew={createNewCase}
        />
      )}

      {activeNav === "setup" && (
        <SetupView
          key={activeCase.id}
          activeCase={activeCase}
          totalCases={cases.length}
          onSaveCase={updateActiveCase}
          onDuplicateCase={duplicateCase}
          onDeleteCase={deleteActiveCase}
          onNavigate={setActiveNav}
        />
      )}

      {activeNav === "sizing" && (
        <MarketSizingView
          activeCase={activeCase}
          onSelectScenario={handleSelectScenario}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "cities" && (
        <CityIntelligenceView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "competitors" && (
        <CompetitorView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "financial" && (
        <FinancialView
          activeCase={activeCase}
          onSelectScenario={handleSelectScenario}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "scenarios" && (
        <ScenarioView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "recommendation" && (
        <RecommendationView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
          onNavigate={setActiveNav}
        />
      )}

      {activeNav === "reports" && (
        <ReportsView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "sources" && (
        <DataSourcesView
          activeCase={activeCase}
          onUpdateCase={updateActiveCase}
        />
      )}

      {activeNav === "settings" && (
        <SettingsView cases={cases} onResetWorkspace={resetWorkspace} />
      )}
    </Shell>
  );
}