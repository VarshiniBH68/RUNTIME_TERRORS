import { useState, type ReactNode } from "react";
import {
  BookOpen,
  Building2,
  CloudRain,
  Home,
  Info,
  Landmark,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquare,
  ScanSearch,
  Sprout,
  Users,
  X,
} from "lucide-react";
import { TranslatorVoiceBar } from "./TranslatorVoiceBar";
import { getLocalizedUi } from "../data/indianLanguages";
import type { AiStatusResponse, CropProfile, ModuleId } from "../types/agri";

interface AppShellProps {
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  selectedCrop: CropProfile;
  aiStatus: AiStatusResponse;
  languageCode: string;
  onChangeLanguage: (code: string) => void;
  easyReadMode: boolean;
  onToggleEasyRead: () => void;
  onVoiceQuestion: (spokenText: string) => void;
  children: ReactNode;
}

interface NavItem {
  id: ModuleId;
  fallbackLabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", fallbackLabel: "Dashboard", icon: LayoutDashboard },
  { id: "recommend", fallbackLabel: "Crop Advisor", icon: Sprout },
  { id: "soil", fallbackLabel: "Soil Photo Rate", icon: Layers },
  { id: "assistant", fallbackLabel: "AI Assistant", icon: MessageSquare },
  { id: "health", fallbackLabel: "Crop Health", icon: ScanSearch },
  { id: "weather", fallbackLabel: "Weather & Water", icon: CloudRain },
  { id: "departments", fallbackLabel: "Agri Dept Nearby", icon: Building2 },
  { id: "schemes", fallbackLabel: "Schemes, Loans & Biotech", icon: Landmark },
  { id: "labour", fallbackLabel: "Labour Work Board", icon: Users },
  { id: "tips", fallbackLabel: "Farming Tips", icon: BookOpen },
  { id: "about", fallbackLabel: "About", icon: Info },
];

export function AppShell({
  activeModule,
  onSelectModule,
  selectedCrop,
  aiStatus,
  languageCode,
  onChangeLanguage,
  easyReadMode,
  onToggleEasyRead,
  onVoiceQuestion,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const localized = getLocalizedUi(languageCode);
  const getLabel = (item: NavItem) => localized.navLabels[item.id] ?? item.fallbackLabel;

  const currentNav = NAV_ITEMS.find((item) => item.id === activeModule);
  const pageTitle = currentNav ? getLabel(currentNav) : "Dashboard";

  const handleNavClick = (id: ModuleId) => {
    setSidebarOpen(false);
    onSelectModule(id);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8E2]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8E2]">
        <button
          type="button"
          onClick={() => handleNavClick("landing")}
          className="font-display text-lg font-bold tracking-tight text-[#14261C] whitespace-nowrap cursor-pointer"
        >
          AgriSage AI
        </button>
        <button
          type="button"
          aria-label="Close navigation drawer"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-[#3D5245] hover:bg-[#F1F5F1] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Workspace modules" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#EAF4ED] text-[#15803D] font-semibold"
                  : "text-[#3D5245] hover:bg-[#F4F7F4] hover:text-[#14261C]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{getLabel(item)}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E2E8E2] space-y-3 bg-[#FAFCFA]">
        <div>
          <p className="text-xs text-[#4F6356]">Active Farm Crop</p>
          <p className="text-sm font-semibold text-[#14261C] mt-0.5 truncate">
            {selectedCrop.name}
          </p>
          <p className="text-xs text-[#4F6356] mt-0.5">
            {selectedCrop.waterDemand} water · {selectedCrop.growthDurationDays}
          </p>
        </div>

        <div className="pt-2 border-t border-[#E8EEE8] flex items-center justify-between text-xs text-[#4F6356]">
          <span>AI Engine</span>
          <span className="font-medium text-[#14261C]">
            {aiStatus.geminiConfigured
              ? "Gemini Live"
              : aiStatus.claudeConfigured
                ? "Claude Live"
                : "Demo Mode"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleNavClick("landing")}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#3D5245] bg-white border border-[#DCE5DC] rounded-lg hover:bg-[#F4F7F4] transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Landing Overview</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex bg-[#F8FAF8] text-[#14261C] ${
        easyReadMode ? "text-[17px]" : ""
      }`}
    >
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8E2] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCE5DC] text-[#14261C] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#4F6356] whitespace-nowrap">
                AgriSage Workspace
              </span>
              <span className="hidden sm:inline text-[#9BB0A1]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-[#14261C] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectModule("schemes")}
              className="hidden sm:inline-flex px-3 py-2 text-xs font-semibold text-[#14261C] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#EAF0EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Schemes & Loans
            </button>
            <button
              type="button"
              onClick={() => onSelectModule("soil")}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Soil Photo Rate
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 pb-20">
          <div className="max-w-6xl mx-auto space-y-6">
            <TranslatorVoiceBar
              languageCode={languageCode}
              onChangeLanguage={onChangeLanguage}
              easyReadMode={easyReadMode}
              onToggleEasyRead={onToggleEasyRead}
              aiStatus={aiStatus}
              onAskVoiceQuestion={onVoiceQuestion}
            />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
