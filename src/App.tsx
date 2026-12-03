import { useEffect, useMemo, useState } from "react";
import { AboutModule } from "./components/AboutModule";
import { AgriDepartmentModule } from "./components/AgriDepartmentModule";
import { AiAssistantModule } from "./components/AiAssistantModule";
import { AppShell } from "./components/AppShell";
import { CropHealthModule } from "./components/CropHealthModule";
import { CropRecommendationModule } from "./components/CropRecommendationModule";
import { DashboardModule } from "./components/DashboardModule";
import { FarmingTipsModule } from "./components/FarmingTipsModule";
import { FloatingChatbot } from "./components/FloatingChatbot";
import { LabourWorkModule } from "./components/LabourWorkModule";
import { LandingPage } from "./components/LandingPage";
import { SchemesBiotechModule } from "./components/SchemesBiotechModule";
import { SoilPhotoModule } from "./components/SoilPhotoModule";
import { WeatherIrrigationModule } from "./components/WeatherIrrigationModule";
import { CROP_REFERENCE_DATASET, DEFAULT_FIELD_INPUT } from "./data/crops";
import { DEMO_WEATHER_REGIONS } from "./data/weatherAndTips";
import type { AiStatusResponse, CropInputParams, ModuleId, SoilType } from "./types/agri";
import { rankCrops } from "./utils/recommendationEngine";

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>("landing");
  const [fieldInput, setFieldInput] = useState<CropInputParams>(DEFAULT_FIELD_INPUT);
  const [selectedCropId, setSelectedCropId] = useState<string>("rice");
  const [selectedRegionId, setSelectedRegionId] = useState<string>(DEMO_WEATHER_REGIONS[0].id);
  const [languageCode, setLanguageCode] = useState<string>("en");
  const [easyReadMode, setEasyReadMode] = useState<boolean>(false);
  const [queuedVoicePrompt, setQueuedVoicePrompt] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse>({
    configured: false,
    geminiConfigured: false,
    claudeConfigured: false,
    mode: "demo",
    model: null,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/ai/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AiStatusResponse | null) => {
        if (active && data && typeof data.configured === "boolean") {
          setAiStatus(data);
        }
      })
      .catch(() => {
        // Keep honest demo mode default if status endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const rankedResults = useMemo(() => rankCrops(fieldInput), [fieldInput]);

  const selectedCrop = useMemo(() => {
    return (
      CROP_REFERENCE_DATASET.find((c) => c.id === selectedCropId) ?? CROP_REFERENCE_DATASET[0]
    );
  }, [selectedCropId]);

  const activeWeatherRegion = useMemo(() => {
    return (
      DEMO_WEATHER_REGIONS.find((r) => r.id === selectedRegionId) ?? DEMO_WEATHER_REGIONS[0]
    );
  }, [selectedRegionId]);

  const handleNavigate = (module: ModuleId) => {
    setActiveModule(module);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApplySoilType = (soilType: SoilType) => {
    setFieldInput((prev) => ({ ...prev, soilType }));
  };

  const handleVoiceQuestionFromBar = (spokenText: string) => {
    setQueuedVoicePrompt(spokenText);
    setActiveModule("assistant");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (activeModule === "landing") {
    return <LandingPage onOpenModule={handleNavigate} />;
  }

  return (
    <>
      <AppShell
        activeModule={activeModule}
        onSelectModule={handleNavigate}
        selectedCrop={selectedCrop}
        aiStatus={aiStatus}
        languageCode={languageCode}
        onChangeLanguage={setLanguageCode}
        easyReadMode={easyReadMode}
        onToggleEasyRead={() => setEasyReadMode((prev) => !prev)}
        onVoiceQuestion={handleVoiceQuestionFromBar}
      >
        {activeModule === "dashboard" && (
          <DashboardModule
            selectedCrop={selectedCrop}
            onSelectCrop={setSelectedCropId}
            fieldInput={fieldInput}
            topRecommendation={rankedResults[0]}
            weatherRegion={activeWeatherRegion}
            aiStatus={aiStatus}
            languageCode={languageCode}
            onNavigate={handleNavigate}
          />
        )}

        {activeModule === "recommend" && (
          <CropRecommendationModule
            fieldInput={fieldInput}
            onUpdateFieldInput={setFieldInput}
            rankedResults={rankedResults}
            selectedCrop={selectedCrop}
            onSelectCrop={setSelectedCropId}
          />
        )}

        {activeModule === "soil" && (
          <SoilPhotoModule
            aiStatus={aiStatus}
            languageCode={languageCode}
            locationLabel={fieldInput.location}
            onApplySoilType={handleApplySoilType}
            onNavigate={handleNavigate}
          />
        )}

        {activeModule === "assistant" && (
          <AiAssistantModule
            selectedCrop={selectedCrop}
            fieldInput={fieldInput}
            aiStatus={aiStatus}
            languageCode={languageCode}
            queuedVoicePrompt={queuedVoicePrompt}
            onConsumeQueuedPrompt={() => setQueuedVoicePrompt(null)}
          />
        )}

        {activeModule === "health" && (
          <CropHealthModule
            selectedCrop={selectedCrop}
            aiStatus={aiStatus}
            languageCode={languageCode}
          />
        )}

        {activeModule === "weather" && (
          <WeatherIrrigationModule
            selectedCrop={selectedCrop}
            onSelectCrop={setSelectedCropId}
            fieldInput={fieldInput}
            selectedRegionId={selectedRegionId}
            onSelectRegion={setSelectedRegionId}
          />
        )}

        {activeModule === "departments" && (
          <AgriDepartmentModule locationLabel={fieldInput.location} />
        )}

        {activeModule === "schemes" && (
          <SchemesBiotechModule languageCode={languageCode} />
        )}

        {activeModule === "labour" && <LabourWorkModule />}

        {activeModule === "tips" && <FarmingTipsModule selectedCrop={selectedCrop} />}

        {activeModule === "about" && <AboutModule onNavigate={handleNavigate} />}
      </AppShell>

      <FloatingChatbot
        selectedCrop={selectedCrop}
        fieldInput={fieldInput}
        aiStatus={aiStatus}
        languageCode={languageCode}
      />
    </>
  );
}
