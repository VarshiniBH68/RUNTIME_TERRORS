import type { CropInputParams, CropProfile } from "../types/agri";

export function buildDemoAssistantReply(
  question: string,
  selectedCrop: CropProfile,
  fieldInput: CropInputParams
): string {
  const q = question.toLowerCase();

  if (q.includes("irrigat") || q.includes("water") || q.includes("drip") || q.includes("rain")) {
    return (
      `Demo Assistant Guidance (${selectedCrop.name} · ${fieldInput.soilType} soil):\n\n` +
      `• Recommended method: ${selectedCrop.irrigationMethod}.\n` +
      `• Water demand profile: ${selectedCrop.waterDemand} over a ${selectedCrop.growthDurationDays} cycle.\n` +
      `• Timing rule: Water early in the morning (05:30–08:30 AM) to minimize evaporation, and check soil moisture 10 cm deep before starting pumps.\n\n` +
      `Note: Live Gemini chat is currently inactive, so this reply uses AgriSage AI's built-in demo rules.`
    );
  }

  if (q.includes("soil") || q.includes("ph") || q.includes("fertil") || q.includes("nitrogen") || q.includes("compost")) {
    const phStatus =
      fieldInput.ph < 5.8
        ? "slightly acidic (agricultural lime and compost can help buffer it)"
        : fieldInput.ph > 7.6
          ? "alkaline (organic matter and gypsum help improve micronutrient availability)"
          : "near neutral, which suits most field crops";

    return (
      `Demo Assistant Soil Care (${fieldInput.soilType} · pH ${fieldInput.ph.toFixed(1)}):\n\n` +
      `• Your current soil pH (${fieldInput.ph.toFixed(1)}) is ${phStatus}.\n` +
      `• Recorded nutrients: N ${fieldInput.nitrogen} / P ${fieldInput.phosphorus} / K ${fieldInput.potassium} kg/ha.\n` +
      `• Sustainable tip: Split nitrogen applications instead of applying all at sowing, and rotate ${selectedCrop.name} with ${selectedCrop.rotationPartner} to build organic matter.\n\n` +
      `Note: Live Gemini chat is currently inactive, so this reply uses AgriSage AI's built-in demo rules.`
    );
  }

  if (q.includes("crop") || q.includes("plant") || q.includes("sow") || q.includes("season") || q.includes("recommend")) {
    return (
      `Demo Assistant Crop Selection (${fieldInput.season} · ${fieldInput.soilType}):\n\n` +
      `• Your active crop is ${selectedCrop.name} (${selectedCrop.category}), which typically matures in ${selectedCrop.growthDurationDays}.\n` +
      `• Key fit summary: ${selectedCrop.summary}\n` +
      `• You can adjust N, P, K, pH, rainfall, and temperature in the Crop Recommendation module to compare all 8 crops side-by-side.\n\n` +
      `Note: Live Gemini chat is currently inactive, so this reply uses AgriSage AI's built-in demo rules.`
    );
  }

  if (q.includes("pest") || q.includes("disease") || q.includes("blight") || q.includes("leaf") || q.includes("spot")) {
    return (
      `Demo Assistant Crop Protection (${selectedCrop.name}):\n\n` +
      `• Scout lower and inner canopy leaves weekly for spots, curling, or yellowing.\n` +
      `• Prune heavily affected lower leaves, keep foliage dry with root-zone irrigation, and rotate with ${selectedCrop.rotationPartner}.\n` +
      `• Try the Crop Health tab to inspect sample leaf photos or confirm symptoms with your local agricultural extension office before spraying.\n\n` +
      `Note: Live Gemini chat is currently inactive, so this reply uses AgriSage AI's built-in demo rules.`
    );
  }

  return (
    `Demo Assistant Summary for ${selectedCrop.name} (${fieldInput.soilType} · ${fieldInput.season}):\n\n` +
    `• Crop profile: ${selectedCrop.summary}\n` +
    `• Best next actions: Keep irrigation in early morning hours, maintain organic mulch between rows, and pair ${selectedCrop.name} with ${selectedCrop.rotationPartner} next season.\n` +
    `• Ask specifically about irrigation timing, soil pH/NPK, crop rotation, or pest prevention for tailored rules.\n\n` +
    `Note: Live Gemini chat is currently inactive, so this reply uses AgriSage AI's built-in demo rules.`
  );
}
