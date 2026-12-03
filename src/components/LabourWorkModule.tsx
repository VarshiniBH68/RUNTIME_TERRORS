import { useState, type FormEvent } from "react";
import { Briefcase, CheckCircle2, MapPin, Plus, UserCheck, Users } from "lucide-react";
import { INITIAL_LABOUR_PROFILES, INITIAL_WORK_POSTINGS } from "../data/indiaAgriResources";
import type { FarmWorkPosting, LabourWorkerProfile } from "../types/agri";

const TASK_CATEGORIES: FarmWorkPosting["taskCategory"][] = [
  "Sowing",
  "Harvesting",
  "Weeding",
  "Irrigation Setup",
  "Grading & Packing",
];

export function LabourWorkModule() {
  const [accountMode, setAccountMode] = useState<"worker" | "employer">("worker");
  const [workPostings, setWorkPostings] = useState<FarmWorkPosting[]>(INITIAL_WORK_POSTINGS);
  const [workerProfiles, setWorkerProfiles] = useState<LabourWorkerProfile[]>(
    INITIAL_LABOUR_PROFILES
  );
  const [activeWorkerName, setActiveWorkerName] = useState("Ramesh Kumar");
  const [districtFilter, setDistrictFilter] = useState("");
  const [taskFilter, setTaskFilter] = useState<"All" | FarmWorkPosting["taskCategory"]>("All");

  // Worker Account registration state
  const [workerNameInput, setWorkerNameInput] = useState("");
  const [workerDistrictInput, setWorkerDistrictInput] = useState("");
  const [workerSkillsInput, setWorkerSkillsInput] = useState("Harvesting, Sowing");
  const [workerAvailabilityInput, setWorkerAvailabilityInput] = useState("Available this week");
  const [workerPhoneInput, setWorkerPhoneInput] = useState("");
  const [workerFormMessage, setWorkerFormMessage] = useState<string | null>(null);

  // Post Farm Work form state
  const [jobTitle, setJobTitle] = useState("");
  const [jobCategory, setJobCategory] = useState<FarmWorkPosting["taskCategory"]>("Harvesting");
  const [jobLocation, setJobLocation] = useState("");
  const [jobDistrict, setJobDistrict] = useState("");
  const [jobWindow, setJobWindow] = useState("");
  const [jobWorkers, setJobWorkers] = useState(4);
  const [jobWage, setJobWage] = useState("₹500 / day");
  const [jobPoster, setJobPoster] = useState("");
  const [jobFormError, setJobFormError] = useState<string | null>(null);

  const handleRegisterWorker = (e: FormEvent) => {
    e.preventDefault();
    if (!workerNameInput.trim() || !workerDistrictInput.trim()) {
      setWorkerFormMessage("Please enter your full name and village/district.");
      return;
    }

    const newProfile: LabourWorkerProfile = {
      id: `worker-${Date.now()}`,
      fullName: workerNameInput.trim(),
      villageOrDistrict: workerDistrictInput.trim(),
      skills: workerSkillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      availability: workerAvailabilityInput.trim() || "Available immediately",
      phoneNote: workerPhoneInput.trim() || "Contact via Village Farm Desk",
    };

    setWorkerProfiles((prev) => [newProfile, ...prev]);
    setActiveWorkerName(newProfile.fullName);
    setWorkerNameInput("");
    setWorkerDistrictInput("");
    setWorkerPhoneInput("");
    setWorkerFormMessage(
      `Labour account activated for ${newProfile.fullName}. You can now apply for open work below.`
    );
  };

  const handleApplyForWork = (postingId: string) => {
    setWorkPostings((prev) =>
      prev.map((post) => {
        if (post.id !== postingId) return post;
        if (post.applicants.includes(activeWorkerName)) return post;
        const nextApplicants = [...post.applicants, activeWorkerName];
        const nextStatus =
          nextApplicants.length >= post.workersNeeded ? "Filled" : "Open";
        return {
          ...post,
          applicants: nextApplicants,
          status: nextStatus,
        };
      })
    );
  };

  const handleCreatePosting = (e: FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobDistrict.trim() || !jobWindow.trim()) {
      setJobFormError("Enter task title, district, and timing window.");
      return;
    }
    setJobFormError(null);
    const nextPost: FarmWorkPosting = {
      id: `work-${Date.now()}`,
      title: jobTitle.trim(),
      taskCategory: jobCategory,
      location: jobLocation.trim() || jobDistrict.trim(),
      district: jobDistrict.trim(),
      dateWindow: jobWindow.trim(),
      workersNeeded: Math.max(1, jobWorkers),
      wageOrExchangeNote: jobWage.trim() || "Standard local rate",
      postedBy: jobPoster.trim() || "Local Farmer",
      status: "Open",
      applicants: [],
    };
    setWorkPostings((prev) => [nextPost, ...prev]);
    setJobTitle("");
    setJobLocation("");
    setJobDistrict("");
    setJobWindow("");
    setJobPoster("");
  };

  const filteredJobs = workPostings.filter((post) => {
    const matchesTask = taskFilter === "All" || post.taskCategory === taskFilter;
    const d = districtFilter.trim().toLowerCase();
    const matchesDistrict =
      !d ||
      post.district.toLowerCase().includes(d) ||
      post.location.toLowerCase().includes(d) ||
      post.title.toLowerCase().includes(d);
    return matchesTask && matchesDistrict;
  });

  return (
    <div className="space-y-6">
      {/* Header & Role Toggle */}
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#15803D]">
            Farm Labour Account & Available Work Board (DEMO Prototype)
          </p>
          <h2 className="font-display text-xl font-bold text-[#14261C]">
            Connect agricultural workers with open local farm work
          </h2>
          <p className="text-xs text-[#3D5245]">
            Switch between Worker Account (register skills & apply for free/available farm jobs) and
            Farmer Employer View (post work opportunities & see applicants). Demo profiles are
            pre-loaded for evaluation.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFF4EF] rounded-lg self-start shrink-0">
          <button
            type="button"
            onClick={() => setAccountMode("worker")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              accountMode === "worker"
                ? "bg-white text-[#14261C] shadow-sm"
                : "text-[#4F6356] hover:text-[#14261C]"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Labour Account</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountMode("employer")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              accountMode === "employer"
                ? "bg-white text-[#14261C] shadow-sm"
                : "text-[#4F6356] hover:text-[#14261C]"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Post Farm Work</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Account / Post Work Form */}
        <div className="lg:col-span-5 space-y-5">
          {accountMode === "worker" ? (
            <form
              onSubmit={handleRegisterWorker}
              className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-4"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-[#14261C]">
                  Create / Switch Labour Account
                </h3>
                <p className="text-xs text-[#4F6356] mt-0.5">
                  Active worker applying as:{" "}
                  <strong className="text-[#15803D]">{activeWorkerName}</strong>
                </p>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Worker Name</span>
                <input
                  type="text"
                  value={workerNameInput}
                  onChange={(e) => setWorkerNameInput(e.target.value)}
                  placeholder="e.g., Kavita Bai"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Village / District</span>
                <input
                  type="text"
                  value={workerDistrictInput}
                  onChange={(e) => setWorkerDistrictInput(e.target.value)}
                  placeholder="e.g., Pune / Ludhiana"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Farm Skills</span>
                <input
                  type="text"
                  value={workerSkillsInput}
                  onChange={(e) => setWorkerSkillsInput(e.target.value)}
                  placeholder="e.g., Harvesting, Weeding, Drip Setup"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Availability</span>
                  <input
                    type="text"
                    value={workerAvailabilityInput}
                    onChange={(e) => setWorkerAvailabilityInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Contact Note</span>
                  <input
                    type="text"
                    value={workerPhoneInput}
                    onChange={(e) => setWorkerPhoneInput(e.target.value)}
                    placeholder="Phone or FPO desk"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
              </div>

              {workerFormMessage && (
                <p className="text-xs text-[#15803D] bg-[#EAF4ED] rounded-lg p-2.5">
                  {workerFormMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Save Labour Account
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleCreatePosting}
              className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-4"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-[#14261C]">
                  Post Available Farm Work
                </h3>
                <p className="text-xs text-[#4F6356] mt-0.5">
                  Let nearby farm workers know where work is available
                </p>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Work Title</span>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Maize Weeding & Mulching"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Task Category</span>
                  <select
                    value={jobCategory}
                    onChange={(e) =>
                      setJobCategory(e.target.value as FarmWorkPosting["taskCategory"])
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  >
                    {TASK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Workers Needed</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={jobWorkers}
                    onChange={(e) => setJobWorkers(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">District</span>
                  <input
                    type="text"
                    value={jobDistrict}
                    onChange={(e) => setJobDistrict(e.target.value)}
                    placeholder="e.g., Coimbatore"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Village / Plot</span>
                  <input
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="e.g., East Canal Road"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Date / Hours</span>
                  <input
                    type="text"
                    value={jobWindow}
                    onChange={(e) => setJobWindow(e.target.value)}
                    placeholder="e.g., Tomorrow · 3 days"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#14261C]">Wage / Terms</span>
                  <input
                    type="text"
                    value={jobWage}
                    onChange={(e) => setJobWage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#14261C]">Farmer / FPO Name</span>
                <input
                  type="text"
                  value={jobPoster}
                  onChange={(e) => setJobPoster(e.target.value)}
                  placeholder="Optional name"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
                />
              </label>

              {jobFormError && <p className="text-xs text-[#B91C1C]">{jobFormError}</p>}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Work Listing</span>
              </button>
            </form>
          )}

          {/* Registered Demo Labour Directory */}
          <div className="bg-white border border-[#E2E8E2] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-[#14261C] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#15803D]" />
                <span>Registered Workers ({workerProfiles.length})</span>
              </h4>
            </div>
            <div className="divide-y divide-[#EEF2EE] text-xs">
              {workerProfiles.map((worker) => (
                <div key={worker.id} className="py-2.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#14261C]">{worker.fullName}</p>
                    <p className="text-[#4F6356]">
                      {worker.villageOrDistrict} · {worker.skills.join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveWorkerName(worker.fullName)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      activeWorkerName === worker.fullName
                        ? "bg-[#EAF4ED] text-[#15803D]"
                        : "bg-[#F4F7F4] text-[#3D5245] hover:text-[#14261C]"
                    }`}
                  >
                    {activeWorkerName === worker.fullName ? "Active" : "Use"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Available Farm Work Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={taskFilter}
              onChange={(e) =>
                setTaskFilter(e.target.value as "All" | FarmWorkPosting["taskCategory"])
              }
              className="px-3 py-2 text-xs font-medium bg-white border border-[#DCE5DC] rounded-lg text-[#14261C]"
            >
              <option value="All">All Task Types</option>
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="Filter by district or task (e.g., Pune, Paddy)..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-[#DCE5DC] rounded-lg text-[#14261C]"
            />
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-white border border-[#E2E8E2] rounded-xl p-8 text-center space-y-2">
              <p className="font-display font-semibold text-[#14261C]">
                No farm work postings match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setTaskFilter("All");
                  setDistrictFilter("");
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
              >
                Show All Open Work
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => {
                const alreadyApplied = job.applicants.includes(activeWorkerName);
                const remainingSpots = Math.max(0, job.workersNeeded - job.applicants.length);
                return (
                  <article
                    key={job.id}
                    className="bg-white border border-[#E2E8E2] rounded-xl p-6 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#4F6356]">
                          {job.taskCategory} · {job.status} · Posted by {job.postedBy}
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#14261C] mt-1">
                          {job.title}
                        </h3>
                        <p className="text-xs text-[#3D5245] mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                          <span>
                            {job.location}, {job.district} · {job.dateWindow}
                          </span>
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-xs font-semibold text-[#15803D]">
                          {job.wageOrExchangeNote}
                        </p>
                        <p className="font-mono text-xs text-[#4F6356] tabular-nums mt-0.5">
                          {remainingSpots} of {job.workersNeeded} slots open
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EEF2EE] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-[#4F6356]">
                        Applicants:{" "}
                        {job.applicants.length > 0 ? job.applicants.join(", ") : "None yet"}
                      </p>

                      <button
                        type="button"
                        disabled={alreadyApplied || remainingSpots === 0}
                        onClick={() => handleApplyForWork(job.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          alreadyApplied
                            ? "bg-[#EAF4ED] text-[#15803D]"
                            : remainingSpots === 0
                              ? "bg-[#F1F5F1] text-[#64748B]"
                              : "bg-[#15803D] text-white hover:bg-[#166534]"
                        }`}
                      >
                        {alreadyApplied && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>
                          {alreadyApplied
                            ? `Applied as ${activeWorkerName}`
                            : remainingSpots === 0
                              ? "All Slots Filled"
                              : `Apply for Work (${activeWorkerName})`}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
