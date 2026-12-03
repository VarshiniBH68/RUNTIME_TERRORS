export type ModuleId =
  | "landing"
  | "dashboard"
  | "recommend"
  | "soil"
  | "assistant"
  | "health"
  | "weather"
  | "departments"
  | "schemes"
  | "labour"
  | "tips"
  | "about";

export type SoilType =
  | "Loamy"
  | "Clay"
  | "Sandy"
  | "Alluvial"
  | "Black Cotton"
  | "Red Laterite";

export type SeasonType =
  | "Kharif (Monsoon)"
  | "Rabi (Winter)"
  | "Zaid (Summer)"
  | "Year-Round";

export interface IndianLanguageOption {
  code: string;
  name: string;
  nativeName: string;
  speechLocale: string;
  isScheduledIndian: boolean;
}

export interface CropInputParams {
  soilType: SoilType;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  location: string;
  season: SeasonType;
}

export interface RangePair {
  min: number;
  max: number;
}

export interface CropProfile {
  id: string;
  name: string;
  category: string;
  suitableSoils: SoilType[];
  suitableSeasons: SeasonType[];
  nitrogenRange: RangePair;
  phosphorusRange: RangePair;
  potassiumRange: RangePair;
  phRange: RangePair;
  tempRange: RangePair;
  humidityRange: RangePair;
  rainfallRange: RangePair;
  waterDemand: "Low" | "Moderate" | "High";
  growthDurationDays: string;
  irrigationMethod: string;
  rotationPartner: string;
  summary: string;
}

export interface FactorScoreBreakdown {
  soilMatch: number;
  seasonMatch: number;
  nutrientFit: number;
  phFit: number;
  climateFit: number;
}

export interface RankedCropResult {
  crop: CropProfile;
  suitabilityScore: number;
  tierLabel: "Strong Fit" | "Moderate Fit" | "Low Fit";
  factorScores: FactorScoreBreakdown;
  strengths: string[];
  cautions: string[];
  explanation: string;
}

export type AiProviderChoice = "auto" | "gemini" | "claude";

export interface AiStatusResponse {
  configured: boolean;
  geminiConfigured: boolean;
  claudeConfigured: boolean;
  mode: "gemini" | "claude" | "demo";
  model: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sourceMode: "gemini" | "claude" | "demo";
}

export interface CropHealthAnalysis {
  observedCondition: string;
  severityLevel: string;
  confidenceNote: string;
  visualSigns: string[];
  recommendedNextSteps: string[];
  disclaimer: string;
  sourceMode: "gemini" | "demo";
}

export interface SampleLeafPreset {
  id: string;
  title: string;
  cropName: string;
  imageUrl: string;
  shortNote: string;
  demoObservation: CropHealthAnalysis;
}

export interface SoilVisualAnalysis {
  apparentSoilType: string;
  visualSoilRate: number;
  ratingBand: string;
  moistureImpression: string;
  organicMatterCue: string;
  visualObservations: string[];
  recommendedActions: string[];
  disclaimer: string;
  sourceMode: "gemini" | "demo";
}

export interface DailyForecast {
  day: string;
  condition: string;
  tempMaxC: number;
  tempMinC: number;
  rainMm: number;
  humidityPct: number;
  windKmh: number;
}

export interface DemoWeatherRegion {
  id: string;
  regionName: string;
  climateZone: string;
  currentTempC: number;
  humidityPct: number;
  windKmh: number;
  soilMoisturePct: number;
  evapotranspirationMmDay: number;
  weeklyRainfallMm: number;
  forecast: DailyForecast[];
}

export interface IrrigationGuidance {
  scheduleStatus: "Irrigate Soon" | "Normal Schedule" | "Hold Irrigation";
  recommendedWindow: string;
  frequencyLabel: string;
  depthGuidanceMm: string;
  rationale: string[];
  waterSavingActions: string[];
}

export interface FarmingTip {
  id: string;
  title: string;
  category: "Soil Care" | "Water Saving" | "Pest & Disease" | "Seasonal Planning";
  seasonTag: SeasonType | "All Seasons";
  effortLevel: "Low Cost" | "Moderate Setup";
  summary: string;
  steps: string[];
}

export interface AgriDepartmentRecord {
  id: string;
  officeName: string;
  officeType: "Krishi Vigyan Kendra (KVK)" | "State Agriculture Office" | "Soil Testing Lab";
  state: string;
  district: string;
  address: string;
  helpline: string;
  lat: number;
  lng: number;
  services: string[];
}

export interface SchemeItem {
  id: string;
  name: string;
  level: "National Scheme" | "Farmer-Added Note";
  benefitSummary: string;
  eligibility: string;
  howToApply: string;
}

export interface LoanProgram {
  id: string;
  name: string;
  providerType: string;
  typicalInterestNote: string;
  maxLimitNote: string;
  purpose: string;
  documentsNeeded: string[];
}

export interface BiotechInfoItem {
  id: string;
  title: string;
  focusArea: "Seed Genetics" | "Bio-Inputs" | "Diagnostics & Tech";
  farmerBenefit: string;
  usageGuidance: string;
}

export interface FarmWorkPosting {
  id: string;
  title: string;
  taskCategory: "Sowing" | "Harvesting" | "Weeding" | "Irrigation Setup" | "Grading & Packing";
  location: string;
  district: string;
  dateWindow: string;
  workersNeeded: number;
  wageOrExchangeNote: string;
  postedBy: string;
  status: "Open" | "Filled";
  applicants: string[];
}

export interface LabourWorkerProfile {
  id: string;
  fullName: string;
  villageOrDistrict: string;
  skills: string[];
  availability: string;
  phoneNote: string;
}
