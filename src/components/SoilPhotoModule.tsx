import { useState } from "react";
import { AlertTriangle, Building2, Layers, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { CameraCaptureBox } from "./CameraCaptureBox";
import { getLanguageOption } from "../data/indianLanguages";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type { AiStatusResponse, ModuleId, SoilType, SoilVisualAnalysis } from "../types/agri";

interface SoilPhotoModuleProps {
  aiStatus: AiStatusResponse;
  languageCode: string;
  locationLabel: string;
  onApplySoilType: (soilType: SoilType) => void;
  onNavigate: (module: ModuleId) => void;
}

interface SoilSamplePreset {
  id: string;
  title: string;
  swatchGradient: string;
  matchedSoilType: SoilType;
  demoAnalysis: SoilVisualAnalysis;
}

const DEMO_SOIL_PRESETS: SoilSamplePreset[] = [
  {
    id: "soil-dark-loam",
    title: "Dark Moist Loamy Topsoil (Demo Sample)",
    swatchGradient: "from-[#4B3621] via-[#3A2817] to-[#5B432A]",
    matchedSoilType: "Loamy",
    demoAnalysis: {
      apparentSoilType: "Loamy / Rich Organic Topsoil (Demo Sample)",
      visualSoilRate: 82,
      ratingBand: "Good Visual Soil Structure",
      moistureImpression: "Balanced crumbly moisture without surface crusting",
      organicMatterCue: "Dark brown humus-rich tint suggesting healthy organic matter",
      visualObservations: [
        "Crumbly granular aggregates allow easy root penetration and drainage.",
        "Dark coloration indicates steady organic residue or compost incorporation.",
        "No visible white salt crusting or heavy waterlogging compaction.",
      ],
      recommendedActions: [
        "Submit a 500 g composite sample to your nearest Soil Testing Lab for exact N-P-K and pH.",
        "Maintain organic matter by mulching crop residue rather than burning stubble.",
        "Apply basal fertilizer only after Soil Health Card verification.",
      ],
      disclaimer:
        "Demo visual reference only — camera images cannot measure exact chemical N-P-K or soil pH.",
      sourceMode: "demo",
    },
  },
  {
    id: "soil-black-cotton",
    title: "Deep Black Clay / Cotton Soil (Demo Sample)",
    swatchGradient: "from-[#2A2927] via-[#1F1E1C] to-[#3A3834]",
    matchedSoilType: "Black Cotton",
    demoAnalysis: {
      apparentSoilType: "Black Cotton / Vertisol Clay (Demo Sample)",
      visualSoilRate: 71,
      ratingBand: "Moderate Visual Rating · High Water Retention",
      moistureImpression: "Dense clay matrix; tends to swell when wet and crack when dry",
      organicMatterCue: "Dark mineral clay color with high moisture-holding capacity",
      visualObservations: [
        "Fine clay particles retain moisture well for cotton, soybean, and pulses.",
        "Surface shrinkage cracks form quickly during hot dry intervals.",
        "Risk of temporary waterlogging during heavy monsoon downpours.",
      ],
      recommendedActions: [
        "Use broad-bed and furrow drainage during heavy Kharif rains.",
        "Add farmyard manure or green manure to loosen surface tilth.",
        "Confirm soil pH and micronutrient zinc/boron levels at your nearest KVK lab.",
      ],
      disclaimer:
        "Demo visual reference only — camera images cannot measure exact chemical N-P-K or soil pH.",
      sourceMode: "demo",
    },
  },
  {
    id: "soil-pale-sandy",
    title: "Dry Pale Sandy / Low-Humus Soil (Demo Sample)",
    swatchGradient: "from-[#C4A47C] via-[#B59268] to-[#D4B892]",
    matchedSoilType: "Sandy",
    demoAnalysis: {
      apparentSoilType: "Sandy / Coarse Light Soil (Demo Sample)",
      visualSoilRate: 54,
      ratingBand: "Needs Organic Matter & Mulch Support",
      moistureImpression: "Fast-draining dry surface; low water-holding retention",
      organicMatterCue: "Light tan mineral tint indicating low visible humus",
      visualObservations: [
        "Loose coarse grains warm quickly and drain water rapidly.",
        "Light color suggests lower organic carbon and mobile nutrient retention.",
        "High risk of rapid nitrogen leaching after heavy irrigation.",
      ],
      recommendedActions: [
        "Incorporate compost, vermicompost, or FYM before sowing to boost water retention.",
        "Split nitrogen applications into smaller frequent doses or use drip fertigation.",
        "Keep soil covered with organic straw mulch and verify pH at a local soil lab.",
      ],
      disclaimer:
        "Demo visual reference only — camera images cannot measure exact chemical N-P-K or soil pH.",
      sourceMode: "demo",
    },
  },
];

export function SoilPhotoModule({
  aiStatus,
  languageCode,
  locationLabel,
  onApplySoilType,
  onNavigate,
}: SoilPhotoModuleProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(DEMO_SOIL_PRESETS[0].id);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const [capturedMimeType, setCapturedMimeType] = useState<string>("image/jpeg");
  const [analysis, setAnalysis] = useState<SoilVisualAnalysis | null>(
    DEMO_SOIL_PRESETS[0].demoAnalysis
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const handleCaptureOrUpload = (base64: string, mimeType: string, dataUrl: string) => {
    setErrorMsg(null);
    setSelectedPresetId(null);
    setAnalysis(null);
    setCapturedBase64(base64);
    setCapturedMimeType(mimeType);
    setPreviewUrl(dataUrl);
  };

  const selectPreset = (preset: SoilSamplePreset) => {
    setSelectedPresetId(preset.id);
    setPreviewUrl(null);
    setCapturedBase64(null);
    setErrorMsg(null);
    setAnalysis(preset.demoAnalysis);
  };

  const handleReset = () => {
    setSelectedPresetId(null);
    setPreviewUrl(null);
    setCapturedBase64(null);
    setAnalysis(null);
    setErrorMsg(null);
    voice.stopSpeaking();
  };

  const calculateSoilRate = async () => {
    if (!capturedBase64 && selectedPresetId) {
      const preset = DEMO_SOIL_PRESETS.find((p) => p.id === selectedPresetId);
      if (preset) {
        setAnalysis(preset.demoAnalysis);
      }
      return;
    }

    if (!capturedBase64) {
      setErrorMsg("Capture or upload a soil photo first, or select a demo soil sample above.");
      return;
    }

    if (!aiStatus.geminiConfigured) {
      setErrorMsg(
        "Custom soil photo rating requires server-side Gemini vision configuration. Select one of the 3 Demo Soil Samples above to explore prototype ratings without an API key."
      );
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/ai/soil-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: capturedBase64,
          mimeType: capturedMimeType,
          locationNote: locationLabel,
          targetLanguage: `${activeLang.name} (${activeLang.nativeName})`,
        }),
      });

      const data = (await response.json()) as {
        analysis?: Omit<SoilVisualAnalysis, "sourceMode">;
        error?: string;
      };

      if (!response.ok || !data.analysis) {
        setErrorMsg(data.error || "Could not analyze soil photo right now.");
      } else {
        setAnalysis({ ...data.analysis, sourceMode: "gemini" });
      }
    } catch {
      setErrorMsg("Network error reaching the soil photo analysis endpoint.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const inferMatchingSoilType = (apparent: string): SoilType => {
    const lower = apparent.toLowerCase();
    if (lower.includes("black")) return "Black Cotton";
    if (lower.includes("clay")) return "Clay";
    if (lower.includes("sandy")) return "Sandy";
    if (lower.includes("red") || lower.includes("laterite")) return "Red Laterite";
    if (lower.includes("alluvial")) return "Alluvial";
    return "Loamy";
  };

  const activePreset = DEMO_SOIL_PRESETS.find((p) => p.id === selectedPresetId) ?? null;

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
        <div className="text-sm text-[#78350F]">
          <p className="font-semibold">
            Soil Photo Rate Estimator — Preliminary Visual Check Only
          </p>
          <p className="mt-1 text-xs leading-relaxed">
            A camera photo helps observe surface tilth, moisture, and organic color cues, but cannot
            measure exact chemical Nitrogen, Phosphorus, Potassium, or pH. Always verify with a
            Soil Health Card laboratory test at your nearest Agriculture Department.
          </p>
        </div>
      </div>

      {/* Demo Soil Reference Samples */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#4F6356]">
          Compare With Demo Soil Reference Swatches (No API Key Needed)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DEMO_SOIL_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id && !previewUrl;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset)}
                className={`text-left bg-white rounded-xl p-3 border flex items-center gap-3 transition-colors cursor-pointer ${
                  active ? "border-[#15803D] bg-[#F4FAF5]" : "border-[#E2E8E2] hover:border-[#9BB0A1]"
                }`}
              >
                <div
                  className={`w-14 h-12 rounded-lg bg-gradient-to-br ${preset.swatchGradient} shrink-0 border border-black/10`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#14261C] truncate">{preset.title}</p>
                  <p className="text-[11px] font-mono text-[#4F6356] tabular-nums">
                    Demo Rate: {preset.demoAnalysis.visualSoilRate}/100
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#14261C]">
              Capture Field Soil Photo
            </h2>
            {(previewUrl || selectedPresetId) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F6356] hover:text-[#14261C] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <CameraCaptureBox
            label="Soil"
            onCaptureImage={handleCaptureOrUpload}
            onError={(msg) => setErrorMsg(msg)}
          />

          {previewUrl ? (
            <div className="rounded-xl overflow-hidden border border-[#DCE5DC] aspect-[4/3] bg-[#F4F7F4]">
              <img
                src={previewUrl}
                alt="Captured soil sample preview"
                className="w-full h-full object-cover"
              />
            </div>
          ) : activePreset ? (
            <div
              className={`rounded-xl border border-[#DCE5DC] aspect-[4/3] bg-gradient-to-br ${activePreset.swatchGradient} p-6 flex flex-col justify-end text-white`}
            >
              <p className="text-xs opacity-85">Demo Soil Swatch Preview</p>
              <p className="font-display text-base font-semibold mt-0.5">{activePreset.title}</p>
            </div>
          ) : (
            <div className="border border-dashed border-[#B7C7B9] rounded-xl p-8 text-center bg-[#FAFCFA] aspect-[4/3] flex flex-col items-center justify-center">
              <Layers className="w-7 h-7 text-[#4F6356] mb-2" />
              <p className="text-sm font-semibold text-[#14261C]">No soil photo captured yet</p>
              <p className="text-xs text-[#4F6356] mt-1">
                Point your camera at freshly turned topsoil in daylight for best clarity.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => void calculateSoilRate()}
            disabled={isAnalyzing || (!previewUrl && !selectedPresetId)}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isAnalyzing ? "Evaluating Soil Photo..." : "Calculate Visual Soil Rate"}
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8E2] rounded-xl p-6 min-h-[380px] space-y-5">
          {isAnalyzing ? (
            <div className="space-y-4 py-6">
              <div className="h-7 w-1/2 bg-[#F1F5F1] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F1] rounded animate-pulse" />
              <div className="h-28 w-full bg-[#F1F5F1] rounded animate-pulse" />
            </div>
          ) : errorMsg ? (
            <div className="p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] space-y-2">
              <p className="font-semibold">Soil Photo Notice</p>
              <p className="text-xs leading-relaxed">{errorMsg}</p>
            </div>
          ) : analysis ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#4F6356]">
                    {analysis.sourceMode === "gemini"
                      ? "Gemini Visual Soil Rating · Preliminary Estimate"
                      : "Demo Soil Reference Rating"}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#14261C] mt-1">
                    {analysis.apparentSoilType}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-mono text-3xl font-bold text-[#15803D] tabular-nums">
                      {analysis.visualSoilRate}
                      <span className="text-sm font-normal text-[#4F6356]">/100</span>
                    </p>
                    <p className="text-[11px] text-[#4F6356]">{analysis.ratingBand}</p>
                  </div>

                  {voice.ttsSupported && (
                    <button
                      type="button"
                      onClick={() => {
                        const text = `Visual soil rating ${analysis.visualSoilRate} out of 100 for ${analysis.apparentSoilType}. ${analysis.moistureImpression}. Recommended actions: ${analysis.recommendedActions.join(". ")}`;
                        if (voice.isSpeaking) voice.stopSpeaking();
                        else voice.speakText(text);
                      }}
                      className="p-2 rounded-lg bg-[#EAF4ED] text-[#15803D] hover:bg-[#DCEEE2] cursor-pointer"
                      aria-label="Listen to soil rating"
                    >
                      {voice.isSpeaking ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="h-2.5 w-full bg-[#EEF2EE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#15803D] rounded-full transition-all"
                  style={{ width: `${analysis.visualSoilRate}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F8FAF8] border border-[#E2E8E2] rounded-lg p-4">
                <div>
                  <p className="text-[#4F6356]">Moisture Impression</p>
                  <p className="font-medium text-[#14261C] mt-1">{analysis.moistureImpression}</p>
                </div>
                <div>
                  <p className="text-[#4F6356]">Organic Matter Cue</p>
                  <p className="font-medium text-[#14261C] mt-1">{analysis.organicMatterCue}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="space-y-2">
                  <h4 className="font-semibold text-[#14261C]">Visual Observations</h4>
                  <ul className="space-y-1.5 text-[#3D5245] leading-relaxed">
                    {analysis.visualObservations.map((obs) => (
                      <li key={obs}>• {obs}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-[#15803D]">Recommended Next Actions</h4>
                  <ul className="space-y-1.5 text-[#3D5245] leading-relaxed">
                    {analysis.recommendedActions.map((act) => (
                      <li key={act}>• {act}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#EEF2EE]">
                <button
                  type="button"
                  onClick={() => {
                    const matched = inferMatchingSoilType(analysis.apparentSoilType);
                    onApplySoilType(matched);
                    onNavigate("recommend");
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
                >
                  Use Soil Type in Crop Advisor
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("departments")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#14261C] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#E9EFE9] cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Find Nearest Soil Testing Lab</span>
                </button>
              </div>

              <p className="text-xs text-[#78350F] bg-[#FFFBEB] rounded-lg p-3">
                {analysis.disclaimer}
              </p>
            </>
          ) : (
            <div className="py-12 text-center space-y-2">
              <p className="font-display font-semibold text-[#14261C]">
                Ready to Evaluate Soil Appearance
              </p>
              <p className="text-xs text-[#4F6356]">
                Take a soil photo or choose a demo soil swatch to calculate a visual soil rate.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
