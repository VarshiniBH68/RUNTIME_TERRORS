import { useState } from "react";
import { ArrowRight, Menu, Sprout, X } from "lucide-react";
import { HERO_FARMING_IMAGE, SUSTAINABLE_GUIDE_IMAGE } from "../data/weatherAndTips";
import type { ModuleId } from "../types/agri";

interface LandingPageProps {
  onOpenModule: (module: ModuleId) => void;
}

export function LandingPage({ onOpenModule }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [guideImgFailed, setGuideImgFailed] = useState(false);

  const navigateTo = (module: ModuleId) => {
    setMobileMenuOpen(false);
    onOpenModule(module);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#14261C]">
      {/* Top Bar Contract: 3 zones (Wordmark — 4 nav links — 1 primary CTA) */}
      <header className="sticky top-0 z-40 bg-[#F8FAF8]/95 backdrop-blur-sm border-b border-[#E2E8E2]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-display text-lg font-bold tracking-tight text-[#14261C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            AgriSage AI
          </button>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D5245]"
          >
            <a
              href="#overview"
              className="hover:text-[#14261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#modules"
              className="hover:text-[#14261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <button
              type="button"
              onClick={() => navigateTo("schemes")}
              className="hover:text-[#14261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Schemes &amp; Loans
            </button>
            <button
              type="button"
              onClick={() => navigateTo("about")}
              className="hover:text-[#14261C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Open Workspace
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D4DFD4] bg-white text-[#14261C] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8E2] bg-white px-6 py-4 space-y-3">
            <a
              href="#overview"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#14261C]"
            >
              Overview
            </a>
            <a
              href="#modules"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#14261C]"
            >
              Modules
            </a>
            <button
              type="button"
              onClick={() => navigateTo("schemes")}
              className="block w-full text-left py-2 text-sm font-medium text-[#14261C]"
            >
              Schemes &amp; Loans
            </button>
            <button
              type="button"
              onClick={() => navigateTo("about")}
              className="block w-full text-left py-2 text-sm font-medium text-[#14261C]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg"
            >
              Open Workspace
            </button>
          </div>
        )}
      </header>

      <main>
        {/* Hero Split Section */}
        <section id="overview" className="max-w-7xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-[#3D5245] tracking-wide">
                22 Indian Languages · Voice Assistant · Camera Soil &amp; Crop Screening
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-[#14261C] text-balance">
                Farmer-friendly intelligence for every field and language
              </h1>

              <p className="text-base sm:text-lg text-[#3D5245] leading-relaxed max-w-xl">
                AgriSage AI brings 22-language Indian voice support, soil and leaf camera capture,
                nearest Agriculture Department discovery, national schemes &amp; loans, biotech
                guides, and a local farm labour board into one accessible workspace.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo("dashboard")}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <span>Open Farm Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("soil")}
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Capture Soil Photo
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#DCE5DC] bg-[#E8F0E8]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_FARMING_IMAGE}
                    alt="Sunlit green agricultural rows with drip irrigation lines in fertile valley fields"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-emerald-50 to-emerald-100">
                    <Sprout className="w-12 h-12 text-emerald-700 mb-3" />
                    <p className="font-display font-semibold text-emerald-950">
                      AgriSage AI Field View
                    </p>
                    <p className="text-sm text-emerald-800 mt-1">
                      Sustainable crop rows &amp; precision irrigation prototype
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#E2E8E2] pt-8">
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
              <p className="font-mono text-2xl font-semibold text-[#14261C] tabular-nums">
                22 Languages
              </p>
              <p className="text-sm font-medium text-[#14261C] mt-1">Voice &amp; Translator</p>
              <p className="text-xs text-[#4F6356] mt-1">
                Scheduled Indian languages with speak-and-listen accessibility
              </p>
            </div>
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
              <p className="font-mono text-2xl font-semibold text-[#14261C] tabular-nums">
                Camera AI
              </p>
              <p className="text-sm font-medium text-[#14261C] mt-1">Soil Rate &amp; Leaf Check</p>
              <p className="text-xs text-[#4F6356] mt-1">
                Live camera capture for preliminary soil &amp; crop health screening
              </p>
            </div>
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
              <p className="font-mono text-2xl font-semibold text-[#14261C] tabular-nums">
                Schemes + KVK
              </p>
              <p className="text-sm font-medium text-[#14261C] mt-1">Dept, Loans &amp; Biotech</p>
              <p className="text-xs text-[#4F6356] mt-1">
                GPS nearest agri office, loan EMI estimator, and new biotech notes
              </p>
            </div>
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-5">
              <p className="font-mono text-2xl font-semibold text-[#14261C] tabular-nums">
                Labour Board
              </p>
              <p className="text-sm font-medium text-[#14261C] mt-1">Open Farm Work</p>
              <p className="text-xs text-[#4F6356] mt-1">
                Worker accounts to discover and apply for available local farm tasks
              </p>
            </div>
          </div>
        </section>

        {/* Core Modules Bento Grid */}
        <section id="modules" className="max-w-7xl mx-auto px-6 py-14 border-t border-[#E2E8E2]">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#4F6356]">Core Modules</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#14261C] mt-2 text-balance">
              Built for farmers, labourers, and local extension teams
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-[#E2E8E2] rounded-xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4F6356]">
                  01. Multi-Crop Advisor &amp; Soil Photo Estimator
                </p>
                <h3 className="font-display text-xl font-semibold text-[#14261C] mt-2">
                  Compare 8 crops or snap a soil photo to estimate visual soil health
                </h3>
                <p className="text-sm text-[#3D5245] leading-relaxed mt-3 max-w-2xl">
                  Score Rice, Wheat, Maize, Cotton, Sugarcane, Tomato, Potato, and Pulses against
                  your N-P-K, pH, and climate inputs, or capture a soil photo with your camera for a
                  preliminary visual soil rating.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#EEF2EE] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo("recommend")}
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Crop Advisor →
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("soil")}
                  className="text-sm font-semibold text-[#3D5245] hover:text-[#14261C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Soil Photo Rate →
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8E2] rounded-xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4F6356]">02. Voice &amp; AI Chatbot (Gemini / Claude)</p>
                <h3 className="font-display text-xl font-semibold text-[#14261C] mt-2">
                  Speak in 22 Indian languages and listen aloud
                </h3>
                <p className="text-sm text-[#3D5245] leading-relaxed mt-3">
                  Supports server-side Gemini and Claude integration with browser speech recognition,
                  audio read-aloud, and transparent Demo Mode fallback.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#EEF2EE]">
                <button
                  type="button"
                  onClick={() => navigateTo("assistant")}
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Voice &amp; AI Assistant →
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8E2] rounded-xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4F6356]">03. Nearest Agri Dept &amp; Labour Board</p>
                <h3 className="font-display text-xl font-semibold text-[#14261C] mt-2">
                  Locate KVK offices &amp; connect farm workers
                </h3>
                <p className="text-sm text-[#3D5245] leading-relaxed mt-3">
                  Sort nearby Krishi Vigyan Kendras by GPS distance, or switch to a Labour Account
                  to browse and apply for open local farm work.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#EEF2EE] flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo("departments")}
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Agri Dept →
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("labour")}
                  className="text-sm font-semibold text-[#3D5245] hover:text-[#14261C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Labour Board →
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white border border-[#E2E8E2] rounded-xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4F6356]">
                  04. National Schemes, Loans, Biotech &amp; Irrigation
                </p>
                <h3 className="font-display text-xl font-semibold text-[#14261C] mt-2">
                  Explore subsidies, estimate loan repayments, and plan crop watering
                </h3>
                <p className="text-sm text-[#3D5245] leading-relaxed mt-3 max-w-2xl">
                  Browse PM-KISAN, PMFBY, KCC loans with an interactive repayment calculator,
                  bio-fertilizer and drought-tolerant biotech guides, plus 7-day demo weather
                  irrigation planning.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#EEF2EE] flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => navigateTo("schemes")}
                  className="text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Schemes, Loans &amp; Biotech →
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("weather")}
                  className="text-sm font-semibold text-[#3D5245] hover:text-[#14261C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Weather &amp; Irrigation →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Prototype Transparency */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-14 border-t border-[#E2E8E2]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-[#DCE5DC] bg-[#E8F0E8]">
                {!guideImgFailed ? (
                  <img
                    src={SUSTAINABLE_GUIDE_IMAGE}
                    alt="Farmer tending irrigated green vegetable rows with organic mulch"
                    referrerPolicy="no-referrer"
                    onError={() => setGuideImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-emerald-50 text-emerald-900 text-sm">
                    Sustainable farming demonstration plot
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-medium text-[#4F6356]">Prototype Transparency</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#14261C] mt-2 text-balance">
                  Accessible for every farmer, honest about demo boundaries
                </h2>
              </div>

              <div className="space-y-4 text-sm text-[#3D5245] leading-relaxed">
                <p>
                  All server AI keys (Gemini and optional Claude) stay strictly in server-side
                  environment secrets—never inside browser code. When no key is active, every module
                  operates clearly in Demo Mode with pre-loaded reference datasets.
                </p>
                <p>
                  Camera-based leaf and soil photo inspections are always labelled as preliminary
                  visual screenings and paired with direct routing to the nearest Soil Testing Lab
                  or Krishi Vigyan Kendra.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo("dashboard")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  <span>Explore Full Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8E2] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-sm font-bold text-[#14261C]">AgriSage AI</p>
            <p className="text-xs text-[#4F6356] mt-1">
              Smart Farming Hackathon Prototype · 22 Indian Languages · Demo data clearly labelled
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#3D5245]">
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="hover:text-[#14261C] cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigateTo("schemes")}
              className="hover:text-[#14261C] cursor-pointer"
            >
              Schemes &amp; Loans
            </button>
            <button
              type="button"
              onClick={() => navigateTo("labour")}
              className="hover:text-[#14261C] cursor-pointer"
            >
              Labour Board
            </button>
            <button
              type="button"
              onClick={() => navigateTo("about")}
              className="hover:text-[#14261C] cursor-pointer"
            >
              Team &amp; About
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
