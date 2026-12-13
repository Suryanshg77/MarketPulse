import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultCase, INDIA_CITIES } from "../lib/data";
import {
  buildReportFromCase,
  calculateCityRankings,
  calculateFinancialFeasibility,
  calculateMarketSizing,
  enforceCoverageStatus,
  enforceEvidenceLabel,
  evaluateActiveScenario,
  evaluateStrategies,
  normalizeBusinessCase
} from "../lib/engine";
import { BusinessCase } from "../lib/types";

test("scenario selector regression: Conservative -> Base -> Optimistic -> Conservative preserves independent values", () => {
  let state: BusinessCase = createDefaultCase();

  // 1. Select Conservative and verify its metrics
  state = { ...state, activeScenario: "conservative" };
  const cons = evaluateActiveScenario(state);
  assert.equal(cons.scenarioKey, "conservative");
  assert.equal(cons.sizing.somCr, 55.1);
  assert.equal(cons.fin.contributionPerOrder, 53.8);
  assert.equal(cons.fin.monthlyFixedCostsInr, 1500000);
  assert.equal(cons.fin.breakEvenOrders, 27882);

  // 2. Select Base and verify its metrics change
  state = { ...state, activeScenario: "base" };
  const base = evaluateActiveScenario(state);
  assert.equal(base.scenarioKey, "base");
  assert.equal(base.sizing.somCr, 120);
  assert.equal(base.fin.contributionPerOrder, 81.2);
  assert.equal(base.fin.breakEvenOrders, 17242);

  // Edit Base AOV and verify Conservative is untouched
  state = {
    ...state,
    scenarios: {
      ...state.scenarios,
      base: {
        ...state.scenarios.base,
        unitEconomics: { ...state.scenarios.base.unitEconomics, aov: 540 }
      }
    }
  };

  // 3. Select Optimistic and verify its metrics change
  state = { ...state, activeScenario: "optimistic" };
  const opt = evaluateActiveScenario(state);
  assert.equal(opt.scenarioKey, "optimistic");
  assert.equal(opt.sizing.somCr, 228.7);
  assert.equal(opt.fin.contributionPerOrder, 118.2);
  assert.equal(opt.fin.breakEvenOrders, 11422);

  // 4. Return to Conservative and verify original metrics are intact
  state = { ...state, activeScenario: "conservative" };
  const restoredCons = evaluateActiveScenario(state);
  assert.equal(restoredCons.sizing.somCr, 55.1);
  assert.equal(restoredCons.fin.contributionPerOrder, 53.8);
  assert.equal(restoredCons.fin.breakEvenOrders, 27882);
});

test("scenario persistence across serialization round-trip and reproducible scenario reports", () => {
  const initial = createDefaultCase();
  const baseState: BusinessCase = { ...initial, activeScenario: "base" };
  const baseReport = buildReportFromCase(baseState);
  assert.equal(baseReport.scenarioId, "base");
  assert.equal(baseReport.somCr, 120);
  assert.equal(baseReport.contributionPerOrder, 81.2);

  const optState: BusinessCase = {
    ...baseState,
    activeScenario: "optimistic",
    reports: [baseReport, ...baseState.reports]
  };
  const optReport = buildReportFromCase(optState);
  assert.equal(optReport.scenarioId, "optimistic");
  assert.equal(optReport.somCr, 228.7);

  // Simulate localStorage JSON serialization + page reload hydration
  const serialized = JSON.stringify({
    ...optState,
    reports: [optReport, ...optState.reports]
  });
  const { normalized } = normalizeBusinessCase(JSON.parse(serialized));
  assert.equal(normalized.activeScenario, "optimistic");
  assert.equal(normalized.reports.length, 3);
  assert.equal(normalized.reports[0].assumptionSnapshot.scenario.id, "optimistic");
});

test("missing or corrupted scenario data is handled gracefully without throwing", () => {
  const broken = {
    id: "case-broken",
    companyName: "BrokenCase",
    activeScenario: "optimistic",
    scenarios: {
      conservative: undefined
    }
  } as unknown as Partial<BusinessCase>;

  const { normalized, warning } = normalizeBusinessCase(broken);
  assert.ok(warning !== null);
  const evalResult = evaluateActiveScenario(normalized);
  assert.equal(evalResult.scenarioKey, "optimistic");
  assert.equal(evalResult.sizing.somCr, 228.7);
});

test("evidence and competitor geographic coverage enforce strict source URL verification", () => {
  assert.equal(
    enforceEvidenceLabel("VERIFIED FILING", "", "2025-07-24", "Some claim"),
    "UNVERIFIED HYPOTHESIS"
  );
  assert.equal(
    enforceEvidenceLabel(
      "VERIFIED FILING",
      "https://example.com/filing.pdf",
      "2025-07-24",
      "Verified metric"
    ),
    "VERIFIED FILING"
  );

  const unbackedCov = enforceCoverageStatus({
    status: "Verified active",
    evidence: "Unverified claim",
    sourceUrl: "",
    verifiedDate: "2026-12-13"
  });
  assert.equal(unbackedCov.status, "Not confirmed");
});

test("city scoring validates 100% weight sum and ranks Bengaluru #1 (85.0) over Hyderabad (83.2)", () => {
  const c = createDefaultCase();
  const cities = INDIA_CITIES.filter((x) => c.selectedCityIds.includes(x.id));
  const res = calculateCityRankings(cities, c.cityWeights);
  assert.equal(res.totalWeight, 100);
  assert.equal(res.isValid, true);
  assert.equal(res.ranked[0].city.name, "Bengaluru");
  assert.equal(res.ranked[0].score, 85);
  assert.equal(res.ranked[1].city.name, "Hyderabad");
  assert.equal(res.ranked[1].score, 83.2);
});

test("financial engine handles zero/negative contribution and strategy shocks", () => {
  const c = createDefaultCase();
  const neg = calculateFinancialFeasibility(
    {
      ...c.scenarios.conservative.unitEconomics,
      aov: 200,
      grossMarginPct: 10
    },
    12
  );
  assert.equal(neg.isViable, false);
  assert.equal(neg.breakEvenOrders, null);

  const stressed = evaluateStrategies(c, {
    opexPlus15: true,
    adoptionMinus20: true,
    competitorPriceCut: false,
    aovPlus12: false,
    budgetMinus25: true
  });
  assert.equal(stressed[0].effectiveBudgetCr, 18.75);
});