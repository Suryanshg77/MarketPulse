export type NavModuleId =
  | "overview"
  | "setup"
  | "sizing"
  | "cities"
  | "competitors"
  | "financial"
  | "scenarios"
  | "recommendation"
  | "reports"
  | "sources"
  | "settings";

export type ScenarioKey = "conservative" | "base" | "optimistic";

export type VerificationLabel =
  | "VERIFIED FACT"
  | "VERIFIED FILING"
  | "SOURCED OBSERVATION"
  | "USER INPUT"
  | "ASSUMPTION"
  | "UNVERIFIED HYPOTHESIS"
  | "CALCULATED"
  | "MODELLED"
  | "STALE DATA";

export type CityCoverageStatus =
  | "Verified active"
  | "Announced"
  | "Not confirmed"
  | "Not active"
  | "Unknown";

export type CityDimensionKey =
  | "demand"
  | "purchasingPower"
  | "customerConcentration"
  | "competitiveIntensity"
  | "operatingCosts"
  | "logisticsInfra"
  | "marketAccessibility"
  | "regulatoryOps";

export interface DataPointRecord {
  id: string;
  metricName: string;
  value: string;
  unit: string;
  geographicScope: string;
  timePeriod: string;
  sourceName: string;
  sourceUrl: string;
  publicationDate: string;
  retrievalDate: string;
  supportingEvidence: string;
  verificationStatus: VerificationLabel;
  confidenceLevel: "High" | "Medium" | "Low";
}

export interface CityDimensionMeta {
  key: CityDimensionKey;
  label: string;
  shortLabel: string;
  description: string;
  sourceOrAssumption: VerificationLabel;
  confidence: "High" | "Medium" | "Low";
}

export interface CityProfile {
  id: string;
  name: string;
  state: string;
  region: string;
  mapX: number;
  mapY: number;
  metroPopMillion: number;
  darkStoreLeasePerSqFt: number;
  scores: Record<CityDimensionKey, number>;
  dimensionConfidence: Record<CityDimensionKey, "High" | "Medium" | "Low">;
  dimensionSourceTag: Record<CityDimensionKey, VerificationLabel>;
  strengths: string[];
  weaknesses: string[];
  rankingExplanation: string;
}

export interface CompetitorCityCoverage {
  status: CityCoverageStatus;
  evidence: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface CompetitorProfile {
  id: string;
  name: string;
  companyProfile: string;
  businessModel: string;
  productCategories: string[];
  cityCoverage: Record<string, CompetitorCityCoverage>;
  targetCustomer: string;
  pricingPosition: number;
  serviceDifferentiation: number;
  strengths: string;
  weaknesses: string;
  publicExpansionInfo: string;
  supportingEvidence: string;
  sourceUrl: string;
  publicationDate: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationLabel;
}

export interface MarketSizingInputs {
  relevantPopulation: number;
  targetCustomerPct: number;
  annualSpending: number;
  serviceableGeoPct: number;
  achievableSharePct: number;
  month12AdoptionPct: number;
}

export interface FinancialInputs {
  aov: number;
  grossMarginPct: number;
  deliveryCostPerOrder: number;
  packagingCostPerOrder: number;
  paymentProcessingCostPerOrder: number;
  otherVariableCostPerOrder: number;
  monthlyFixedCosts: number;
  expectedOrdersPerCustomer: number;
  expectedActiveCustomers: number;
}

export interface ScenarioDefinition {
  id: ScenarioKey;
  name: string;
  description: string;
  marketAssumptions: MarketSizingInputs;
  cityEvaluationAssumptions: {
    costSensitivityNote: string;
    targetStoreCount: number;
  };
  unitEconomics: FinancialInputs;
}

export interface CustomStrategyConfig {
  citiesCount: number;
  storesPerCity: number;
  capexPerStoreLakh: number;
  monthlyFixedPerStoreLakh: number;
  targetCustomersPerStore: number;
  cacMultiplier: number;
}

export interface UploadedDocRecord {
  id: string;
  fileName: string;
  fileType: string;
  rowCount: number;
  sourceName: string;
  uploadedAt: string;
  previewRows: Record<string, string>[];
}

export interface SavedReportSnapshot {
  id: string;
  businessCaseId: string;
  scenarioId: ScenarioKey;
  scenarioName: string;
  calculationVersion: string;
  version: string;
  title: string;
  generatedAt: string;
  archived: boolean;
  archiveReason?: string;
  topCity: string;
  topCityScore: number;
  tamCr: number;
  samCr: number;
  somCr: number;
  contributionPerOrder: number;
  breakEvenOrders: number | null;
  monthlyFixedCostsLakh: number;
  assumptionSnapshot: {
    scenario: ScenarioDefinition;
    cityWeights: Record<CityDimensionKey, number>;
    selectedCityIds: string[];
    investmentBudgetCr: number;
    planningHorizonMonths: number;
  };
  sourceReferences: {
    label: string;
    sourceName: string;
    sourceUrl: string;
    date: string;
    status: VerificationLabel;
  }[];
}

export interface BusinessCase {
  id: string;
  companyName: string;
  industry: string;
  businessDescription: string;
  productOrService: string;
  targetSegment: string;
  targetGeography: string;
  selectedCityIds: string[];
  investmentBudgetCr: number;
  currency: "INR" | "USD";
  planningHorizonMonths: number;
  businessModel: string;
  launchObjective: string;
  activeScenario: ScenarioKey;
  scenarios: Record<ScenarioKey, ScenarioDefinition>;
  cityWeights: Record<CityDimensionKey, number>;
  competitors: CompetitorProfile[];
  marketGaps: string[];
  customStrategy: CustomStrategyConfig;
  evidenceRecords: DataPointRecord[];
  uploadedDocs: UploadedDocRecord[];
  reports: SavedReportSnapshot[];
  aiNarrativeOverride?: string;
  narrativeMode?: string;
  updatedAt: string;
}

export interface DataAdapterStatus {
  id: string;
  name: string;
  connected: boolean;
  statusLabel: "Connected" | "Configuration Needed" | "Error";
  lastSuccessfulSync: string | null;
  retrievalTimestamp: string;
  sourceUrl: string;
  availableMetrics: string[];
  errorStatus: string | null;
}