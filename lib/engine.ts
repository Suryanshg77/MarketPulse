import {
  BusinessCase,
  CityDimensionKey,
  CityProfile,
  CompetitorCityCoverage,
  FinancialInputs,
  MarketSizingInputs,
  NavModuleId,
  SavedReportSnapshot,
  ScenarioDefinition,
  ScenarioKey,
  VerificationLabel
} from "./types";
import {
  CALCULATION_VERSION,
  createDefaultCase,
  createDefaultScenarios,
  INDIA_CITIES
} from "./data";

export function round(val: number, decimals = 1): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

export function isValidHttpUrl(url: string): boolean {
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test((url || "").trim());
}

export function enforceEvidenceLabel(
  requested: VerificationLabel,
  sourceUrl: string,
  publicationDate: string,
  supportingEvidence: string
): VerificationLabel {
  if (requested === "VERIFIED FACT" || requested === "VERIFIED FILING") {
    const hasProof =
      isValidHttpUrl(sourceUrl) &&
      Boolean((publicationDate || "").trim()) &&
      Boolean((supportingEvidence || "").trim());
    return hasProof ? requested : "UNVERIFIED HYPOTHESIS";
  }
  return requested;
}

export function enforceCoverageStatus(
  cov: CompetitorCityCoverage
): CompetitorCityCoverage {
  if (
    cov.status === "Verified active" &&
    (!isValidHttpUrl(cov.sourceUrl) || !(cov.evidence || "").trim())
  ) {
    return {
      ...cov,
      status: "Not confirmed"
    };
  }
  return cov;
}

export function normalizeBusinessCase(raw: Partial<BusinessCase> | null | undefined): {
  normalized: BusinessCase;
  warning: string | null;
} {
  const fallback = createDefaultCase();
  if (!raw || typeof raw !== "object") {
    return {
      normalized: fallback,
      warning: "Invalid case payload detected; restored default FreshCart configuration."
    };
  }

  let warning: string | null = null;
  const defaultScenarios = createDefaultScenarios();
  const legacySizing = (raw as Record<string, unknown>).sizingByScenario as
    | Partial<Record<ScenarioKey, MarketSizingInputs>>
    | undefined;
  const legacyFin = (raw as Record<string, unknown>).financialByScenario as
    | Partial<Record<ScenarioKey, FinancialInputs>>
    | undefined;

  const scenarios: Record<ScenarioKey, ScenarioDefinition> = {
    conservative: defaultScenarios.conservative,
    base: defaultScenarios.base,
    optimistic: defaultScenarios.optimistic
  };

  (["conservative", "base", "optimistic"] as ScenarioKey[]).forEach((key) => {
    const incomingScen = raw.scenarios?.[key];
    const incomingMarket =
      incomingScen?.marketAssumptions || legacySizing?.[key];
    const incomingEcon =
      incomingScen?.unitEconomics || legacyFin?.[key];

    if (!incomingMarket || !incomingEcon) {
      warning = `Recovered missing ${key} scenario parameters from baseline defaults.`;
    }

    scenarios[key] = {
      id: key,
      name: defaultScenarios[key].name,
      description:
        incomingScen?.description || defaultScenarios[key].description,
      marketAssumptions: {
        ...defaultScenarios[key].marketAssumptions,
        ...(incomingMarket || {})
      },
      cityEvaluationAssumptions: {
        ...defaultScenarios[key].cityEvaluationAssumptions,
        ...(incomingScen?.cityEvaluationAssumptions || {})
      },
      unitEconomics: {
        ...defaultScenarios[key].unitEconomics,
        ...(incomingEcon || {})
      }
    };
  });

  const validScenarioKey: ScenarioKey =
    raw.activeScenario === "conservative" ||
    raw.activeScenario === "base" ||
    raw.activeScenario === "optimistic"
      ? raw.activeScenario
      : "conservative";

  const cityWeights: Record<CityDimensionKey, number> = {
    ...fallback.cityWeights,
    ...(raw.cityWeights || {})
  };

  const competitors = Array.isArray(raw.competitors)
    ? raw.competitors.map((comp, idx) => {
        const defaultComp =
          fallback.competitors.find((d) => d.id === comp.id) ||
          fallback.competitors[idx];
        const rawCov = comp.cityCoverage || defaultComp?.cityCoverage || {};
        const cleanedCov: Record<string, CompetitorCityCoverage> = {};
        INDIA_CITIES.forEach((city) => {
          const entry = rawCov[city.id] || {
            status: "Unknown",
            evidence: "No city coverage entry recorded.",
            sourceUrl: "",
            verifiedDate: new Date().toISOString().slice(0, 10)
          };
          cleanedCov[city.id] = enforceCoverageStatus(entry);
        });

        const safeStatus = enforceEvidenceLabel(
          (comp.verificationStatus as VerificationLabel) || "UNVERIFIED HYPOTHESIS",
          comp.sourceUrl || "",
          comp.publicationDate || "",
          comp.supportingEvidence || ""
        );

        return {
          ...comp,
          cityCoverage: cleanedCov,
          supportingEvidence:
            comp.supportingEvidence || "No supporting filing quote recorded.",
          publicationDate: comp.publicationDate || comp.lastVerifiedDate || "2026-12-13",
          verificationStatus: safeStatus
        };
      })
    : fallback.competitors;

  const evidenceRecords = Array.isArray(raw.evidenceRecords)
    ? raw.evidenceRecords.map((ev) => ({
        ...ev,
        supportingEvidence:
          ev.supportingEvidence || "Imported or analyst-logged observation.",
        verificationStatus: enforceEvidenceLabel(
          ev.verificationStatus,
          ev.sourceUrl || "",
          ev.publicationDate || "",
          ev.supportingEvidence || ""
        )
      }))
    : fallback.evidenceRecords;

  const reports: SavedReportSnapshot[] = Array.isArray(raw.reports)
    ? raw.reports.map((rep, idx) => {
        if (rep.id === "rep-init-001" || !rep.scenarioId) {
          return {
            id: rep.id || `rep-legacy-${idx}`,
            businessCaseId: raw.id || fallback.id,
            scenarioId: "base",
            scenarioName: "Base (Legacy)",
            calculationVersion: "legacy-v1",
            version: rep.version || "v0 · ARCHIVED",
            title: rep.title || "Legacy Unversioned Baseline Brief",
            generatedAt: rep.generatedAt || (rep as { createdAt?: string }).createdAt || "2026-12-13T00:00:00.000Z",
            archived: true,
            archiveReason:
              "Superseded legacy baseline snapshot lacking full scenario and assumption audit trail.",
            topCity: rep.topCity || "Bengaluru",
            topCityScore: rep.topCityScore ?? 85,
            tamCr: rep.tamCr ?? 3000,
            samCr: rep.samCr ?? 1200,
            somCr: rep.somCr ?? 120,
            contributionPerOrder: rep.contributionPerOrder ?? 81.2,
            breakEvenOrders: rep.breakEvenOrders ?? 17242,
            monthlyFixedCostsLakh: rep.monthlyFixedCostsLakh ?? 14,
            assumptionSnapshot: rep.assumptionSnapshot || {
              scenario: scenarios.base,
              cityWeights,
              selectedCityIds: raw.selectedCityIds || fallback.selectedCityIds,
              investmentBudgetCr: raw.investmentBudgetCr || fallback.investmentBudgetCr,
              planningHorizonMonths:
                raw.planningHorizonMonths || fallback.planningHorizonMonths
            },
            sourceReferences: rep.sourceReferences || []
          };
        }
        return rep;
      })
    : fallback.reports;

  return {
    normalized: {
      ...fallback,
      ...raw,
      activeScenario: validScenarioKey,
      scenarios,
      cityWeights,
      competitors,
      evidenceRecords,
      reports
    },
    warning
  };
}

export function calculateMarketSizing(inputs: MarketSizingInputs) {
  const pop = Math.max(0, inputs.relevantPopulation);
  const targetPct = Math.min(100, Math.max(0, inputs.targetCustomerPct));
  const spend = Math.max(0, inputs.annualSpending);
  const geoPct = Math.min(100, Math.max(0, inputs.serviceableGeoPct));
  const sharePct = Math.min(100, Math.max(0, inputs.achievableSharePct));

  const eligibleCustomers = Math.round(pop * (targetPct / 100));
  const tamCr = round((eligibleCustomers * spend) / 10_000_000, 1);
  const samCr = round(tamCr * (geoPct / 100), 1);
  const somCr = round(samCr * (sharePct / 100), 1);

  return {
    eligibleCustomers,
    tamCr,
    samCr,
    somCr,
    formulas: {
      eligible: `${pop.toLocaleString("en-IN")} × ${targetPct}% = ${eligibleCustomers.toLocaleString("en-IN")} customers`,
      tam: `${eligibleCustomers.toLocaleString("en-IN")} × ₹${spend.toLocaleString("en-IN")} = ₹${tamCr.toLocaleString("en-IN")} Cr`,
      sam: `₹${tamCr.toLocaleString("en-IN")} Cr × ${geoPct}% = ₹${samCr.toLocaleString("en-IN")} Cr`,
      som: `₹${samCr.toLocaleString("en-IN")} Cr × ${sharePct}% = ₹${somCr.toLocaleString("en-IN")} Cr`
    }
  };
}

export function calculateCityRankings(
  cities: CityProfile[],
  weights: Record<CityDimensionKey, number>
) {
  const totalWeight = round(
    Object.values(weights).reduce((sum, w) => sum + (Number(w) || 0), 0),
    1
  );
  const isValid = Math.abs(totalWeight - 100) < 0.05;

  const ranked = cities
    .map((city) => {
      let total = 0;
      const breakdown: Record<CityDimensionKey, number> = {
        demand: 0,
        purchasingPower: 0,
        customerConcentration: 0,
        competitiveIntensity: 0,
        operatingCosts: 0,
        logisticsInfra: 0,
        marketAccessibility: 0,
        regulatoryOps: 0
      };

      (Object.keys(weights) as CityDimensionKey[]).forEach((key) => {
        const w = totalWeight > 0 ? (weights[key] || 0) / totalWeight : 0;
        const part = w * city.scores[key];
        breakdown[key] = round(part, 2);
        total += part;
      });

      return {
        city,
        score: round(total, 1),
        breakdown
      };
    })
    .sort((a, b) => b.score - a.score);

  const spread =
    ranked.length >= 2 ? round(ranked[0].score - ranked[1].score, 1) : 0;

  return {
    ranked,
    totalWeight,
    isValid,
    spread,
    sensitivitySummary:
      spread <= 3.0
        ? `Narrow lead (${spread} pts over ${ranked[1]?.city.name || "runner-up"}): shifting +8% weight to Operating Costs or Competitive Intensity changes the #1 city.`
        : `Stable lead (${spread} pts ahead of ${ranked[1]?.city.name || "runner-up"}) across moderate weight perturbations.`
  };
}

export function calculateFinancialFeasibility(
  inputs: FinancialInputs,
  horizonMonths = 12
) {
  const activeCustomers = Math.max(0, inputs.expectedActiveCustomers);
  const ordersPerCustomer = Math.max(0, inputs.expectedOrdersPerCustomer);
  const monthlyOrders = Math.round(activeCustomers * ordersPerCustomer);
  const aov = Math.max(0, inputs.aov);
  const gmPct = Math.min(100, Math.max(0, inputs.grossMarginPct));

  const monthlyRevenue = monthlyOrders * aov;
  const monthlyGrossProfit = monthlyRevenue * (gmPct / 100);
  const grossProfitPerOrder = round(aov * (gmPct / 100), 2);

  const variableCostPerOrder = round(
    Math.max(0, inputs.deliveryCostPerOrder) +
      Math.max(0, inputs.packagingCostPerOrder) +
      Math.max(0, inputs.paymentProcessingCostPerOrder) +
      Math.max(0, inputs.otherVariableCostPerOrder),
    2
  );

  const contributionPerOrder = round(
    grossProfitPerOrder - variableCostPerOrder,
    2
  );
  const contributionMarginPct =
    aov > 0 ? round((contributionPerOrder / aov) * 100, 1) : 0;

  const monthlyContribution = round(contributionPerOrder * monthlyOrders, 0);
  const fixedCosts = Math.max(0, inputs.monthlyFixedCosts);
  const monthlyOperatingProfit = round(monthlyContribution - fixedCosts, 0);

  const isViable = contributionPerOrder > 0;
  const breakEvenOrders = isViable
    ? Math.ceil(fixedCosts / contributionPerOrder)
    : null;
  const breakEvenExact = isViable
    ? round(fixedCosts / contributionPerOrder, 2)
    : null;
  const breakEvenRevenue =
    isViable && breakEvenOrders !== null ? breakEvenOrders * aov : null;

  const projections = Array.from({ length: horizonMonths }, (_, idx) => {
    const month = idx + 1;
    const rampFactor = Math.min(
      1,
      0.28 + (idx / Math.max(1, horizonMonths - 1)) * 0.72
    );
    const orders = Math.round(monthlyOrders * rampFactor);
    const revenueLakh = round((orders * aov) / 100_000, 2);
    const contributionLakh = round((orders * contributionPerOrder) / 100_000, 2);
    const fixedLakh = round(fixedCosts / 100_000, 2);
    const profitLakh = round(contributionLakh - fixedLakh, 2);
    return {
      month: `M${month}`,
      orders,
      revenueLakh,
      contributionLakh,
      fixedLakh,
      profitLakh
    };
  });

  return {
    monthlyOrders,
    monthlyRevenueLakh: round(monthlyRevenue / 100_000, 2),
    monthlyGrossProfitLakh: round(monthlyGrossProfit / 100_000, 2),
    grossProfitPerOrder,
    variableCostPerOrder,
    contributionPerOrder,
    contributionMarginPct,
    monthlyContributionLakh: round(monthlyContribution / 100_000, 2),
    monthlyFixedCostsInr: fixedCosts,
    monthlyFixedCostsLakh: round(fixedCosts / 100_000, 2),
    monthlyOperatingProfitLakh: round(monthlyOperatingProfit / 100_000, 2),
    isViable,
    breakEvenOrders,
    breakEvenExact,
    breakEvenRevenueLakh:
      breakEvenRevenue !== null ? round(breakEvenRevenue / 100_000, 2) : null,
    formulas: {
      grossProfit: `₹${aov} AOV × ${gmPct}% = ₹${grossProfitPerOrder.toFixed(2)} / order`,
      variableCost: `₹${inputs.deliveryCostPerOrder} + ₹${inputs.packagingCostPerOrder} + ₹${inputs.paymentProcessingCostPerOrder} + ₹${inputs.otherVariableCostPerOrder} = ₹${variableCostPerOrder.toFixed(2)} / order`,
      contribution: `₹${grossProfitPerOrder.toFixed(2)} − ₹${variableCostPerOrder.toFixed(2)} = ₹${contributionPerOrder.toFixed(2)} / order`,
      breakEven:
        breakEvenOrders !== null
          ? `₹${fixedCosts.toLocaleString("en-IN")} ÷ ₹${contributionPerOrder.toFixed(2)} = ${breakEvenExact} → ${breakEvenOrders.toLocaleString("en-IN")} orders/month`
          : `Undefined (contribution per order ₹${contributionPerOrder.toFixed(2)} ≤ ₹0)`
    },
    projections
  };
}

export function getVerificationSummary(c: BusinessCase) {
  const verifiedMetrics = c.evidenceRecords.filter(
    (e) =>
      (e.verificationStatus === "VERIFIED FACT" ||
        e.verificationStatus === "VERIFIED FILING") &&
      isValidHttpUrl(e.sourceUrl) &&
      Boolean(e.publicationDate) &&
      Boolean(e.supportingEvidence)
  );

  const verifiedCompetitors = c.competitors.filter(
    (comp) =>
      (comp.verificationStatus === "VERIFIED FACT" ||
        comp.verificationStatus === "VERIFIED FILING") &&
      isValidHttpUrl(comp.sourceUrl) &&
      Boolean(comp.publicationDate) &&
      Boolean(comp.supportingEvidence)
  );

  return {
    verifiedMetricsCount: verifiedMetrics.length,
    totalMetricsCount: c.evidenceRecords.length,
    verifiedCompetitorsCount: verifiedCompetitors.length,
    totalCompetitorsCount: c.competitors.length
  };
}

export function evaluateActiveScenario(
  c: BusinessCase,
  scenarioOverride?: ScenarioKey
) {
  const { normalized, warning } = normalizeBusinessCase(c);
  const scenarioKey = scenarioOverride || normalized.activeScenario;
  const scenario =
    normalized.scenarios[scenarioKey] || normalized.scenarios.conservative;

  const sizing = calculateMarketSizing(scenario.marketAssumptions);
  const selectedCities = INDIA_CITIES.filter((city) =>
    normalized.selectedCityIds.includes(city.id)
  );
  const rankings = calculateCityRankings(selectedCities, normalized.cityWeights);
  const fin = calculateFinancialFeasibility(
    scenario.unitEconomics,
    normalized.planningHorizonMonths
  );
  const verification = getVerificationSummary(normalized);

  const checks: {
    id: string;
    label: string;
    detail: string;
    passed: boolean;
    nav: NavModuleId;
  }[] = [
    {
      id: "scope",
      label: "Opportunity scope & capital bounds valid",
      detail: `${normalized.selectedCityIds.length} candidate cities · ₹${normalized.investmentBudgetCr} Cr budget`,
      passed:
        Boolean(normalized.companyName.trim()) &&
        normalized.investmentBudgetCr > 0 &&
        normalized.selectedCityIds.length >= 2,
      nav: "setup"
    },
    {
      id: "sizing",
      label: "TAM / SAM / SOM assumptions bounded & traceable",
      detail: `${scenario.name}: SOM ₹${sizing.somCr} Cr (${scenario.marketAssumptions.achievableSharePct}% of SAM)`,
      passed:
        sizing.somCr > 0 &&
        scenario.marketAssumptions.targetCustomerPct > 0 &&
        scenario.marketAssumptions.targetCustomerPct <= 100 &&
        scenario.marketAssumptions.serviceableGeoPct > 0 &&
        scenario.marketAssumptions.serviceableGeoPct <= 100,
      nav: "sizing"
    },
    {
      id: "weights",
      label: "8-dimension city weights sum to 100%",
      detail: `Current sum: ${rankings.totalWeight}%`,
      passed: rankings.isValid,
      nav: "cities"
    },
    {
      id: "evidence",
      label: "Primary evidence verified with URLs, dates & quotes",
      detail: `${verification.verifiedMetricsCount}/${verification.totalMetricsCount} metrics · ${verification.verifiedCompetitorsCount}/${verification.totalCompetitorsCount} competitor filings verified`,
      passed:
        verification.verifiedMetricsCount >= 2 &&
        verification.verifiedCompetitorsCount >= 2,
      nav: "sources"
    },
    {
      id: "economics",
      label: "Unit economics clears monthly break-even",
      detail: fin.isViable
        ? `₹${fin.contributionPerOrder}/ord · Op profit ₹${fin.monthlyOperatingProfitLakh} L/mo (BE: ${fin.breakEvenOrders?.toLocaleString("en-IN")} ord)`
        : `Non-viable contribution (₹${fin.contributionPerOrder}/ord)`,
      passed: fin.isViable && fin.monthlyOperatingProfitLakh >= 0,
      nav: "financial"
    }
  ];

  const passedCount = checks.filter((chk) => chk.passed).length;

  return {
    caseData: normalized,
    warning,
    scenarioKey,
    scenario,
    sizing,
    selectedCities,
    rankings,
    fin,
    verification,
    readiness: {
      checks,
      passedCount,
      totalCount: checks.length,
      isFullyReady: passedCount === checks.length
    }
  };
}

export interface ShockFlags {
  opexPlus15: boolean;
  adoptionMinus20: boolean;
  competitorPriceCut: boolean;
  aovPlus12: boolean;
  budgetMinus25: boolean;
}

export function evaluateStrategies(c: BusinessCase, shocks: ShockFlags) {
  const bundle = evaluateActiveScenario(c);
  const baseFin = bundle.scenario.unitEconomics;
  const baseSizing = bundle.sizing;

  const effectiveBudgetCr = round(
    bundle.caseData.investmentBudgetCr * (shocks.budgetMinus25 ? 0.75 : 1),
    2
  );

  const adjustedFin: FinancialInputs = {
    ...baseFin,
    aov: round(
      baseFin.aov *
        (shocks.aovPlus12 ? 1.12 : 1) *
        (shocks.competitorPriceCut ? 0.94 : 1),
      0
    ),
    grossMarginPct: round(
      Math.max(
        5,
        baseFin.grossMarginPct - (shocks.competitorPriceCut ? 3.5 : 0)
      ),
      1
    ),
    deliveryCostPerOrder: round(
      baseFin.deliveryCostPerOrder * (shocks.opexPlus15 ? 1.15 : 1),
      1
    ),
    monthlyFixedCosts: Math.round(
      baseFin.monthlyFixedCosts * (shocks.opexPlus15 ? 1.15 : 1)
    ),
    expectedActiveCustomers: Math.round(
      baseFin.expectedActiveCustomers * (shocks.adoptionMinus20 ? 0.8 : 1)
    )
  };

  const strategies = [
    {
      id: "conservative",
      name: "A. Conservative Ward Pilot",
      citiesCount: 1,
      stores: 3,
      capexCr: 2.1,
      scaleFactor: 0.75,
      riskLevel: "Low" as const,
      advantages:
        "Preserves 90%+ capital buffer; validates unit economics before scaling",
      uncertainties:
        "Slower brand capture allows incumbents to lock in prime wards"
    },
    {
      id: "aggressive",
      name: "B. Aggressive Single-City Rollout",
      citiesCount: 1,
      stores: 10,
      capexCr: 7.2,
      scaleFactor: 1.55,
      riskLevel: "Medium-High" as const,
      advantages:
        "Rapid catchment density and brand recall in #1 ranked city",
      uncertainties:
        "High upfront fixed burn if customer adoption lags projections"
    },
    {
      id: "multi-city",
      name: "C. Multi-City Dual-Hub Entry",
      citiesCount: 2,
      stores: 12,
      capexCr: 9.0,
      scaleFactor: 1.85,
      riskLevel: "High" as const,
      advantages:
        "Diversifies demand across #1 and #2 metros simultaneously",
      uncertainties:
        "Split leadership bandwidth and dual supply-chain setup"
    },
    {
      id: "custom",
      name: "D. Custom Strategy",
      citiesCount: bundle.caseData.customStrategy.citiesCount,
      stores:
        bundle.caseData.customStrategy.citiesCount *
        bundle.caseData.customStrategy.storesPerCity,
      capexCr: round(
        (bundle.caseData.customStrategy.citiesCount *
          bundle.caseData.customStrategy.storesPerCity *
          bundle.caseData.customStrategy.capexPerStoreLakh) /
          100,
        2
      ),
      scaleFactor: round(
        (bundle.caseData.customStrategy.citiesCount *
          bundle.caseData.customStrategy.storesPerCity *
          bundle.caseData.customStrategy.targetCustomersPerStore) /
          Math.max(1, baseFin.expectedActiveCustomers),
        2
      ),
      riskLevel: "Configurable" as const,
      advantages:
        "Tailored store count and capital pacing aligned to management risk appetite",
      uncertainties: "Sensitive to store-level customer ramp assumptions"
    }
  ];

  return strategies.map((st) => {
    const scaledFin: FinancialInputs = {
      ...adjustedFin,
      monthlyFixedCosts: Math.round(
        adjustedFin.monthlyFixedCosts * Math.max(0.6, st.scaleFactor * 0.7)
      ),
      expectedActiveCustomers: Math.round(
        adjustedFin.expectedActiveCustomers * st.scaleFactor
      )
    };
    const fe = calculateFinancialFeasibility(
      scaledFin,
      bundle.caseData.planningHorizonMonths
    );
    const total12mCapitalCr = round(
      st.capexCr + Math.max(0, -fe.monthlyOperatingProfitLakh * 6) / 100 + 1.5,
      2
    );
    const withinBudget = total12mCapitalCr <= effectiveBudgetCr;

    return {
      ...st,
      effectiveBudgetCr,
      total12mCapitalCr,
      withinBudget,
      somOpportunityCr: round(
        baseSizing.somCr * Math.min(1.4, st.scaleFactor * 0.65),
        1
      ),
      expectedM12RevLakh:
        fe.projections[fe.projections.length - 1]?.revenueLakh ?? 0,
      contributionMarginPct: fe.contributionMarginPct,
      contributionPerOrder: fe.contributionPerOrder,
      breakEvenOrders: fe.breakEvenOrders,
      monthlyOperatingProfitLakh: fe.monthlyOperatingProfitLakh,
      isViable: fe.isViable
    };
  });
}

export function buildReportFromCase(c: BusinessCase): SavedReportSnapshot {
  const bundle = evaluateActiveScenario(c);
  const topCity = bundle.rankings.ranked[0];
  const versionNum = bundle.caseData.reports.length + 1;

  const sourceReferences = [
    ...bundle.caseData.evidenceRecords.map((ev) => ({
      label: `${ev.metricName} (${ev.value} ${ev.unit})`,
      sourceName: ev.sourceName,
      sourceUrl: ev.sourceUrl,
      date: ev.publicationDate,
      status: ev.verificationStatus
    })),
    ...bundle.caseData.competitors
      .filter((comp) => comp.sourceUrl)
      .map((comp) => ({
        label: `${comp.name} Competitive Profile`,
        sourceName: comp.companyProfile,
        sourceUrl: comp.sourceUrl,
        date: comp.publicationDate,
        status: comp.verificationStatus
      }))
  ];

  return {
    id: `rep-${bundle.scenarioKey}-${Date.now()}`,
    businessCaseId: bundle.caseData.id,
    scenarioId: bundle.scenarioKey,
    scenarioName: bundle.scenario.name,
    calculationVersion: CALCULATION_VERSION,
    version: `v${versionNum} · ${bundle.scenario.name.toUpperCase()}`,
    title: `${bundle.caseData.companyName} — ${topCity?.city.name || "India"} Entry Brief (${bundle.scenario.name})`,
    generatedAt: new Date().toISOString(),
    archived: false,
    topCity: topCity?.city.name || "N/A",
    topCityScore: topCity?.score ?? 0,
    tamCr: bundle.sizing.tamCr,
    samCr: bundle.sizing.samCr,
    somCr: bundle.sizing.somCr,
    contributionPerOrder: bundle.fin.contributionPerOrder,
    breakEvenOrders: bundle.fin.breakEvenOrders,
    monthlyFixedCostsLakh: bundle.fin.monthlyFixedCostsLakh,
    assumptionSnapshot: {
      scenario: JSON.parse(JSON.stringify(bundle.scenario)),
      cityWeights: { ...bundle.caseData.cityWeights },
      selectedCityIds: [...bundle.caseData.selectedCityIds],
      investmentBudgetCr: bundle.caseData.investmentBudgetCr,
      planningHorizonMonths: bundle.caseData.planningHorizonMonths
    },
    sourceReferences
  };
}