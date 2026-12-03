import {
  ArrowRight,
  BookOpen,
  Building2,
  CloudRain,
  Droplets,
  Landmark,
  Layers,
  MessageSquare,
  ScanSearch,
  Sprout,
  Users,
} from "lucide-react";
import { CROP_REFERENCE_DATASET } from "../data/crops";
import { getLocalizedUi } from "../data/indianLanguages";
import { computeIrrigationPlan } from "../data/weatherAndTips";
import type {
  AiStatusResponse,
  CropInputParams,
  CropProfile,
  DemoWeatherRegion,
  ModuleId,
  RankedCropResult,
} from "../types/agri";

interface DashboardModuleProps {
  selectedCrop: CropProfile;
  onSelectCrop: (cropId: string) => void;
  fieldInput: CropInputParams;
  topRecommendation: RankedCropResult;
  weatherRegion: DemoWeatherRegion;
  aiStatus: AiStatusResponse;
  languageCode: string;
  onNavigate: (module: ModuleId) => void;
}

export function DashboardModule({
  selectedCrop,
  onSelectCrop,
  fieldInput,
  topRecommendation,
  weatherRegion,
  aiStatus,
  languageCode,
  onNavigate,
}: DashboardModuleProps) {
  const irrigationPlan = computeIrrigationPlan(
    selectedCrop,
    weatherRegion,
    fieldInput.soilType
  );

  const nearTermRain = weatherRegion.forecast
    .slice(0, 3)
    .reduce((sum, day) => sum + day.rainMm, 0);

  const localized = getLocalizedUi(languageCode);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="bg-white border border-[#E2E8E2] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#4F6356]">
            Field Overview · {fieldInput.location} · {fieldInput.season}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#14261C] text-balance">
            {localized.welcomeHeadline}
          </h2>
          <p className="text-sm text-[#3D5245] leading-relaxed">
            Currently tracking{" "}
            <strong className="font-semibold text-[#14261C]">{selectedCrop.name}</strong> on{" "}
            {fieldInput.soilType.toLowerCase()} soil. Capture soil or leaf photos, locate your
            nearest Agriculture Department, check schemes &amp; loans, or browse open farm work.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("soil")}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Capture Soil Photo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("departments")}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#14261C] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#EAF0EA] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Nearest Agri Dept</span>
          </button>
        </div>
      </section>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#4F6356]">Selected Crop</p>
            <p className="font-display text-xl font-bold text-[#14261C] mt-1">
              {selectedCrop.name}
            </p>
            <p className="text-xs text-[#3D5245] mt-1">
              {selectedCrop.category} · {selectedCrop.growthDurationDays}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EEF2EE] flex items-center justify-between text-xs">
            <span className="text-[#4F6356]">Water demand</span>
            <span className="font-semibold text-[#14261C]">{selectedCrop.waterDemand}</span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#4F6356]">Soil & Nutrients (Sample Field)</p>
            <p className="font-display text-xl font-bold text-[#14261C] mt-1">
              {fieldInput.soilType} · pH{" "}
              <span className="font-mono tabular-nums">{fieldInput.ph.toFixed(1)}</span>
            </p>
            <p className="font-mono text-xs text-[#3D5245] mt-1 tabular-nums">
              N {fieldInput.nitrogen} / P {fieldInput.phosphorus} / K {fieldInput.potassium} kg/ha
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EEF2EE] flex items-center justify-between text-xs">
            <span className="text-[#4F6356]">Top demo match</span>
            <button
              type="button"
              onClick={() => onNavigate("recommend")}
              className="font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              {topRecommendation.crop.name} ({topRecommendation.suitabilityScore}/100)
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#4F6356]">Demo Weather & Watering</p>
            <p className="font-display text-xl font-bold text-[#14261C] mt-1">
              <span className="font-mono tabular-nums">{weatherRegion.currentTempC}°C</span> ·{" "}
              {irrigationPlan.scheduleStatus}
            </p>
            <p className="text-xs text-[#3D5245] mt-1 tabular-nums">
              3-day demo rain: {nearTermRain} mm · Moisture {weatherRegion.soilMoisturePct}%
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EEF2EE] flex items-center justify-between text-xs">
            <span className="text-[#4F6356]">Next watering</span>
            <button
              type="button"
              onClick={() => onNavigate("weather")}
              className="font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              {irrigationPlan.frequencyLabel}
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#4F6356]">AI Voice & Schemes Hub</p>
            <p className="font-display text-xl font-bold text-[#14261C] mt-1">
              {aiStatus.configured ? "Gemini / Claude Ready" : "Demo Assistant"}
            </p>
            <p className="text-xs text-[#3D5245] mt-1">
              22 Indian languages + Voice + Schemes &amp; Labour
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EEF2EE] flex items-center justify-between text-xs">
            <span className="text-[#4F6356]">Explore hub</span>
            <button
              type="button"
              onClick={() => onNavigate("schemes")}
              className="font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Schemes &amp; Loans
            </button>
          </div>
        </div>
      </section>

      {/* Selected Crop Profile & All-Module Quick Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#14261C]">
                Selected Crop Profile
              </h3>
              <p className="text-xs text-[#4F6356] mt-0.5">
                Switch active crop to update irrigation guidance and AI context across modules
              </p>
            </div>
            <label className="block">
              <span className="sr-only">Select active farm crop</span>
              <select
                value={selectedCrop.id}
                onChange={(e) => onSelectCrop(e.target.value)}
                className="px-3 py-2 text-sm font-medium bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {CROP_REFERENCE_DATASET.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {crop.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-sm text-[#3D5245] leading-relaxed">{selectedCrop.summary}</p>

          <div className="space-y-3 pt-2">
            {[
              {
                label: "Nitrogen (N)",
                current: fieldInput.nitrogen,
                min: selectedCrop.nitrogenRange.min,
                max: selectedCrop.nitrogenRange.max,
                unit: "kg/ha",
                scaleMax: 160,
              },
              {
                label: "Phosphorus (P)",
                current: fieldInput.phosphorus,
                min: selectedCrop.phosphorusRange.min,
                max: selectedCrop.phosphorusRange.max,
                unit: "kg/ha",
                scaleMax: 100,
              },
              {
                label: "Potassium (K)",
                current: fieldInput.potassium,
                min: selectedCrop.potassiumRange.min,
                max: selectedCrop.potassiumRange.max,
                unit: "kg/ha",
                scaleMax: 120,
              },
              {
                label: "Soil pH",
                current: fieldInput.ph,
                min: selectedCrop.phRange.min,
                max: selectedCrop.phRange.max,
                unit: "",
                scaleMax: 9,
              },
            ].map((row) => {
              const inRange = row.current >= row.min && row.current <= row.max;
              const pct = Math.min(100, Math.max(4, Math.round((row.current / row.scaleMax) * 100)));
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#14261C]">{row.label}</span>
                    <span className="font-mono text-[#3D5245] tabular-nums">
                      Field: {row.current} {row.unit} · Target: {row.min}–{row.max} {row.unit} (
                      {inRange ? "In Range" : "Adjust"})
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EEF2EE] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        inRange ? "bg-[#15803D]" : "bg-[#D97706]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EEF2EE] text-xs">
            <div>
              <p className="text-[#4F6356]">Recommended Irrigation</p>
              <p className="font-medium text-[#14261C] mt-1">{selectedCrop.irrigationMethod}</p>
            </div>
            <div>
              <p className="text-[#4F6356]">Best Rotation Partner</p>
              <p className="font-medium text-[#14261C] mt-1">{selectedCrop.rotationPartner}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8E2] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#14261C]">
              Farmer Quick Actions
            </h3>
            <p className="text-xs text-[#4F6356] mt-0.5">
              One-tap access to every AgriSage AI tool
            </p>

            <ul className="mt-4 divide-y divide-[#EEF2EE] text-sm">
              <li className="py-3 flex items-start gap-3">
                <Droplets className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#14261C]">
                    Watering Window: {irrigationPlan.recommendedWindow}
                  </p>
                  <p className="text-xs text-[#4F6356] mt-0.5">
                    {irrigationPlan.depthGuidanceMm} · {irrigationPlan.frequencyLabel}
                  </p>
                </div>
              </li>
              <li className="py-3 flex items-start gap-3">
                <Sprout className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#14261C]">
                    Top Alternative: {topRecommendation.crop.name}
                  </p>
                  <p className="text-xs text-[#4F6356] mt-0.5">{topRecommendation.explanation}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("soil")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Soil Photo Rate</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("health")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <ScanSearch className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Leaf Camera</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("departments")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Nearest Agri Dept</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("schemes")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <Landmark className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Schemes & Loans</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("labour")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Labour Work</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Voice & AI Chat</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("weather")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <CloudRain className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Weather Plan</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("tips")}
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:bg-[#EEF3EE] cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Farming Tips</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
