import { CROP_REFERENCE_DATASET } from "../data/crops";
import type { CropInputParams, RangePair, RankedCropResult } from "../types/agri";

function scoreRangeFit(value: number, range: RangePair, toleranceSpan: number): number {
  if (value >= range.min && value <= range.max) {
    return 100;
  }
  const distance = value < range.min ? range.min - value : value - range.max;
  const penalty = Math.min(100, (distance / Math.max(toleranceSpan, 1)) * 100);
  return Math.max(10, Math.round(100 - penalty));
}

function describeRangeStatus(
  label: string,
  value: number,
  unit: string,
  range: RangePair
): { isOptimal: boolean; note: string } {
  const formattedVal = Number.isInteger(value) ? `${value}` : value.toFixed(1);
  if (value >= range.min && value <= range.max) {
    return {
      isOptimal: true,
      note: `${label} (${formattedVal}${unit}) is inside the target band (${range.min}–${range.max}${unit}).`,
    };
  }
  if (value < range.min) {
    return {
      isOptimal: false,
      note: `${label} (${formattedVal}${unit}) is below the typical ${range.min}–${range.max}${unit} band.`,
    };
  }
  return {
    isOptimal: false,
    note: `${label} (${formattedVal}${unit}) is above the typical ${range.min}–${range.max}${unit} band.`,
  };
}

export function rankCrops(input: CropInputParams): RankedCropResult[] {
  const results: RankedCropResult[] = CROP_REFERENCE_DATASET.map((crop) => {
    const soilMatched = crop.suitableSoils.includes(input.soilType);
    const soilScore = soilMatched ? 100 : 42;

    const seasonMatched =
      crop.suitableSeasons.includes(input.season) ||
      crop.suitableSeasons.includes("Year-Round") ||
      input.season === "Year-Round";
    const seasonScore = seasonMatched ? 100 : 35;

    const nScore = scoreRangeFit(input.nitrogen, crop.nitrogenRange, 55);
    const pScore = scoreRangeFit(input.phosphorus, crop.phosphorusRange, 35);
    const kScore = scoreRangeFit(input.potassium, crop.potassiumRange, 40);
    const nutrientFit = Math.round((nScore + pScore + kScore) / 3);

    const phFit = scoreRangeFit(input.ph, crop.phRange, 1.5);

    const tempFit = scoreRangeFit(input.temperature, crop.tempRange, 10);
    const humidityFit = scoreRangeFit(input.humidity, crop.humidityRange, 28);
    const rainFit = scoreRangeFit(input.rainfall, crop.rainfallRange, 110);
    const climateFit = Math.round((tempFit * 0.4 + humidityFit * 0.25 + rainFit * 0.35));

    const weightedScore = Math.round(
      soilScore * 0.18 +
        seasonScore * 0.17 +
        nutrientFit * 0.23 +
        phFit * 0.15 +
        climateFit * 0.27
    );

    const strengths: string[] = [];
    const cautions: string[] = [];

    if (soilMatched) {
      strengths.push(`${input.soilType} soil suits ${crop.name.toLowerCase()} root structure.`);
    } else {
      cautions.push(
        `${input.soilType} is outside preferred soils (${crop.suitableSoils.join(", ")}).`
      );
    }

    if (seasonMatched) {
      strengths.push(`${input.season} aligns with its normal planting calendar.`);
    } else {
      cautions.push(
        `Typically grown in ${crop.suitableSeasons.join(" / ")} rather than ${input.season}.`
      );
    }

    const checks = [
      describeRangeStatus("Soil pH", input.ph, "", crop.phRange),
      describeRangeStatus("Nitrogen", input.nitrogen, " kg/ha", crop.nitrogenRange),
      describeRangeStatus("Temperature", input.temperature, "°C", crop.tempRange),
      describeRangeStatus("Rainfall", input.rainfall, " mm", crop.rainfallRange),
    ];

    for (const check of checks) {
      if (check.isOptimal) {
        strengths.push(check.note);
      } else {
        cautions.push(check.note);
      }
    }

    const tierLabel: RankedCropResult["tierLabel"] =
      weightedScore >= 76 ? "Strong Fit" : weightedScore >= 58 ? "Moderate Fit" : "Low Fit";

    const explanation =
      tierLabel === "Strong Fit"
        ? `Well aligned with your ${input.soilType.toLowerCase()} field and ${input.season} climate profile.`
        : tierLabel === "Moderate Fit"
          ? `Viable with targeted adjustments—review the soil or water cautions below before sowing.`
          : `Multiple field parameters fall outside ideal ranges for ${crop.name}; better options rank higher.`;

    return {
      crop,
      suitabilityScore: weightedScore,
      tierLabel,
      factorScores: {
        soilMatch: soilScore,
        seasonMatch: seasonScore,
        nutrientFit,
        phFit,
        climateFit,
      },
      strengths: strengths.slice(0, 4),
      cautions: cautions.slice(0, 4),
      explanation,
    };
  });

  return results.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}
