import { useState } from "react";
import { AlertTriangle, RotateCcw, ScanSearch, Volume2, VolumeX } from "lucide-react";
import { CameraCaptureBox } from "./CameraCaptureBox";
import { getLanguageOption } from "../data/indianLanguages";
import { SAMPLE_LEAF_PRESETS } from "../data/weatherAndTips";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type { AiStatusResponse, CropHealthAnalysis, CropProfile } from "../types/agri";

interface CropHealthModuleProps {
  selectedCrop: CropProfile;
  aiStatus: AiStatusResponse;
  languageCode: string;
}

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function imageUrlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  const mimeType = ACCEPTED_TYPES.has(blob.type) ? blob.type : "image/jpeg";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.split(",")[1] || "";
      resolve({ base64, mimeType });
    };
    reader.onerror = () => reject(new Error("Failed to read sample image."));
    reader.readAsDataURL(blob);
  });
}

export function CropHealthModule({
  selectedCrop,
  aiStatus,
  languageCode,
}: CropHealthModuleProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(
    SAMPLE_LEAF_PRESETS[1].id
  );
  const [previewUrl, setPreviewUrl] = useState<string>(SAMPLE_LEAF_PRESETS[1].imageUrl);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string>("image/jpeg");
  const [cropName, setCropName] = useState<string>(SAMPLE_LEAF_PRESETS[1].cropName);
  const [notes, setNotes] = useState<string>("");
  const [analysis, setAnalysis] = useState<CropHealthAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const handleCapturedOrUploaded = (base64: string, mimeType: string, dataUrl: string) => {
    setErrorMsg(null);
    setSelectedPresetId(null);
    setAnalysis(null);
    setUploadedBase64(base64);
    setUploadedMimeType(mimeType);
    setPreviewUrl(dataUrl);
    setCropName(selectedCrop.name);
  };

  const selectPreset = (presetId: string) => {
    const preset = SAMPLE_LEAF_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setPreviewUrl(preset.imageUrl);
    setUploadedBase64(null);
    setCropName(preset.cropName);
    setErrorMsg(null);
    setAnalysis(null);
  };

  const handleClear = () => {
    setSelectedPresetId(null);
    setPreviewUrl("");
    setUploadedBase64(null);
    setNotes("");
    setAnalysis(null);
    setErrorMsg(null);
    voice.stopSpeaking();
  };

  const runInspection = async () => {
    if (!previewUrl) {
      setErrorMsg("Capture or upload a leaf photo, or pick one of the 3 sample photos first.");
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);

    if (!aiStatus.geminiConfigured) {
      setTimeout(() => {
        const matchedPreset = SAMPLE_LEAF_PRESETS.find((p) => p.id === selectedPresetId);
        if (matchedPreset) {
          setAnalysis(matchedPreset.demoObservation);
        } else {
          setAnalysis(null);
          setErrorMsg(
            "Custom leaf photo analysis is inactive because live Gemini vision is not configured on this server. Select one of the 3 sample photos above to explore prototype outputs."
          );
        }
        setIsAnalyzing(false);
      }, 280);
      return;
    }

    try {
      let base64Payload = uploadedBase64;
      let mimeType = uploadedMimeType;

      if (!base64Payload && previewUrl) {
        const converted = await imageUrlToBase64(previewUrl);
        base64Payload = converted.base64;
        mimeType = converted.mimeType;
      }

      const response = await fetch("/api/ai/crop-health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Payload,
          mimeType,
          cropName: cropName.trim() || selectedCrop.name,
          notes: notes.trim(),
          targetLanguage: `${activeLang.name} (${activeLang.nativeName})`,
        }),
      });

      const data = (await response.json()) as {
        analysis?: Omit<CropHealthAnalysis, "sourceMode">;
        error?: string;
        code?: string;
      };

      if (!response.ok || !data.analysis) {
        if (data.code === "GEMINI_NOT_CONFIGURED") {
          const matchedPreset = SAMPLE_LEAF_PRESETS.find((p) => p.id === selectedPresetId);
          if (matchedPreset) {
            setAnalysis(matchedPreset.demoObservation);
          } else {
            setErrorMsg(
              "Live Gemini vision is not configured on the server for custom photos. Try a built-in sample photo instead."
            );
          }
        } else {
          setErrorMsg(data.error || "Unable to complete preliminary image inspection.");
        }
        setIsAnalyzing(false);
        return;
      }

      setAnalysis({
        ...data.analysis,
        sourceMode: "gemini",
      });
    } catch {
      setErrorMsg("Network error while sending the leaf photo for inspection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
        <div className="text-sm text-[#78350F]">
          <p className="font-semibold">
            Preliminary Crop-Health Prototype — Not a Confirmed Diagnosis
          </p>
          <p className="mt-1 text-xs leading-relaxed">
            {aiStatus.geminiConfigured
              ? `Capture a live leaf photo with your camera or upload an image for preliminary visual screening in ${activeLang.name}. Always verify with your nearest Agriculture Department or KVK before spraying.`
              : "Live vision AI is not active on this server. You can capture or preview photos and inspect the 3 labelled sample leaf presets below; custom photos are not simulated."}
          </p>
        </div>
      </div>

      {/* Built-In Sample Presets */}
      <div className="space-y-2.5">
        <p className="text-xs font-medium text-[#4F6356]">
          Test With Built-In Leaf Reference Samples
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_LEAF_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`text-left bg-white rounded-xl p-3 border transition-colors flex items-center gap-3 cursor-pointer ${
                  active ? "border-[#15803D] bg-[#F4FAF5]" : "border-[#E2E8E2] hover:border-[#9BB0A1]"
                }`}
              >
                <img
                  src={preset.imageUrl}
                  alt={preset.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-12 rounded-lg object-cover shrink-0 bg-[#EEF2EE]"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#14261C] truncate">{preset.title}</p>
                  <p className="text-[11px] text-[#4F6356] truncate">{preset.cropName}</p>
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
              Leaf Camera & Upload
            </h2>
            {previewUrl && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F6356] hover:text-[#14261C] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <CameraCaptureBox
            label="Leaf"
            onCaptureImage={handleCapturedOrUploaded}
            onError={(msg) => setErrorMsg(msg)}
          />

          {previewUrl ? (
            <div className="rounded-xl overflow-hidden border border-[#DCE5DC] bg-[#F4F7F4] aspect-[4/3]">
              <img
                src={previewUrl}
                alt="Selected leaf preview for preliminary inspection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="border border-dashed border-[#B7C7B9] rounded-xl p-8 text-center bg-[#FAFCFA] aspect-[4/3] flex flex-col items-center justify-center">
              <p className="text-sm font-semibold text-[#14261C]">No leaf photo selected</p>
              <p className="text-xs text-[#4F6356] mt-1">
                Use Take Leaf Photo, Upload Photo, or select a sample above.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Crop Name</span>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g., Tomato, Maize, Rice"
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">
                Field Symptoms Note (Optional)
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Spots started on lower leaves after 3 days of rain"
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => void runInspection()}
            disabled={isAnalyzing || !previewUrl}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ScanSearch className="w-4 h-4" />
            <span>
              {isAnalyzing ? "Inspecting Leaf Photo..." : "Run Preliminary Inspection"}
            </span>
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8E2] rounded-xl p-6 min-h-[380px] flex flex-col justify-between">
          {isAnalyzing ? (
            <div className="space-y-4 py-6">
              <div className="h-6 w-2/3 bg-[#F1F5F1] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#F1F5F1] rounded animate-pulse" />
              <div className="h-4 w-5/6 bg-[#F1F5F1] rounded animate-pulse" />
              <div className="h-24 w-full bg-[#F1F5F1] rounded animate-pulse mt-4" />
            </div>
          ) : errorMsg ? (
            <div className="my-auto p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] space-y-2">
              <p className="font-semibold">Inspection Notice</p>
              <p className="text-xs leading-relaxed">{errorMsg}</p>
            </div>
          ) : analysis ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#4F6356]">
                    {analysis.sourceMode === "gemini"
                      ? "Preliminary Gemini Visual Screening · Not a Confirmed Diagnosis"
                      : "Demo Sample Observation · Prototype Reference"}
                    {" · "}
                    {analysis.severityLevel}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#14261C] mt-1">
                    {analysis.observedCondition}
                  </h3>
                </div>

                {voice.ttsSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      const summary = `${analysis.observedCondition}. ${analysis.confidenceNote}. Next steps: ${analysis.recommendedNextSteps.join(". ")}`;
                      if (voice.isSpeaking) {
                        voice.stopSpeaking();
                      } else {
                        voice.speakText(summary);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#15803D] bg-[#EAF4ED] rounded-lg hover:bg-[#DCEEE2] cursor-pointer"
                  >
                    {voice.isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen Aloud</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="text-xs text-[#3D5245] leading-relaxed">{analysis.confidenceNote}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#EEF2EE]">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-[#14261C]">Observed Visual Signs</h4>
                  <ul className="space-y-1.5 text-xs text-[#3D5245] leading-relaxed">
                    {analysis.visualSigns.map((sign) => (
                      <li key={sign}>• {sign}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-[#15803D]">
                    Safe Next Field Steps
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#3D5245] leading-relaxed">
                    {analysis.recommendedNextSteps.map((step) => (
                      <li key={step}>• {step}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEF2EE] text-xs text-[#78350F] bg-[#FFFBEB] rounded-lg p-3">
                {analysis.disclaimer}
              </div>
            </div>
          ) : (
            <div className="my-auto text-center py-10 space-y-3">
              <ScanSearch className="w-8 h-8 text-[#4F6356] mx-auto" />
              <p className="font-display font-semibold text-[#14261C]">
                Ready for Preliminary Leaf Screening
              </p>
              <p className="text-xs text-[#4F6356] max-w-md mx-auto leading-relaxed">
                Capture a leaf photo with your camera, upload an image, or select a sample photo to
                view visual observations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
