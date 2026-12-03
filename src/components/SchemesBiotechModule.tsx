import { useState, type FormEvent } from "react";
import { Calculator, Dna, Landmark, Plus, Volume2, VolumeX } from "lucide-react";
import { getLanguageOption } from "../data/indianLanguages";
import { BIOTECH_INFO_ITEMS, LOAN_PROGRAMS, NATIONAL_SCHEMES } from "../data/indiaAgriResources";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type { BiotechInfoItem, SchemeItem } from "../types/agri";

interface SchemesBiotechModuleProps {
  languageCode: string;
}

type HubTab = "schemes" | "loans" | "biotech";

export function SchemesBiotechModule({ languageCode }: SchemesBiotechModuleProps) {
  const [activeTab, setActiveTab] = useState<HubTab>("schemes");
  const [schemes, setSchemes] = useState<SchemeItem[]>(NATIONAL_SCHEMES);
  const [biotechList, setBiotechList] = useState<BiotechInfoItem[]>(BIOTECH_INFO_ITEMS);

  // Add custom scheme form
  const [showAddScheme, setShowAddScheme] = useState(false);
  const [newSchemeName, setNewSchemeName] = useState("");
  const [newSchemeBenefit, setNewSchemeBenefit] = useState("");
  const [newSchemeEligibility, setNewSchemeEligibility] = useState("");
  const [schemeFormError, setSchemeFormError] = useState<string | null>(null);

  // Add custom biotech info form
  const [showAddBiotech, setShowAddBiotech] = useState(false);
  const [newBioTitle, setNewBioTitle] = useState("");
  const [newBioBenefit, setNewBioBenefit] = useState("");
  const [bioFormError, setBioFormError] = useState<string | null>(null);

  // Loan EMI estimator state
  const [loanAmount, setLoanAmount] = useState(100000);
  const [interestRate, setInterestRate] = useState(7);
  const [tenureMonths, setTenureMonths] = useState(12);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const monthlyRate = interestRate / 12 / 100;
  const estimatedMonthlyPayment =
    loanAmount > 0 && tenureMonths > 0
      ? monthlyRate === 0
        ? Math.round(loanAmount / tenureMonths)
        : Math.round(
            (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
              (Math.pow(1 + monthlyRate, tenureMonths) - 1)
          )
      : 0;

  const handleAddScheme = (e: FormEvent) => {
    e.preventDefault();
    if (!newSchemeName.trim() || !newSchemeBenefit.trim()) {
      setSchemeFormError("Enter both the scheme title and benefit summary.");
      return;
    }
    setSchemeFormError(null);
    setSchemes((prev) => [
      {
        id: `custom-scheme-${Date.now()}`,
        name: newSchemeName.trim(),
        level: "Farmer-Added Note",
        benefitSummary: newSchemeBenefit.trim(),
        eligibility: newSchemeEligibility.trim() || "Check with local Agriculture Office / CSC.",
        howToApply: "Verify local circular at your Panchayat or District Agriculture Office.",
      },
      ...prev,
    ]);
    setNewSchemeName("");
    setNewSchemeBenefit("");
    setNewSchemeEligibility("");
    setShowAddScheme(false);
  };

  const handleAddBiotech = (e: FormEvent) => {
    e.preventDefault();
    if (!newBioTitle.trim() || !newBioBenefit.trim()) {
      setBioFormError("Enter both the biotech topic title and farmer benefit.");
      return;
    }
    setBioFormError(null);
    setBiotechList((prev) => [
      {
        id: `custom-bio-${Date.now()}`,
        title: newBioTitle.trim(),
        focusArea: "Diagnostics & Tech",
        farmerBenefit: newBioBenefit.trim(),
        usageGuidance: "Confirm regional suitability with your Krishi Vigyan Kendra before adopting.",
      },
      ...prev,
    ]);
    setNewBioTitle("");
    setNewBioBenefit("");
    setShowAddBiotech(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#15803D]">
            National Schemes · Farmer Loans · New Agri-Biotech Info
          </p>
          <h2 className="font-display text-xl font-bold text-[#14261C]">
            Government schemes, farm credit options, and modern biotechnology updates
          </h2>
          <p className="text-xs text-[#3D5245]">
            Summaries below are reference guides for awareness. Confirm current eligibility, subsidy
            caps, and bank rates with your official portal or nearest Agriculture Department.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFF4EF] rounded-lg self-start shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("schemes")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "schemes"
                ? "bg-white text-[#14261C] shadow-sm"
                : "text-[#4F6356] hover:text-[#14261C]"
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>National Schemes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("loans")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "loans"
                ? "bg-white text-[#14261C] shadow-sm"
                : "text-[#4F6356] hover:text-[#14261C]"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Loans & EMI</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("biotech")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "biotech"
                ? "bg-white text-[#14261C] shadow-sm"
                : "text-[#4F6356] hover:text-[#14261C]"
            }`}
          >
            <Dna className="w-3.5 h-3.5" />
            <span>New Biotech</span>
          </button>
        </div>
      </div>

      {/* TAB 1: National Schemes */}
      {activeTab === "schemes" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#4F6356]">
              Showing {schemes.length} schemes & local notes
            </p>
            <button
              type="button"
              onClick={() => setShowAddScheme((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddScheme ? "Close Form" : "Add Scheme Note"}</span>
            </button>
          </div>

          {showAddScheme && (
            <form
              onSubmit={handleAddScheme}
              className="bg-white border border-[#15803D] rounded-xl p-5 space-y-3"
            >
              <h3 className="font-display text-sm font-bold text-[#14261C]">
                Add National or State Scheme Note
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newSchemeName}
                  onChange={(e) => setNewSchemeName(e.target.value)}
                  placeholder="Scheme Name (e.g., State Drip Subsidy)"
                  className="px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
                <input
                  type="text"
                  value={newSchemeEligibility}
                  onChange={(e) => setNewSchemeEligibility(e.target.value)}
                  placeholder="Who is eligible (optional)"
                  className="px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                value={newSchemeBenefit}
                onChange={(e) => setNewSchemeBenefit(e.target.value)}
                placeholder="Describe benefit, subsidy amount, or support..."
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
              />
              {schemeFormError && <p className="text-xs text-[#B91C1C]">{schemeFormError}</p>}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
              >
                Save Scheme to Menu
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.map((scheme) => (
              <article
                key={scheme.id}
                className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-[#4F6356]">{scheme.level}</p>
                    {voice.ttsSupported && (
                      <button
                        type="button"
                        onClick={() => {
                          const text = `${scheme.name}. ${scheme.benefitSummary} Eligibility: ${scheme.eligibility}`;
                          if (voice.isSpeaking) voice.stopSpeaking();
                          else voice.speakText(text);
                        }}
                        className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {voice.isSpeaking ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14261C]">{scheme.name}</h3>
                  <p className="text-sm text-[#3D5245] leading-relaxed">{scheme.benefitSummary}</p>
                </div>

                <div className="pt-3 border-t border-[#EEF2EE] space-y-1.5 text-xs text-[#3D5245]">
                  <p>
                    <strong className="text-[#14261C]">Eligibility:</strong> {scheme.eligibility}
                  </p>
                  <p>
                    <strong className="text-[#14261C]">How to Apply:</strong> {scheme.howToApply}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Loans & EMI Estimator */}
      {activeTab === "loans" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#14261C]">
                Farmer Loan Repayment Estimator
              </h3>
              <p className="text-xs text-[#4F6356] mt-0.5">
                Illustrative planning calculator only — confirm actual bank terms before borrowing
              </p>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#14261C]">Loan Amount (₹)</span>
              <input
                type="number"
                min={5000}
                max={10000000}
                step={5000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Interest (% p.a.)</span>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Tenure (Months)</span>
                <input
                  type="number"
                  min={3}
                  max={120}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>
            </div>

            <div className="p-4 rounded-xl bg-[#F4FAF5] border border-[#CBE5D3] space-y-1">
              <p className="text-xs text-[#3D5245]">Estimated Monthly Equivalent</p>
              <p className="font-mono text-2xl font-bold text-[#15803D] tabular-nums">
                ₹{estimatedMonthlyPayment.toLocaleString("en-IN")} / month
              </p>
              <p className="text-[11px] text-[#4F6356] tabular-nums">
                Total estimated repayment: ₹
                {(estimatedMonthlyPayment * tenureMonths).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {LOAN_PROGRAMS.map((loan) => (
              <article
                key={loan.id}
                className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3"
              >
                <p className="text-xs text-[#4F6356]">{loan.providerType}</p>
                <h3 className="font-display text-lg font-bold text-[#14261C]">{loan.name}</h3>
                <p className="text-sm text-[#3D5245]">{loan.purpose}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EEF2EE] text-xs">
                  <div>
                    <p className="text-[#4F6356]">Reference Interest Note</p>
                    <p className="font-medium text-[#14261C] mt-0.5">{loan.typicalInterestNote}</p>
                  </div>
                  <div>
                    <p className="text-[#4F6356]">Documents Typically Needed</p>
                    <p className="font-medium text-[#14261C] mt-0.5">
                      {loan.documentsNeeded.join(", ")}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: New Agri-Biotech Info */}
      {activeTab === "biotech" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#4F6356]">
              Practical biotechnology & bio-input updates ({biotechList.length})
            </p>
            <button
              type="button"
              onClick={() => setShowAddBiotech((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddBiotech ? "Close Form" : "Add Biotech Update"}</span>
            </button>
          </div>

          {showAddBiotech && (
            <form
              onSubmit={handleAddBiotech}
              className="bg-white border border-[#15803D] rounded-xl p-5 space-y-3"
            >
              <h3 className="font-display text-sm font-bold text-[#14261C]">
                Add New Biotech or Seed Note
              </h3>
              <input
                type="text"
                value={newBioTitle}
                onChange={(e) => setNewBioTitle(e.target.value)}
                placeholder="Biotech Title (e.g., Drought-Tolerant Chickpea Variety)"
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
              />
              <textarea
                rows={2}
                value={newBioBenefit}
                onChange={(e) => setNewBioBenefit(e.target.value)}
                placeholder="How does it help farmers in the field?"
                className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
              />
              {bioFormError && <p className="text-xs text-[#B91C1C]">{bioFormError}</p>}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
              >
                Save Biotech Info
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {biotechList.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-[#4F6356]">{item.focusArea}</p>
                    {voice.ttsSupported && (
                      <button
                        type="button"
                        onClick={() => {
                          const text = `${item.title}. ${item.farmerBenefit} Field guidance: ${item.usageGuidance}`;
                          if (voice.isSpeaking) voice.stopSpeaking();
                          else voice.speakText(text);
                        }}
                        className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14261C]">{item.title}</h3>
                  <p className="text-sm text-[#3D5245] leading-relaxed">{item.farmerBenefit}</p>
                </div>

                <div className="pt-3 border-t border-[#EEF2EE] text-xs text-[#3D5245]">
                  <strong className="text-[#15803D]">Field Guidance: </strong>
                  {item.usageGuidance}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
