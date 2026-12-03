ample leaf inspection scenarios, testing, and hackathon documentation.",
  },
];

export function AboutModule({ onNavigate }: AboutModuleProps) {
  return (
    <div className="space-y-8">
      <section className="bg-white border border-[#E2E8E2] rounded-xl p-6 sm:p-8 space-y-4">
        <p className="text-xs font-medium text-[#4F6356]">About AgriSage AI</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14261C] text-balance">
          Accessible smart-farming decision support built for hackathon clarity
        </h2>import { ArrowRight } from "lucide-react";
import type { ModuleId } from "../types/agri";

interface AboutModuleProps {
  onNavigate: (module: ModuleId) => void;
}

const TEAM_ROLES = [
  {
    name: "Member 1 — Frontend & UX Lead",
    focus: "Landing Page, Responsive Layout & Navigation",
    responsibility:
      "Builds accessible green-and-white components, responsive mobile drawers, and clean form layouts.",
  },
  {
    name: "Member 2 — Agronomy & Recommendation Logic",
    focus: "Crop Dataset & Suitability Scoring",
    responsibility:
      "Maintains the 8-crop reference bands, N-P-K validation rules, and transparent ranking explanations.",
  },
  {
    name: "Member 3 — AI & Backend Integration",
    focus: "Express Server & Gemini API Routes",
    responsibility:
      "Manages server-side /api/ai/chat and /api/ai/crop-health endpoints with graceful Demo Mode fallbacks.",
  },
  {
    name: "Member 4 — Weather, Health & Documentation",
    focus: "Irrigation Planner, Leaf Demo & README",
    responsibility:
      "Maintains demo regional forecasts, s
        <p className="text-sm text-[#3D5245] leading-relaxed max-w-3xl">
          AgriSage AI helps farmers and local advisors combine soil nutrient readings, seasonal
          climate context, irrigation guidance, and preliminary leaf checks in one lightweight web
          application. Every module is designed to be practical on both desktop computers and mobile
          phones without requiring accounts or complex setup.
        </p>

        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate("recommend")}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
          >
            <span>Try Crop Recommendation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="px-4 py-2.5 text-sm font-semibold text-[#14261C] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#E9EFE9] transition-colors cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </section>

      {/* Benefits & Prototype Boundaries */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#14261C]">
            Key Benefits for Farmers
          </h3>
          <ul className="space-y-2.5 text-sm text-[#3D5245] leading-relaxed">
            <li>
              • <strong className="text-[#14261C]">Clear Multi-Crop Comparison:</strong> Understand
              why a crop fits or needs soil amendments before buying seed.
            </li>
            <li>
              • <strong className="text-[#14261C]">Water Conservation:</strong> Pair crop water
              demand with regional rain outlooks to avoid over-irrigation.
            </li>
            <li>
              • <strong className="text-[#14261C]">Sustainable Soil Care:</strong> Practical
              rotation, mulching, and organic testing practices built into daily insights.
            </li>
            <li>
              • <strong className="text-[#14261C]">Low-Barrier Access:</strong> Works offline-friendly
              with sample scenarios and clear plain-language labels.
            </li>
          </ul>
        </div>

        <div className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#14261C]">
            Prototype Scope & Honesty
          </h3>
          <ul className="space-y-2.5 text-sm text-[#3D5245] leading-relaxed">
            <li>
              • <strong className="text-[#14261C]">Demo Datasets Clearly Marked:</strong> Crop
              suitability ranges and 7-day weather forecasts are sample demonstration data, not live
              weather feeds or field-calibrated ML yields.
            </li>
            <li>
              • <strong className="text-[#14261C]">Preliminary Leaf Screening:</strong> Visual
              observations are never presented as confirmed plant pathology diagnoses.
            </li>
            <li>
              • <strong className="text-[#14261C]">Server-Side AI Security:</strong> Gemini API
              calls execute strictly on the Express backend; no API keys exist in browser code.
            </li>
          </ul>
        </div>
      </section>

      {/* Project Team Structure */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#14261C]">
            Project Team & Modular Architecture
          </h3>
          <p className="text-xs text-[#4F6356] mt-1">
            Structured into clean TypeScript files so a four-member beginner team can collaborate
            without merge conflicts
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TEAM_ROLES.map((member) => (
            <div key={member.name} className="bg-white border border-[#E2E8E2] rounded-xl p-5">
              <p className="text-xs font-medium text-[#15803D]">{member.focus}</p>
              <h4 className="font-display text-base font-bold text-[#14261C] mt-1">
                {member.name}
              </h4>
              <p className="text-sm text-[#3D5245] mt-2 leading-relaxed">
                {member.responsibility}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
