import type {
  CropProfile,
  DemoWeatherRegion,
  FarmingTip,
  IrrigationGuidance,
  SampleLeafPreset,
  SoilType,
} from "../types/agri";

export const HERO_FARMING_IMAGE =
  "/src/assets/images/hero_smart_farming_1796291820542.jpg";

export const SUSTAINABLE_GUIDE_IMAGE =
  "/src/assets/images/sustainable_terraces_guide_1796291818744.jpg";

export const SAMPLE_LEAF_PRESETS: SampleLeafPreset[] = [
  {
    id: "sample-healthy",
    title: "Healthy Cereal Foliage",
    cropName: "Maize / Cereal",
    imageUrl: "/src/assets/images/crop_health_healthy_1796291817641.jpg",
    shortNote: "Uniform deep green leaf blade with morning dew.",
    demoObservation: {
      observedCondition: "Healthy Leaf Appearance (Demo Sample)",
      severityLevel: "Healthy Appearance",
      confidenceNote:
        "Demo reference observation. When Gemini vision is active on the server, uploaded photos are inspected dynamically.",
      visualSigns: [
        "Even chlorophyll coloration along the leaf blade and midrib.",
        "No visible necrotic spots, concentric rings, or powdery lesions.",
        "Turgid leaf posture with clean surface margins.",
      ],
      recommendedNextSteps: [
        "Continue routine weekly scouting on lower and upper canopy leaves.",
        "Maintain balanced split nitrogen fertilization and morning irrigation.",
        "Keep field borders clear of volunteer weeds that harbor pests.",
      ],
      disclaimer:
        "Preliminary visual screening only — not a confirmed agronomic diagnosis.",
      sourceMode: "demo",
    },
  },
  {
    id: "sample-blight",
    title: "Spotted Tomato Leaf",
    cropName: "Tomato",
    imageUrl: "/src/assets/images/crop_health_blight_1796291817167.jpg",
    shortNote: "Dark concentric spots with yellow halos on lower foliage.",
    demoObservation: {
      observedCondition: "Possible Fungal Leaf Spot / Early Blight Pattern (Demo Sample)",
      severityLevel: "Moderate Concern",
      confidenceNote:
        "Demo reference observation matching classic target-spot leaf patterns; lab or extension verification is required before spraying.",
      visualSigns: [
        "Dark brown concentric rings resembling target lesions.",
        "Pale yellow chlorotic halos surrounding dark spots.",
        "Localized spotting on mature leaf tissue.",
      ],
      recommendedNextSteps: [
        "Prune heavily spotted lower leaves carefully and remove them from the field.",
        "Switch from overhead watering to root-zone drip irrigation to keep foliage dry.",
        "Increase plant spacing airflow and consult a local extension officer for approved copper or bio-fungicide options.",
      ],
      disclaimer:
        "Preliminary visual screening only — not a confirmed agronomic diagnosis.",
      sourceMode: "demo",
    },
  },
  {
    id: "sample-nitrogen",
    title: "Yellowing Maize Leaf",
    cropName: "Maize",
    imageUrl: "/src/assets/images/crop_health_nitrogen_1796291817873.jpg",
    shortNote: "V-shaped yellowing progressing from leaf tip along midrib.",
    demoObservation: {
      observedCondition: "Possible Nitrogen Deficiency Chlorosis (Demo Sample)",
      severityLevel: "Mild Visual Stress",
      confidenceNote:
        "Demo reference observation. Soil nitrate testing or petiole checks confirm nutrient status more reliably than leaf color alone.",
      visualSigns: [
        "Pale yellow discoloration starting at the leaf tip and moving inward along the midrib.",
        "Lower/older leaves affected earlier than newest whorl leaves.",
        "Absence of distinct fungal pustules or insect chewing damage.",
      ],
      recommendedNextSteps: [
        "Check soil moisture and recent heavy rainfall that may have leached mobile nitrogen.",
        "Consider a split side-dress of nitrogen or composted manure if soil test confirms deficiency.",
        "Verify root health to rule out compaction or waterlogging limiting nutrient uptake.",
      ],
      disclaimer:
        "Preliminary visual screening only — not a confirmed agronomic diagnosis.",
      sourceMode: "demo",
    },
  },
];

export const DEMO_WEATHER_REGIONS: DemoWeatherRegion[] = [
  {
    id: "central-plains",
    regionName: "Central Alluvial Plains",
    climateZone: "Sub-humid Monsoon Basin (DEMO)",
    currentTempC: 27,
    humidityPct: 68,
    windKmh: 11,
    soilMoisturePct: 58,
    evapotranspirationMmDay: 4.4,
    weeklyRainfallMm: 34,
    forecast: [
      { day: "Thu", condition: "Partly Cloudy", tempMaxC: 29, tempMinC: 20, rainMm: 2, humidityPct: 64, windKmh: 10 },
      { day: "Fri", condition: "Light Showers", tempMaxC: 27, tempMinC: 19, rainMm: 12, humidityPct: 76, windKmh: 14 },
      { day: "Sat", condition: "Monsoon Rain", tempMaxC: 26, tempMinC: 19, rainMm: 16, humidityPct: 82, windKmh: 16 },
      { day: "Sun", condition: "Mild & Humid", tempMaxC: 28, tempMinC: 20, rainMm: 4, humidityPct: 71, windKmh: 9 },
      { day: "Mon", condition: "Clear Sun", tempMaxC: 31, tempMinC: 21, rainMm: 0, humidityPct: 58, windKmh: 8 },
      { day: "Tue", condition: "Warm Breeze", tempMaxC: 32, tempMinC: 22, rainMm: 0, humidityPct: 55, windKmh: 12 },
      { day: "Wed", condition: "Partly Cloudy", tempMaxC: 30, tempMinC: 21, rainMm: 0, humidityPct: 60, windKmh: 11 },
    ],
  },
  {
    id: "semi-arid-plateau",
    regionName: "Deccan Semi-Arid Plateau",
    climateZone: "Warm Dryland Belt (DEMO)",
    currentTempC: 32,
    humidityPct: 44,
    windKmh: 15,
    soilMoisturePct: 36,
    evapotranspirationMmDay: 6.2,
    weeklyRainfallMm: 5,
    forecast: [
      { day: "Thu", condition: "Sunny & Dry", tempMaxC: 34, tempMinC: 21, rainMm: 0, humidityPct: 42, windKmh: 15 },
      { day: "Fri", condition: "Hot Afternoon", tempMaxC: 35, tempMinC: 22, rainMm: 0, humidityPct: 39, windKmh: 17 },
      { day: "Sat", condition: "Partly Cloudy", tempMaxC: 33, tempMinC: 21, rainMm: 2, humidityPct: 48, windKmh: 14 },
      { day: "Sun", condition: "Dry Breeze", tempMaxC: 34, tempMinC: 21, rainMm: 0, humidityPct: 41, windKmh: 16 },
      { day: "Mon", condition: "Clear Sun", tempMaxC: 35, tempMinC: 22, rainMm: 0, humidityPct: 38, windKmh: 14 },
      { day: "Tue", condition: "Evening Clouds", tempMaxC: 32, tempMinC: 20, rainMm: 3, humidityPct: 51, windKmh: 12 },
      { day: "Wed", condition: "Sunny", tempMaxC: 33, tempMinC: 21, rainMm: 0, humidityPct: 44, windKmh: 13 },
    ],
  },
  {
    id: "cool-northern-basin",
    regionName: "Northern Winter Valley",
    climateZone: "Cool Irrigated Belt (DEMO)",
    currentTempC: 19,
    humidityPct: 54,
    windKmh: 8,
    soilMoisturePct: 52,
    evapotranspirationMmDay: 2.8,
    weeklyRainfallMm: 10,
    forecast: [
      { day: "Thu", condition: "Crisp Morning", tempMaxC: 21, tempMinC: 9, rainMm: 0, humidityPct: 52, windKmh: 8 },
      { day: "Fri", condition: "Clear Sun", tempMaxC: 22, tempMinC: 10, rainMm: 0, humidityPct: 49, windKmh: 7 },
      { day: "Sat", condition: "Light Mist", tempMaxC: 20, tempMinC: 9, rainMm: 3, humidityPct: 62, windKmh: 6 },
      { day: "Sun", condition: "Winter Shower", tempMaxC: 18, tempMinC: 8, rainMm: 7, humidityPct: 69, windKmh: 10 },
      { day: "Mon", condition: "Sunny", tempMaxC: 20, tempMinC: 9, rainMm: 0, humidityPct: 53, windKmh: 8 },
      { day: "Tue", condition: "Clear Sun", tempMaxC: 22, tempMinC: 10, rainMm: 0, humidityPct: 48, windKmh: 7 },
      { day: "Wed", condition: "Partly Cloudy", tempMaxC: 21, tempMinC: 10, rainMm: 0, humidityPct: 54, windKmh: 9 },
    ],
  },
];

export function computeIrrigationPlan(
  crop: CropProfile,
  weather: DemoWeatherRegion,
  soilType: SoilType
): IrrigationGuidance {
  const nearTermRain = weather.forecast.slice(0, 3).reduce((sum, d) => sum + d.rainMm, 0);
  const soilDrainageNote =
    soilType === "Sandy" || soilType === "Red Laterite"
      ? "Lighter soil drains quickly; favor shorter, more frequent irrigation cycles."
      : soilType === "Clay" || soilType === "Black Cotton"
        ? "Heavy clay-rich soil holds moisture longer; avoid overwatering to protect root aeration."
        : "Loamy soil retains balanced moisture between irrigation cycles.";

  let scheduleStatus: IrrigationGuidance["scheduleStatus"] = "Normal Schedule";
  let frequencyLabel = "Every 4–5 days";
  let depthGuidanceMm = "25–35 mm per application";

  if (nearTermRain >= 20 && crop.waterDemand !== "High") {
    scheduleStatus = "Hold Irrigation";
    frequencyLabel = "Pause for 48–72 hours";
    depthGuidanceMm = "0 mm until rain subsides";
  } else if (
    weather.soilMoisturePct < 42 ||
    (crop.waterDemand === "High" && weather.evapotranspirationMmDay > 5)
  ) {
    scheduleStatus = "Irrigate Soon";
    frequencyLabel = soilType === "Sandy" ? "Every 2–3 days" : "Every 3–4 days";
    depthGuidanceMm = crop.waterDemand === "High" ? "40–50 mm per cycle" : "30–35 mm per cycle";
  } else if (crop.waterDemand === "Low") {
    frequencyLabel = "Every 8–12 days";
    depthGuidanceMm = "20–25 mm light wetting";
  }

  const rationale: string[] = [
    `${crop.name} has ${crop.waterDemand.toLowerCase()} water demand (${crop.irrigationMethod}).`,
    `Demo forecast expects ${nearTermRain} mm rainfall over the next 3 days with ${weather.evapotranspirationMmDay.toFixed(1)} mm/day crop water loss.`,
    soilDrainageNote,
  ];

  const waterSavingActions: string[] = [
    "Irrigate between 05:30–08:30 AM when wind and evaporation are lowest.",
    "Check soil moisture 10 cm below the surface by hand before starting pumps.",
    "Maintain 4–6 cm of straw or crop-residue mulch along plant rows to cut surface evaporation.",
  ];

  return {
    scheduleStatus,
    recommendedWindow: "05:30 AM – 08:30 AM",
    frequencyLabel,
    depthGuidanceMm,
    rationale,
    waterSavingActions,
  };
}

export const FARMING_TIPS: FarmingTip[] = [
  {
    id: "tip-soil-test",
    title: "Test Soil Before Applying Basal Fertilizer",
    category: "Soil Care",
    seasonTag: "All Seasons",
    effortLevel: "Low Cost",
    summary:
      "Measure pH and N-P-K levels at 15 cm depth across 5–6 field spots before buying fertilizers to prevent nutrient lockup.",
    steps: [
      "Collect small soil cores in a zigzag walk across the plot after harvest.",
      "Mix cores in a clean bucket, shade-dry, and send a 500 g sample to a local soil lab.",
      "Adjust pH with agricultural lime (acidic soil) or gypsum/organic compost (alkaline soil) before sowing.",
    ],
  },
  {
    id: "tip-legume-rotation",
    title: "Rotate Heavy-Feeding Cereals With Pulses",
    category: "Soil Care",
    seasonTag: "Rabi (Winter)",
    effortLevel: "Low Cost",
    summary:
      "Following rice or maize with chickpea or lentil restores root-zone nitrogen naturally and interrupts pest life cycles.",
    steps: [
      "Inoculate pulse seeds with Rhizobium culture before planting.",
      "Avoid deep inversion plowing immediately after cereal harvest to retain residue cover.",
      "Incorporate legume root stubble back into topsoil after pod harvest.",
    ],
  },
  {
    id: "tip-mulching",
    title: "Apply Organic Mulch to Cut Evaporation",
    category: "Water Saving",
    seasonTag: "Zaid (Summer)",
    effortLevel: "Low Cost",
    summary:
      "A 5 cm layer of dry straw, leaves, or sugarcane trash keeps root temperatures cooler and suppresses early weeds.",
    steps: [
      "Lay clean, seed-free straw between crop rows once seedlings are established.",
      "Keep mulch 3–4 cm away from tender stems to prevent collar rot.",
      "Pair with morning drip watering so water infiltrates directly below the mulch.",
    ],
  },
  {
    id: "tip-awd-rice",
    title: "Use Alternate Wetting and Drying for Paddy",
    category: "Water Saving",
    seasonTag: "Kharif (Monsoon)",
    effortLevel: "Moderate Setup",
    summary:
      "Allowing standing paddy water to subside briefly before re-irrigating saves water while encouraging stronger root anchoring.",
    steps: [
      "Install a simple perforated field water tube 15 cm into the paddy soil.",
      "Re-irrigate to 5 cm depth when water inside the tube drops 15 cm below the surface.",
      "Keep shallow standing water strictly during flowering to protect grain set.",
    ],
  },
  {
    id: "tip-ipm-scouting",
    title: "Weekly Lower-Canopy Scouting & Sticky Traps",
    category: "Pest & Disease",
    seasonTag: "All Seasons",
    effortLevel: "Low Cost",
    summary:
      "Early physical removal of diseased leaves and yellow sticky trap monitoring cut broad-spectrum pesticide sprays.",
    steps: [
      "Walk 10–15 representative plants every 5–7 days, turning over older lower leaves.",
      "Place 6–8 yellow sticky cards per acre at canopy height to detect whiteflies and aphids early.",
      "Use neem-oil or botanical sprays first for mild infestations before escalating.",
    ],
  },
  {
    id: "tip-raised-beds",
    title: "Prepare Raised Beds Before Heavy Monsoon Rain",
    category: "Seasonal Planning",
    seasonTag: "Kharif (Monsoon)",
    effortLevel: "Moderate Setup",
    summary:
      "Broad raised beds with shallow drainage furrows protect maize, cotton, and vegetables from monsoon waterlogging.",
    steps: [
      "Shape beds 15–20 cm high along gentle contours so excess rainwater drains slowly.",
      "Direct runoff into a small farm pond or vegetated grass waterway.",
      "Sow seeds along the upper shoulders of the bed for balanced air and moisture.",
    ],
  },
];
