import {
  BusinessCase,
  CityDimensionKey,
  CityDimensionMeta,
  CityProfile,
  CompetitorProfile,
  DataPointRecord,
  ScenarioDefinition,
  ScenarioKey
} from "./types";

export const CALCULATION_VERSION = "calc-v2.1.0";

export const INDUSTRIES = [
  { id: "Quick Commerce", fullSupport: true, model: "Hyperlocal dark-store delivery" },
  { id: "FinTech", fullSupport: false, model: "Digital financial services & credit" },
  { id: "Healthcare", fullSupport: false, model: "At-home diagnostics & clinical care" },
  { id: "Education", fullSupport: false, model: "Hybrid cohort & upskilling" },
  { id: "Retail", fullSupport: false, model: "Omnichannel specialty stores" },
  { id: "SaaS", fullSupport: false, model: "B2B cloud workflow subscription" },
  { id: "Consumer Services", fullSupport: false, model: "On-demand household services" },
  { id: "Custom Industry", fullSupport: false, model: "Configurable operating model" }
];

export const CITY_DIMENSIONS: CityDimensionMeta[] = [
  {
    key: "demand",
    label: "Market demand",
    shortLabel: "Market Demand",
    description: "Total urban household order volume and category adoption depth",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Medium"
  },
  {
    key: "purchasingPower",
    label: "Purchasing power",
    shortLabel: "Purchasing Power",
    description: "Per-capita discretionary income and premium basket capacity",
    sourceOrAssumption: "SOURCED OBSERVATION",
    confidence: "Medium"
  },
  {
    key: "customerConcentration",
    label: "Customer concentration",
    shortLabel: "Customer Density",
    description: "Spatial clustering of high-income apartment catchments",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Medium"
  },
  {
    key: "competitiveIntensity",
    label: "Competitive intensity",
    shortLabel: "Competitive Headroom",
    description: "Inverse dark-store saturation and customer acquisition cost pressure",
    sourceOrAssumption: "SOURCED OBSERVATION",
    confidence: "Medium"
  },
  {
    key: "operatingCosts",
    label: "Operating costs",
    shortLabel: "Operating Costs",
    description: "Micro-warehouse rental affordability and fleet wage efficiency",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Low"
  },
  {
    key: "logisticsInfra",
    label: "Logistics infrastructure",
    shortLabel: "Logistics Infra",
    description: "Arterial road network, cold-chain supply and feeder hubs",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Medium"
  },
  {
    key: "marketAccessibility",
    label: "Market accessibility",
    shortLabel: "Accessibility",
    description: "Ease of acquiring prime 2,500 sq.ft dark-store catchments",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Low"
  },
  {
    key: "regulatoryOps",
    label: "Regulatory and operational considerations",
    shortLabel: "Regulatory & Ops",
    description: "FSSAI/municipal licensing speed and single-state compliance",
    sourceOrAssumption: "ASSUMPTION",
    confidence: "Medium"
  }
];

export const INDIA_CITIES: CityProfile[] = [
  {
    id: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    region: "South India",
    mapX: 118,
    mapY: 266,
    metroPopMillion: 13.6,
    darkStoreLeasePerSqFt: 68,
    scores: {
      demand: 94,
      purchasingPower: 91,
      customerConcentration: 92,
      competitiveIntensity: 66,
      operatingCosts: 72,
      logisticsInfra: 86,
      marketAccessibility: 88,
      regulatoryOps: 84
    },
    dimensionConfidence: {
      demand: "Medium",
      purchasingPower: "Medium",
      customerConcentration: "Medium",
      competitiveIntensity: "High",
      operatingCosts: "Low",
      logisticsInfra: "Medium",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "VERIFIED FILING",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Highest digital grocery repeat frequency among urban professionals",
      "Dense gated-community clusters in East & South corridors",
      "Deep supply of dark-store managers and hyperlocal fleet partners"
    ],
    weaknesses: [
      "High incumbent dark-store density raises initial CAC in core wards",
      "Peak-hour traffic congestion impacts 15-minute SLA radius"
    ],
    rankingExplanation:
      "Ranks #1 (85.0/100) because top-decile Market Demand (94), Purchasing Power (91), and Customer Concentration (92) contribute 44.36 weighted points, outweighing elevated Competitive Intensity (66)."
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    region: "South India",
    mapX: 130,
    mapY: 224,
    metroPopMillion: 11.1,
    darkStoreLeasePerSqFt: 54,
    scores: {
      demand: 83,
      purchasingPower: 82,
      customerConcentration: 84,
      competitiveIntensity: 84,
      operatingCosts: 85,
      logisticsInfra: 81,
      marketAccessibility: 82,
      regulatoryOps: 85
    },
    dimensionConfidence: {
      demand: "Medium",
      purchasingPower: "Medium",
      customerConcentration: "Medium",
      competitiveIntensity: "Medium",
      operatingCosts: "Low",
      logisticsInfra: "Medium",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "SOURCED OBSERVATION",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Lower micro-warehouse lease costs than Bengaluru (₹54/sq.ft assumption)",
      "Lower dark-store saturation in West IT corridor catchments",
      "Streamlined Telangana single-window municipal & FSSAI clearances"
    ],
    weaknesses: [
      "Affluent demand is geographically skewed toward West Hyderabad",
      "Slightly lower baseline order frequency than Bengaluru"
    ],
    rankingExplanation:
      "Ranks #2 (83.2/100), trailing Bengaluru by 1.8 points; leads on Operating Costs (85) and Competitive Headroom (84)."
  },
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    region: "West India",
    mapX: 90,
    mapY: 210,
    metroPopMillion: 7.4,
    darkStoreLeasePerSqFt: 52,
    scores: {
      demand: 78,
      purchasingPower: 80,
      customerConcentration: 81,
      competitiveIntensity: 83,
      operatingCosts: 84,
      logisticsInfra: 77,
      marketAccessibility: 80,
      regulatoryOps: 82
    },
    dimensionConfidence: {
      demand: "Medium",
      purchasingPower: "Medium",
      customerConcentration: "Low",
      competitiveIntensity: "Medium",
      operatingCosts: "Low",
      logisticsInfra: "Low",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "SOURCED OBSERVATION",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Compact affluent pockets allow high coverage with fewer dark stores",
      "Low commercial lease rates preserve unit contribution",
      "Moderate incumbent discounting compared to NCR and Mumbai"
    ],
    weaknesses: [
      "Smaller total addressable household pool (7.4M metro population)",
      "Lower cold-chain feeder density outside primary corridors"
    ],
    rankingExplanation:
      "Ranks #3 (80.4/100) as a capital-efficient pilot market with strong Operating Costs (84) and Competitive Headroom (83)."
  },
  {
    id: "delhi-ncr",
    name: "Delhi NCR",
    state: "Delhi / Haryana / UP",
    region: "North India",
    mapX: 118,
    mapY: 92,
    metroPopMillion: 32.9,
    darkStoreLeasePerSqFt: 62,
    scores: {
      demand: 92,
      purchasingPower: 86,
      customerConcentration: 88,
      competitiveIntensity: 60,
      operatingCosts: 70,
      logisticsInfra: 79,
      marketAccessibility: 82,
      regulatoryOps: 74
    },
    dimensionConfidence: {
      demand: "Medium",
      purchasingPower: "Medium",
      customerConcentration: "Medium",
      competitiveIntensity: "High",
      operatingCosts: "Low",
      logisticsInfra: "Medium",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "VERIFIED FILING",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Largest gross urban household pool across Gurugram, South Delhi, and Noida",
      "High average basket sizes for family pantry replenishment"
    ],
    weaknesses: [
      "Intense competitive saturation (60) with entrenched Blinkit/Zepto loyalty",
      "Multi-state tax and municipal compliance across Delhi, Haryana, and UP"
    ],
    rankingExplanation:
      "Ranks #4 (80.2/100); second highest in Market Demand (92) but offset by Competitive Intensity (60) and multi-state Regulatory complexity (74)."
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    region: "West India",
    mapX: 78,
    mapY: 198,
    metroPopMillion: 21.3,
    darkStoreLeasePerSqFt: 96,
    scores: {
      demand: 89,
      purchasingPower: 93,
      customerConcentration: 90,
      competitiveIntensity: 62,
      operatingCosts: 50,
      logisticsInfra: 74,
      marketAccessibility: 78,
      regulatoryOps: 76
    },
    dimensionConfidence: {
      demand: "Medium",
      purchasingPower: "High",
      customerConcentration: "Medium",
      competitiveIntensity: "High",
      operatingCosts: "Low",
      logisticsInfra: "Medium",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "VERIFIED FILING",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Highest Purchasing Power (93) and premium organic willingness-to-pay",
      "Vertical high-rise density enables high orders per rider kilometer"
    ],
    weaknesses: [
      "Severe dark-store rental overhead (₹96/sq.ft assumption) compresses margins",
      "Scarcity of compliant ground-floor 2,500 sq.ft retail spaces"
    ],
    rankingExplanation:
      "Ranks #5 (78.1/100); leads on Purchasing Power (93) but penalized by Operating Costs (50) and Competitive Intensity (62)."
  },
  {
    id: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    region: "South India",
    mapX: 144,
    mapY: 268,
    metroPopMillion: 11.9,
    darkStoreLeasePerSqFt: 56,
    scores: {
      demand: 79,
      purchasingPower: 81,
      customerConcentration: 80,
      competitiveIntensity: 81,
      operatingCosts: 80,
      logisticsInfra: 80,
      marketAccessibility: 79,
      regulatoryOps: 82
    },
    dimensionConfidence: {
      demand: "Low",
      purchasingPower: "Medium",
      customerConcentration: "Low",
      competitiveIntensity: "Medium",
      operatingCosts: "Low",
      logisticsInfra: "Medium",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "SOURCED OBSERVATION",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Strong customer retention and disciplined promotional environment",
      "Steady OMR IT corridor and Adyar/Anna Nagar premium demand"
    ],
    weaknesses: [
      "Slower trial velocity for new premium private-label brands"
    ],
    rankingExplanation:
      "Balanced profile across all eight dimensions with steady operating costs and moderate competition."
  },
  {
    id: "ahmedabad",
    name: "Ahmedabad",
    state: "Gujarat",
    region: "West India",
    mapX: 72,
    mapY: 156,
    metroPopMillion: 8.6,
    darkStoreLeasePerSqFt: 41,
    scores: {
      demand: 72,
      purchasingPower: 76,
      customerConcentration: 75,
      competitiveIntensity: 88,
      operatingCosts: 90,
      logisticsInfra: 82,
      marketAccessibility: 84,
      regulatoryOps: 86
    },
    dimensionConfidence: {
      demand: "Low",
      purchasingPower: "Medium",
      customerConcentration: "Low",
      competitiveIntensity: "Medium",
      operatingCosts: "Low",
      logisticsInfra: "Low",
      marketAccessibility: "Low",
      regulatoryOps: "Medium"
    },
    dimensionSourceTag: {
      demand: "ASSUMPTION",
      purchasingPower: "SOURCED OBSERVATION",
      customerConcentration: "ASSUMPTION",
      competitiveIntensity: "SOURCED OBSERVATION",
      operatingCosts: "ASSUMPTION",
      logisticsInfra: "ASSUMPTION",
      marketAccessibility: "ASSUMPTION",
      regulatoryOps: "ASSUMPTION"
    },
    strengths: [
      "Lowest micro-warehouse lease cost assumption (₹41/sq.ft) and high competitive headroom",
      "High vegetarian/organic fresh produce affinity"
    ],
    weaknesses: [
      "Lower baseline quick-commerce order frequency than Tier-1 tech hubs"
    ],
    rankingExplanation:
      "Top cost efficiency (90) and competitive headroom (88), suited for phased Tier-2 expansion."
  }
];

const ETERNAL_AR_URL =
  "https://nsearchives.nseindia.com/corporate/ZOMATO_24072025202057_EternalNoticeAnnual_Report202425Signed.pdf";
const SWIGGY_AR_URL =
  "https://www.swiggy.com/corporate/wp-content/uploads/2025/07/Swiggy-Annual-Report-FY-2024-25.pdf";

export const INITIAL_COMPETITORS: CompetitorProfile[] = [
  {
    id: "blinkit",
    name: "Blinkit",
    companyProfile: "Quick-commerce subsidiary of Eternal Ltd. (NSE: ETERNAL)",
    businessModel: "10–15 minute dark-store hyperlocal delivery",
    productCategories: ["Fresh produce", "Daily staples", "Electronics", "Beauty & personal care"],
    cityCoverage: {
      bengaluru: {
        status: "Verified active",
        evidence: "Core Tier-1 dark-store market disclosed in Eternal FY25 Annual Report",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      "delhi-ncr": {
        status: "Verified active",
        evidence: "Largest regional store cluster (Gurugram/Delhi/Noida) per Eternal FY25 AR",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      mumbai: {
        status: "Verified active",
        evidence: "Active MMR dark-store footprint disclosed in Eternal FY25 Annual Report",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      hyderabad: {
        status: "Verified active",
        evidence: "Active South India metro dark-store operations per Eternal FY25 AR",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      pune: {
        status: "Verified active",
        evidence: "Active Tier-1 dark-store operations per Eternal FY25 Annual Report",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      chennai: {
        status: "Announced",
        evidence: "Part of 2,000-store metro expansion wave; ward-level density unverified",
        sourceUrl: ETERNAL_AR_URL,
        verifiedDate: "2025-07-24"
      },
      ahmedabad: {
        status: "Not confirmed",
        evidence: "City-specific store count not itemized in annual report table",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      }
    },
    targetCustomer: "Urban convenience-first households & young professionals",
    pricingPosition: 58,
    serviceDifferentiation: 86,
    strengths: "1,301 dark stores nationwide (Mar 2025), 424M annual orders, and Zomato cross-funnel traffic",
    weaknesses: "Broad convenience SKU assortment leaves depth gaps in certified organic and farm-traceable produce",
    publicExpansionInfo: "Added 775 net new dark stores in FY25 with 5.2M sq.ft total warehousing footprint.",
    supportingEvidence:
      "Eternal Ltd. FY2024-25 Annual Report (p. 9): Blinkit recorded 424M orders (+108% YoY), ₹528 Net AOV, 10.2M average monthly transacting customers, and 1,301 stores as of March 31, 2025.",
    sourceUrl: ETERNAL_AR_URL,
    publicationDate: "2025-07-24",
    lastVerifiedDate: "2026-12-13",
    verificationStatus: "VERIFIED FILING"
  },
  {
    id: "instamart",
    name: "Swiggy Instamart",
    companyProfile: "Quick-commerce segment of Swiggy Ltd. (NSE: SWIGGY)",
    businessModel: "15–20 minute pod-based rapid grocery & convenience delivery",
    productCategories: ["Daily groceries", "Snacks & beverages", "Household care", "Festive & gifting"],
    cityCoverage: {
      bengaluru: {
        status: "Verified active",
        evidence: "Headquarters & Megapod flagship market per Swiggy FY25 Annual Report",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      "delhi-ncr": {
        status: "Verified active",
        evidence: "Active Megapod & dark-store operations per Swiggy FY25 Annual Report",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      mumbai: {
        status: "Verified active",
        evidence: "Active MMR dark-store footprint per Swiggy FY25 Annual Report",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      hyderabad: {
        status: "Verified active",
        evidence: "Active Tier-1 quick-commerce coverage per Swiggy FY25 Annual Report",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      pune: {
        status: "Not confirmed",
        evidence: "Included in 124-city aggregate count without city-level store breakdown",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      chennai: {
        status: "Not confirmed",
        evidence: "Included in 124-city aggregate count without city-level store breakdown",
        sourceUrl: SWIGGY_AR_URL,
        verifiedDate: "2025-07-25"
      },
      ahmedabad: {
        status: "Unknown",
        evidence: "No city-level pod disclosure in FY25 annual report",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      }
    },
    targetCustomer: "Swiggy One bundled food-and-grocery subscribers",
    pricingPosition: 46,
    serviceDifferentiation: 68,
    strengths: "Active across 124 cities (Mar 2025) with 17.7M platform monthly transacting users",
    weaknesses: "Rapid multi-city expansion creates higher SKU stockout variance on short-shelf-life perishables",
    publicExpansionInfo: "Scaled Instamart footprint from 25 cities to 124 cities by March 31, 2025 per FY25 Annual Report.",
    supportingEvidence:
      "Swiggy Ltd. Annual Report FY 2024-25 (pp. 4–5): Instamart scaled to 124 cities as of March 31, 2025; platform reached 923.31M B2C orders and 17.7M average MTUs.",
    sourceUrl: SWIGGY_AR_URL,
    publicationDate: "2025-07-25",
    lastVerifiedDate: "2026-12-13",
    verificationStatus: "VERIFIED FILING"
  },
  {
    id: "zepto",
    name: "Zepto",
    companyProfile: "Private pure-play quick-commerce operator (Kiranakart Technologies Pvt. Ltd.)",
    businessModel: "10-minute mother-hub and dark-store fulfillment",
    productCategories: ["Groceries", "Zepto Cafe", "Fresh fruits & vegetables", "Home essentials"],
    cityCoverage: {
      bengaluru: {
        status: "Not confirmed",
        evidence: "Consumer app presence observed, but no audited public filing URL linked",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      "delhi-ncr": {
        status: "Not confirmed",
        evidence: "Consumer app presence observed, but no audited public filing URL linked",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      mumbai: {
        status: "Not confirmed",
        evidence: "Consumer app presence observed, but no audited public filing URL linked",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      hyderabad: {
        status: "Not confirmed",
        evidence: "Private company; city dark-store count unverified",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      pune: {
        status: "Unknown",
        evidence: "Ward-level coverage not verified via primary statutory disclosure",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      chennai: {
        status: "Unknown",
        evidence: "Ward-level coverage not verified via primary statutory disclosure",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      ahmedabad: {
        status: "Not active",
        evidence: "No confirmed quick-commerce dark-store network in primary audit",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      }
    },
    targetCustomer: "Gen-Z and millennial urban apartment residents",
    pricingPosition: 52,
    serviceDifferentiation: 76,
    strengths: "Fast picker-to-rider dispatch times and private-label cafe attach rate",
    weaknesses: "Heavy customer acquisition discounting in contested Tier-1 pin codes",
    publicExpansionInfo: "Private company; exact FY25 store count and unit margins are not disclosed in audited public filings.",
    supportingEvidence:
      "No audited public statutory filing URL available; positioning and city coverage reflect unverified market observations.",
    sourceUrl: "",
    publicationDate: "2026-12-13",
    lastVerifiedDate: "2026-12-13",
    verificationStatus: "UNVERIFIED HYPOTHESIS"
  },
  {
    id: "bigbasket",
    name: "BigBasket (BB Now)",
    companyProfile: "Private subsidiary within Tata Digital (Supermarket Grocery Supplies Pvt. Ltd.)",
    businessModel: "Hybrid scheduled slot + 20-minute BB Now express delivery",
    productCategories: ["Staples & pulses", "Fresho organic", "Meat & dairy", "Gourmet imports"],
    cityCoverage: {
      bengaluru: {
        status: "Not confirmed",
        evidence: "Standalone BB Now express store count not broken out in public filings",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      "delhi-ncr": {
        status: "Not confirmed",
        evidence: "Standalone BB Now express store count not broken out in public filings",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      mumbai: {
        status: "Not confirmed",
        evidence: "Standalone BB Now express store count not broken out in public filings",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      hyderabad: {
        status: "Unknown",
        evidence: "Express vs. slotted catchment split not publicly disclosed",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      pune: {
        status: "Unknown",
        evidence: "Express vs. slotted catchment split not publicly disclosed",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      chennai: {
        status: "Unknown",
        evidence: "Express vs. slotted catchment split not publicly disclosed",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      },
      ahmedabad: {
        status: "Not active",
        evidence: "Express 20-min BB Now service not confirmed in Ahmedabad",
        sourceUrl: "",
        verifiedDate: "2026-12-13"
      }
    },
    targetCustomer: "Planned family pantry shoppers & Tata Neu loyalty members",
    pricingPosition: 72,
    serviceDifferentiation: 60,
    strengths: "Farm-level cold chain and Fresho private-label staples assortment",
    weaknesses: "Lower impulse session frequency than pure-play 10-minute apps",
    publicExpansionInfo: "Standalone BB Now express dark-store financials are not broken out in public filings.",
    supportingEvidence:
      "No standalone public filing URL for BB Now segment metrics; recorded as unverified operational benchmark.",
    sourceUrl: "",
    publicationDate: "2026-12-13",
    lastVerifiedDate: "2026-12-13",
    verificationStatus: "UNVERIFIED HYPOTHESIS"
  }
];

export const BASELINE_EVIDENCE: DataPointRecord[] = [
  {
    id: "ev-mospi-mpce",
    metricName: "Urban Monthly Per Capita Consumption Expenditure (MPCE)",
    value: "6,996",
    unit: "INR / month",
    geographicScope: "Urban India",
    timePeriod: "Aug 2023 – Jul 2024 (HCES 2023-24)",
    sourceName: "Ministry of Statistics & Programme Implementation (MoSPI / PIB)",
    sourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088390",
    publicationDate: "2024-12-27",
    retrievalDate: "2026-12-13",
    supportingEvidence:
      "PIB Press Release PRID 2088390 (NSS Report No. 592): Nominal urban MPCE rose 8.3% from ₹6,459 (2022-23) to ₹6,996 (2023-24), with food items representing ~40% of urban consumption.",
    verificationStatus: "VERIFIED FACT",
    confidenceLevel: "High"
  },
  {
    id: "ev-blinkit-naov",
    metricName: "Quick Commerce Benchmark Net Average Order Value (Blinkit)",
    value: "528",
    unit: "INR / order",
    geographicScope: "India (1,301 Stores)",
    timePeriod: "FY 2024-25",
    sourceName: "Eternal Ltd. FY2024-25 Annual Report (NSE Filing)",
    sourceUrl: ETERNAL_AR_URL,
    publicationDate: "2025-07-24",
    retrievalDate: "2026-12-13",
    supportingEvidence:
      "Eternal Ltd. FY25 Annual Report p. 9: Blinkit reported Net AOV of ₹528 across 424 million orders and 10.2 million average monthly transacting customers.",
    verificationStatus: "VERIFIED FILING",
    confidenceLevel: "High"
  },
  {
    id: "ev-swiggy-reach",
    metricName: "Quick Commerce Geographic Footprint Benchmark (Instamart)",
    value: "124",
    unit: "Indian Cities",
    geographicScope: "Pan-India",
    timePeriod: "As of March 31, 2025",
    sourceName: "Swiggy Ltd. Annual Report FY 2024-25",
    sourceUrl: SWIGGY_AR_URL,
    publicationDate: "2025-07-25",
    retrievalDate: "2026-12-13",
    supportingEvidence:
      "Swiggy Annual Report FY25 p. 5: Swiggy Instamart scaled from 25 cities to 124 cities as of March 31, 2025.",
    verificationStatus: "VERIFIED FILING",
    confidenceLevel: "High"
  },
  {
    id: "ev-lease-assumption",
    metricName: "Dark-Store Micro-Fulfillment Lease Benchmarks (BLR ₹68 / BOM ₹96)",
    value: "52–96",
    unit: "INR / sq.ft / month",
    geographicScope: "Bengaluru, Hyderabad, Pune, Delhi NCR, Mumbai",
    timePeriod: "2025–26 Model Input",
    sourceName: "Management Real-Estate Assumption (Gated Broker Reports)",
    sourceUrl: "",
    publicationDate: "2026-12-13",
    retrievalDate: "2026-12-13",
    supportingEvidence:
      "Illustrative lease benchmarks used for city operating-cost scoring; requires direct local broker quotes before lease execution.",
    verificationStatus: "ASSUMPTION",
    confidenceLevel: "Low"
  },
  {
    id: "ev-demo-som",
    metricName: "FreshCart Serviceable Market Capture Rate",
    value: "7.0% – 13.0%",
    unit: "of SAM",
    geographicScope: "Target Metro Wards",
    timePeriod: "Months 1–12",
    sourceName: "FreshCart Management Case Assumption",
    sourceUrl: "",
    publicationDate: "2026-12-13",
    retrievalDate: "2026-12-13",
    supportingEvidence:
      "Scenario capture assumptions (Conservative 7%, Base 10%, Optimistic 13%) entered by analyst; unverified until ward pilot.",
    verificationStatus: "ASSUMPTION",
    confidenceLevel: "Low"
  }
];

export function createDefaultScenarios(): Record<ScenarioKey, ScenarioDefinition> {
  return {
    conservative: {
      id: "conservative",
      name: "Conservative",
      description: "Disciplined ward pilot assuming higher fulfillment cost and slower household adoption.",
      marketAssumptions: {
        relevantPopulation: 2500000,
        targetCustomerPct: 50,
        annualSpending: 18000,
        serviceableGeoPct: 35,
        achievableSharePct: 7,
        month12AdoptionPct: 65
      },
      cityEvaluationAssumptions: {
        costSensitivityNote: "Prioritizes low fixed-cost exposure and phased store rollout.",
        targetStoreCount: 3
      },
      unitEconomics: {
        aov: 470,
        grossMarginPct: 24,
        deliveryCostPerOrder: 35,
        packagingCostPerOrder: 10,
        paymentProcessingCostPerOrder: 8,
        otherVariableCostPerOrder: 6,
        monthlyFixedCosts: 1500000,
        expectedOrdersPerCustomer: 4.0,
        expectedActiveCustomers: 5200
      }
    },
    base: {
      id: "base",
      name: "Base",
      description: "Expected operating trajectory calibrated to benchmark ₹520 AOV and steady repeat frequency.",
      marketAssumptions: {
        relevantPopulation: 2500000,
        targetCustomerPct: 60,
        annualSpending: 20000,
        serviceableGeoPct: 40,
        achievableSharePct: 10,
        month12AdoptionPct: 80
      },
      cityEvaluationAssumptions: {
        costSensitivityNote: "Balances demand scale against dark-store rental efficiency.",
        targetStoreCount: 6
      },
      unitEconomics: {
        aov: 520,
        grossMarginPct: 26,
        deliveryCostPerOrder: 32,
        packagingCostPerOrder: 9,
        paymentProcessingCostPerOrder: 8,
        otherVariableCostPerOrder: 5,
        monthlyFixedCosts: 1400000,
        expectedOrdersPerCustomer: 4.5,
        expectedActiveCustomers: 6500
      }
    },
    optimistic: {
      id: "optimistic",
      name: "Optimistic",
      description: "Accelerated catchment density with higher organic basket mix and rider batching.",
      marketAssumptions: {
        relevantPopulation: 2500000,
        targetCustomerPct: 68,
        annualSpending: 23000,
        serviceableGeoPct: 45,
        achievableSharePct: 13,
        month12AdoptionPct: 95
      },
      cityEvaluationAssumptions: {
        costSensitivityNote: "Maximizes top-line capture in high-density affluent wards.",
        targetStoreCount: 10
      },
      unitEconomics: {
        aov: 580,
        grossMarginPct: 29,
        deliveryCostPerOrder: 28,
        packagingCostPerOrder: 9,
        paymentProcessingCostPerOrder: 8,
        otherVariableCostPerOrder: 5,
        monthlyFixedCosts: 1350000,
        expectedOrdersPerCustomer: 5.2,
        expectedActiveCustomers: 8000
      }
    }
  };
}

export function createDefaultCase(): BusinessCase {
  const scenarios = createDefaultScenarios();
  const weights: Record<CityDimensionKey, number> = {
    demand: 18,
    purchasingPower: 16,
    customerConcentration: 14,
    competitiveIntensity: 12,
    operatingCosts: 12,
    logisticsInfra: 12,
    marketAccessibility: 8,
    regulatoryOps: 8
  };
  const selectedCityIds = ["bengaluru", "delhi-ncr", "mumbai", "hyderabad", "pune"];

  return {
    id: "case-freshcart-001",
    companyName: "FreshCart",
    industry: "Quick Commerce",
    businessDescription:
      "Curated premium grocery and residue-free fresh produce delivery operating from compact urban dark stores.",
    productOrService: "FreshCart Express — 20-minute organic produce, dairy & artisanal essentials",
    targetSegment: "Affluent urban working households (NCCS A1/A2)",
    targetGeography: "India",
    selectedCityIds,
    investmentBudgetCr: 25,
    currency: "INR",
    planningHorizonMonths: 12,
    businessModel: "Dark-store hyperlocal B2C quick commerce",
    launchObjective: "Validate unit-profitable dark stores in #1 ranked Indian metro before multi-city scaling",
    activeScenario: "conservative",
    scenarios,
    cityWeights: weights,
    competitors: INITIAL_COMPETITORS,
    marketGaps: [
      "Certified residue-free farm produce & cold-pressed dairy subscriptions remain underserved by impulse-led 10-minute apps.",
      "Scheduled 30-minute evening family replenishment slots can reduce last-mile rider cost by ₹8–₹12 per order."
    ],
    customStrategy: {
      citiesCount: 2,
      storesPerCity: 4,
      capexPerStoreLakh: 65,
      monthlyFixedPerStoreLakh: 14,
      targetCustomersPerStore: 1600,
      cacMultiplier: 1.15
    },
    evidenceRecords: BASELINE_EVIDENCE,
    uploadedDocs: [],
    reports: [
      {
        id: "rep-conservative-v1",
        businessCaseId: "case-freshcart-001",
        scenarioId: "conservative",
        scenarioName: "Conservative",
        calculationVersion: CALCULATION_VERSION,
        version: "v1 · CONSERVATIVE",
        title: "FreshCart — Bengaluru Entry Brief (Conservative)",
        generatedAt: "2026-12-13T09:30:00.000Z",
        archived: false,
        topCity: "Bengaluru",
        topCityScore: 85.0,
        tamCr: 2250,
        samCr: 787.5,
        somCr: 55.1,
        contributionPerOrder: 53.8,
        breakEvenOrders: 27882,
        monthlyFixedCostsLakh: 15.0,
        assumptionSnapshot: {
          scenario: scenarios.conservative,
          cityWeights: weights,
          selectedCityIds,
          investmentBudgetCr: 25,
          planningHorizonMonths: 12
        },
        sourceReferences: [
          {
            label: "Urban MPCE (₹6,996/mo)",
            sourceName: "MoSPI / PIB PRID 2088390",
            sourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088390",
            date: "2024-12-27",
            status: "VERIFIED FACT"
          },
          {
            label: "Blinkit FY25 Net AOV (₹528)",
            sourceName: "Eternal Ltd. Annual Report FY2024-25",
            sourceUrl: ETERNAL_AR_URL,
            date: "2025-07-24",
            status: "VERIFIED FILING"
          }
        ]
      }
    ],
    narrativeMode: "deterministic",
    updatedAt: "2026-12-13T10:00:00.000Z"
  };
}