import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, RotateCcw, Sprout } from "lucide-react";
import {
  DEFAULT_FIELD_INPUT,
  SAMPLE_FIELD_SCENARIOS,
  SEASON_TYPES,
  SOIL_TYPES,
} from "../data/crops";
import type { CropInputParams, CropProfile, RankedCropResult } from "../types/agri";

interface CropRecommendationModuleProps {
  fieldInput: CropInputParams;
  onUpdateFieldInput: (nextInput: CropInputParams) => void;
  rankedResults: RankedCropResult[];
  selectedCrop: CropProfile;
  onSelectCrop: (cropId: string) => void;
}

interface ValidationErrors {
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
  ph?: string;
  temperature?: string;
  humidity?: string;
  rainfall?: string;
  location?: string;
}

function validateInput(values: CropInputParams): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!Number.isFinite(values.nitrogen) || values.nitrogen < 0 || values.nitrogen > 300) {
    errors.nitrogen = "Enter nitrogen between 0 and 300 kg/ha.";
  }
  if (!Number.isFinite(values.phosphorus) || values.phosphorus < 0 || values.phosphorus > 250) {
    errors.phosphorus = "Enter phosphorus between 0 and 250 kg/ha.";
  }
  if (!Number.isFinite(values.potassium) || values.potassium < 0 || values.potassium > 300) {
    errors.potassium = "Enter potassium between 0 and 300 kg/ha.";
  }
  if (!Number.isFinite(values.ph) || values.ph < 3.5 || values.ph > 9.5) {
    errors.ph = "Soil pH must be between 3.5 and 9.5.";
  }
  if (!Number.isFinite(values.temperature) || values.temperature < -5 || values.temperature > 55) {
    errors.temperature = "Temperature must be between -5°C and 55°C.";
  }
  if (!Number.isFinite(values.humidity) || values.humidity < 5 || values.humidity > 100) {
    errors.humidity = "Humidity must be between 5% and 100%.";
  }
  if (!Number.isFinite(values.rainfall) || values.rainfall < 0 || values.rainfall > 600) {
    errors.rainfall = "Rainfall must be between 0 and 600 mm.";
  }
  if (!values.location.trim()) {
    errors.location = "Enter a region or village name.";
  }
  return errors;
}

export function CropRecommendationModule({
  fieldInput,
  onUpdateFieldInput,
  rankedResults,
  selectedCrop,
  onSelectCrop,
}: CropRecommendationModuleProps) {
  const [draft, setDraft] = useState<CropInputParams>(fieldInput);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [filterTier, setFilterTier] = useState<"all" | "Strong Fit" | "Moderate Fit">("all");

  const handleNumberChange = (field: keyof CropInputParams, raw: string) => {
    const parsed = raw === "" ? NaN : Number(raw);
    setDraft((prev) => ({ ...prev, [field]: parsed }));
  };

  const applyScenario = (scenarioParams: CropInputParams) => {
    setDraft(scenarioParams);
    setErrors({});
    onUpdateFieldInput(scenarioParams);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInput(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsEvaluating(true);
    setTimeout(() => {
      onUpdateFieldInput({ ...draft, location: draft.location.trim() });
      setIsEvaluating(false);
    }, 220);
  };

  const handleReset = () => {
    applyScenario(DEFAULT_FIELD_INPUT);
    setFilterTier("all");
  };

  const visibleResults =
    filterTier === "all"
      ? rankedResults
      : rankedResults.filter((item) => item.tierLabel === filterTier);

  return (
    <div className="space-y-8">
      {/* Honest Demo Dataset Notice */}
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#15803D]">
            Demo Recommendation Dataset · Rule-Based Scoring
          </p>
          <p className="text-sm text-[#3D5245] mt-1">
            Rankings below compare your inputs against textbook agronomic ranges across 8 crops
            (Rice, Wheat, Maize, Cotton, Sugarcane, Tomato, Potato, Pulses). No external ML
            accuracy is claimed.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#3D5245] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#E9EFE9] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample</span>
        </button>
      </div>

      {/* Quick Scenario Presets */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#4F6356]">Load Sample Field Conditions</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_FIELD_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              onClick={() => applyScenario(scenario.params)}
              className="px-3.5 py-2 text-xs font-medium text-[#14261C] bg-white border border-[#DCE5DC] rounded-lg hover:border-[#15803D] hover:text-[#15803D] transition-colors cursor-pointer"
            >
              {scenario.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Parameter Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#14261C]">
              Soil & Climate Inputs
            </h2>
            <p className="text-xs text-[#4F6356] mt-0.5">
              Adjust any measurement and recalculate crop rankings
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Soil Type</span>
              <select
                value={draft.soilType}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    soilType: e.target.value as CropInputParams["soilType"],
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {SOIL_TYPES.map((soil) => (
                  <option key={soil} value={soil}>
                    {soil}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Growing Season</span>
              <select
                value={draft.season}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    season: e.target.value as CropInputParams["season"],
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {SEASON_TYPES.map((season) => (
                  <option key={season} value={season}>
                    {season}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#14261C]">Location / District</span>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
              placeholder="e.g., Central Plains"
              className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            {errors.location && (
              <p className="text-xs text-[#B91C1C] flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.location}</span>
              </p>
            )}
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Nitrogen (kg/ha)</span>
              <input
                type="number"
                value={Number.isNaN(draft.nitrogen) ? "" : draft.nitrogen}
                onChange={(e) => handleNumberChange("nitrogen", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.nitrogen && <p className="text-xs text-[#B91C1C]">{errors.nitrogen}</p>}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Phosphorus (kg/ha)</span>
              <input
                type="number"
                value={Number.isNaN(draft.phosphorus) ? "" : draft.phosphorus}
                onChange={(e) => handleNumberChange("phosphorus", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.phosphorus && <p className="text-xs text-[#B91C1C]">{errors.phosphorus}</p>}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Potassium (kg/ha)</span>
              <input
                type="number"
                value={Number.isNaN(draft.potassium) ? "" : draft.potassium}
                onChange={(e) => handleNumberChange("potassium", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.potassium && <p className="text-xs text-[#B91C1C]">{errors.potassium}</p>}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Soil pH</span>
              <input
                type="number"
                step="0.1"
                value={Number.isNaN(draft.ph) ? "" : draft.ph}
                onChange={(e) => handleNumberChange("ph", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.ph && <p className="text-xs text-[#B91C1C]">{errors.ph}</p>}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Temperature (°C)</span>
              <input
                type="number"
                step="0.5"
                value={Number.isNaN(draft.temperature) ? "" : draft.temperature}
                onChange={(e) => handleNumberChange("temperature", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.temperature && (
                <p className="text-xs text-[#B91C1C]">{errors.temperature}</p>
              )}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Humidity (%)</span>
              <input
                type="number"
                value={Number.isNaN(draft.humidity) ? "" : draft.humidity}
                onChange={(e) => handleNumberChange("humidity", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {errors.humidity && <p className="text-xs text-[#B91C1C]">{errors.humidity}</p>}
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#14261C]">
              Seasonal / Monthly Rainfall (mm)
            </span>
            <input
              type="number"
              value={Number.isNaN(draft.rainfall) ? "" : draft.rainfall}
              onChange={(e) => handleNumberChange("rainfall", e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            {errors.rainfall && <p className="text-xs text-[#B91C1C]">{errors.rainfall}</p>}
          </label>

          <button
            type="submit"
            disabled={isEvaluating}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isEvaluating ? "Scoring Crops..." : "Calculate Ranked Recommendations"}
          </button>
        </form>

        {/* Ranked Output Panel */}
        <div className="lg:col-span-7 space-y-5">
          {/* Score Comparison Chart */}
          <div className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#14261C]">
                  Crop Suitability Comparison
                </h3>
                <p className="text-xs text-[#4F6356]">
                  Relative fit score out of 100 based on current inputs
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F1F5F1] rounded-lg self-start">
                {(["all", "Strong Fit", "Moderate Fit"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterTier(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      filterTier === tab
                        ? "bg-white text-[#14261C] shadow-sm"
                        : "text-[#4F6356] hover:text-[#14261C]"
                    }`}
                  >
                    {tab === "all" ? "All (8)" : tab}
                  </button>
                ))}
              </div>
            </div>

            {isEvaluating ? (
              <div className="space-y-3 py-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-7 bg-[#F1F5F1] rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {rankedResults.map((result) => (
                  <div key={result.crop.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-4 sm:col-span-3 font-medium text-[#14261C] truncate">
                      {result.crop.name}
                    </span>
                    <div className="col-span-6 sm:col-span-7 h-2.5 bg-[#EEF2EE] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          result.tierLabel === "Strong Fit"
                            ? "bg-[#15803D]"
                            : result.tierLabel === "Moderate Fit"
                              ? "bg-[#D97706]"
                              : "bg-[#94A3B8]"
                        }`}
                        style={{ width: `${result.suitabilityScore}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono font-semibold text-[#14261C] tabular-nums">
                      {result.suitabilityScore}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detailed Ranked Cards */}
          {visibleResults.length === 0 ? (
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-8 text-center space-y-3">
              <Sprout className="w-8 h-8 text-[#4F6356] mx-auto" />
              <p className="font-display font-semibold text-[#14261C]">
                No crops match this filter tier
              </p>
              <p className="text-xs text-[#4F6356]">
                Switch back to All (8) to review all ranked crops and adjustment cautions.
              </p>
              <button
                type="button"
                onClick={() => setFilterTier("all")}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
              >
                Show All Crops
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleResults.map((item, idx) => {
                const isSelected = selectedCrop.id === item.crop.id;
                return (
                  <article
                    key={item.crop.id}
                    className={`bg-white rounded-xl p-6 border transition-colors ${
                      isSelected ? "border-[#15803D]" : "border-[#E2E8E2]"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#4F6356]">
                          Rank #{idx + 1} · {item.crop.category} · {item.tierLabel}
                        </p>
                        <h4 className="font-display text-xl font-bold text-[#14261C] mt-1">
                          {item.crop.name}
                        </h4>
                        <p className="text-sm text-[#3D5245] mt-1">{item.explanation}</p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <p className="font-mono text-2xl font-bold text-[#14261C] tabular-nums">
                          {item.suitabilityScore}
                          <span className="text-xs font-normal text-[#4F6356]">/100</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectCrop(item.crop.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#EAF4ED] text-[#15803D]"
                              : "bg-[#15803D] text-white hover:bg-[#166534]"
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{isSelected ? "Active Farm Crop" : "Select Crop"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-[#EEF2EE] text-xs">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#15803D]">Why it fits</p>
                        {item.strengths.length > 0 ? (
                          <ul className="space-y-1 text-[#3D5245]">
                            {item.strengths.map((s) => (
                              <li key={s}>• {s}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#4F6356]">No parameters inside optimal band.</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#B45309]">Points to check</p>
                        {item.cautions.length > 0 ? (
                          <ul className="space-y-1 text-[#3D5245]">
                            {item.cautions.map((c) => (
                              <li key={c}>• {c}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#4F6356]">
                            All primary soil and climate indicators align well.
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
