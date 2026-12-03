import { useState } from "react";
import { Search } from "lucide-react";
import { FARMING_TIPS, SUSTAINABLE_GUIDE_IMAGE } from "../data/weatherAndTips";
import type { CropProfile, FarmingTip } from "../types/agri";

interface FarmingTipsModuleProps {
  selectedCrop: CropProfile;
}

const CATEGORIES: Array<"All" | FarmingTip["category"]> = [
  "All",
  "Soil Care",
  "Water Saving",
  "Pest & Disease",
  "Seasonal Planning",
];

export function FarmingTipsModule({ selectedCrop }: FarmingTipsModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | FarmingTip["category"]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  const filteredTips = FARMING_TIPS.filter((tip) => {
    const matchesCategory = selectedCategory === "All" || tip.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      tip.title.toLowerCase().includes(q) ||
      tip.summary.toLowerCase().includes(q) ||
      tip.steps.some((s) => s.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header Feature Split */}
      <div className="bg-white border border-[#E2E8E2] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-medium text-[#4F6356]">
            Sustainable Agronomy · Active Crop Focus: {selectedCrop.name}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#14261C] text-balance">
            Practical soil, water, and seasonal farming practices
          </h2>
          <p className="text-sm text-[#3D5245] leading-relaxed">
            Low-cost methods designed to protect soil organic matter, conserve irrigation water,
            and catch pest pressure early. For {selectedCrop.name}, consider pairing with{" "}
            <strong className="font-semibold text-[#14261C]">{selectedCrop.rotationPartner}</strong>{" "}
            in your next cycle.
          </p>
        </div>

        <div className="lg:col-span-5 min-h-[200px] bg-[#E8F0E8]">
          {!imgFailed ? (
            <img
              src={SUSTAINABLE_GUIDE_IMAGE}
              alt="Sustainable raised bed farming with organic mulch and drip lines"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-xs text-emerald-900">
              Sustainable Field Practices Guide
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF4EF] rounded-lg">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === category
                  ? "bg-white text-[#14261C] shadow-sm"
                  : "text-[#4F6356] hover:text-[#14261C]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <label className="relative block w-full md:w-72">
          <span className="sr-only">Search farming tips</span>
          <Search className="w-4 h-4 text-[#4F6356] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mulch, rotation, paddy..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </label>
      </div>

      {/* Tips Grid or Empty State */}
      {filteredTips.length === 0 ? (
        <div className="bg-white border border-[#E2E8E2] rounded-xl p-10 text-center space-y-3">
          <p className="font-display font-semibold text-[#14261C]">
            No farming tips match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-[#4F6356]">
            Reset filters or search another keyword like soil, drip, or nitrogen.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTips.map((tip) => (
            <article
              key={tip.id}
              className="bg-white border border-[#E2E8E2] rounded-xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-[#4F6356]">
                  {tip.category} · {tip.seasonTag} · {tip.effortLevel}
                </p>
                <h3 className="font-display text-lg font-bold text-[#14261C]">{tip.title}</h3>
                <p className="text-sm text-[#3D5245] leading-relaxed">{tip.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#EEF2EE]">
                <p className="text-xs font-semibold text-[#15803D] mb-2">Field Action Steps</p>
                <ol className="space-y-1.5 text-xs text-[#3D5245] leading-relaxed list-decimal list-inside">
                  {tip.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
