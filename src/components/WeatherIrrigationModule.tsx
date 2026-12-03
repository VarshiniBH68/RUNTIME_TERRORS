import { Droplets, Sun, Wind } from "lucide-react";
import { CROP_REFERENCE_DATASET } from "../data/crops";
import { DEMO_WEATHER_REGIONS, computeIrrigationPlan } from "../data/weatherAndTips";
import type { CropInputParams, CropProfile, DemoWeatherRegion } from "../types/agri";

interface WeatherIrrigationModuleProps {
  selectedCrop: CropProfile;
  onSelectCrop: (cropId: string) => void;
  fieldInput: CropInputParams;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
}

export function WeatherIrrigationModule({
  selectedCrop,
  onSelectCrop,
  fieldInput,
  selectedRegionId,
  onSelectRegion,
}: WeatherIrrigationModuleProps) {
  const region: DemoWeatherRegion =
    DEMO_WEATHER_REGIONS.find((r) => r.id === selectedRegionId) ?? DEMO_WEATHER_REGIONS[0];

  const plan = computeIrrigationPlan(selectedCrop, region, fieldInput.soilType);
  const maxRain = Math.max(20, ...region.forecast.map((d) => d.rainMm));

  return (
    <div className="space-y-6">
      {/* DEMO Weather Notice + Selectors */}
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B45309]">
            DEMO Weather Dataset · Sample Regional Forecasts
          </p>
          <p className="text-sm text-[#3D5245] mt-1">
            No live meteorological API is connected. Select a sample agricultural climate zone and
            crop below to test how irrigation guidance adapts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="block">
            <span className="sr-only">Select sample weather region</span>
            <select
              value={region.id}
              onChange={(e) => onSelectRegion(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C]"
            >
              {DEMO_WEATHER_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.regionName} (DEMO)
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Select crop for irrigation plan</span>
            <select
              value={selectedCrop.id}
              onChange={(e) => onSelectCrop(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C]"
            >
              {CROP_REFERENCE_DATASET.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  Crop: {crop.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Current Demo Snapshot Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#4F6356]">
            <span>Temperature (DEMO)</span>
            <Sun className="w-4 h-4 text-[#B45309]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14261C] mt-2 tabular-nums">
            {region.currentTempC}°C
          </p>
          <p className="text-xs text-[#4F6356] mt-1">{region.climateZone}</p>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#4F6356]">
            <span>Soil Moisture (DEMO)</span>
            <Droplets className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14261C] mt-2 tabular-nums">
            {region.soilMoisturePct}%
          </p>
          <p className="text-xs text-[#4F6356] mt-1">
            ET₀ {region.evapotranspirationMmDay.toFixed(1)} mm/day
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#4F6356]">
            <span>Humidity & Wind (DEMO)</span>
            <Wind className="w-4 h-4 text-[#3D5245]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14261C] mt-2 tabular-nums">
            {region.humidityPct}% · {region.windKmh} km/h
          </p>
          <p className="text-xs text-[#4F6356] mt-1">Surface drying factor</p>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
          <p className="text-xs text-[#4F6356]">7-Day Rain Outlook (DEMO)</p>
          <p className="font-mono text-2xl font-bold text-[#14261C] mt-2 tabular-nums">
            {region.weeklyRainfallMm} mm
          </p>
          <p className="text-xs text-[#4F6356] mt-1">Soil type: {fieldInput.soilType}</p>
        </div>
      </div>

      {/* Irrigation Guidance & Forecast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs text-[#4F6356]">
              Tailored Watering Guidance · {selectedCrop.name}
            </p>
            <h2 className="font-display text-xl font-bold text-[#14261C] mt-1">
              {plan.scheduleStatus}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-[#F8FAF8] border border-[#E2E8E2] text-xs">
            <div>
              <p className="text-[#4F6356]">Best Time Window</p>
              <p className="font-semibold text-[#14261C] mt-1 tabular-nums">
                {plan.recommendedWindow}
              </p>
            </div>
            <div>
              <p className="text-[#4F6356]">Interval</p>
              <p className="font-semibold text-[#14261C] mt-1">{plan.frequencyLabel}</p>
            </div>
            <div className="col-span-2 pt-2 border-t border-[#E6ECE6]">
              <p className="text-[#4F6356]">Target Application Depth</p>
              <p className="font-semibold text-[#14261C] mt-1 tabular-nums">
                {plan.depthGuidanceMm}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#14261C]">Why This Schedule</h3>
            <ul className="space-y-1.5 text-xs text-[#3D5245] leading-relaxed">
              {plan.rationale.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#EEF2EE]">
            <h3 className="text-xs font-semibold text-[#15803D]">Water-Saving Field Checks</h3>
            <ul className="space-y-1.5 text-xs text-[#3D5245] leading-relaxed">
              {plan.waterSavingActions.map((tip) => (
                <li key={tip}>• {tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 7-Day Demo Forecast Table + Rain Visual */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#14261C]">
              7-Day Forecast (DEMO) — {region.regionName}
            </h3>
            <p className="text-xs text-[#4F6356] mt-0.5">
              Expected rainfall bars and daily temperature range
            </p>
          </div>

          {/* Rainfall bar overview */}
          <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4 pb-2 px-2 bg-[#F8FAF8] border border-[#EEF2EE] rounded-lg">
            {region.forecast.map((day) => {
              const barHeight = Math.max(8, Math.round((day.rainMm / maxRain) * 100));
              return (
                <div key={day.day} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="font-mono text-[10px] text-[#3D5245] tabular-nums">
                    {day.rainMm}mm
                  </span>
                  <div className="w-full max-w-[28px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t ${
                        day.rainMm > 0 ? "bg-[#15803D]" : "bg-[#D5E2D7]"
                      }`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#14261C]">{day.day}</span>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8E2] text-[#4F6356]">
                  <th className="py-2.5 pr-3 font-medium">Day</th>
                  <th className="py-2.5 px-3 font-medium">Condition (DEMO)</th>
                  <th className="py-2.5 px-3 font-medium text-right">High / Low</th>
                  <th className="py-2.5 px-3 font-medium text-right">Rain</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Humidity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EE]">
                {region.forecast.map((day) => (
                  <tr key={day.day} className="hover:bg-[#FAFCFA]">
                    <td className="py-2.5 pr-3 font-semibold text-[#14261C]">{day.day}</td>
                    <td className="py-2.5 px-3 text-[#3D5245]">{day.condition}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#14261C]">
                      {day.tempMaxC}° / {day.tempMinC}°C
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#14261C]">
                      {day.rainMm} mm
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#3D5245]">
                      {day.humidityPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
