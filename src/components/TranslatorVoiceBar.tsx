import { useState } from "react";
import { Languages, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { INDIAN_LANGUAGES, getLanguageOption } from "../data/indianLanguages";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type { AiStatusResponse } from "../types/agri";

interface TranslatorVoiceBarProps {
  languageCode: string;
  onChangeLanguage: (code: string) => void;
  easyReadMode: boolean;
  onToggleEasyRead: () => void;
  aiStatus: AiStatusResponse;
  onAskVoiceQuestion: (spokenText: string) => void;
}

export function TranslatorVoiceBar({
  languageCode,
  onChangeLanguage,
  easyReadMode,
  onToggleEasyRead,
  aiStatus,
  onAskVoiceQuestion,
}: TranslatorVoiceBarProps) {
  const [translatorOpen, setTranslatorOpen] = useState(false);
  const [sourceText, setSourceText] = useState(
    "Irrigate early in the morning and test your soil before applying urea."
  );
  const [translatedOutput, setTranslatedOutput] = useState("");
  const [translating, setTranslating] = useState(false);
  const [translateNotice, setTranslateNotice] = useState<string | null>(null);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setTranslateNotice(null);

    if (!aiStatus.geminiConfigured) {
      setTranslatedOutput("");
      setTranslateNotice(
        `Live AI translation into ${activeLang.name} (${activeLang.nativeName}) requires a server GEMINI_API_KEY. Core navigation menus already switch automatically for major Indian languages.`
      );
      return;
    }

    setTranslating(true);
    try {
      const response = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText,
          targetLanguage: `${activeLang.name} (${activeLang.nativeName})`,
        }),
      });
      const data = (await response.json()) as { translatedText?: string; error?: string };
      if (!response.ok || !data.translatedText) {
        setTranslateNotice(data.error || "Unable to translate right now.");
      } else {
        setTranslatedOutput(data.translatedText);
      }
    } catch {
      setTranslateNotice("Network error reaching the translation endpoint.");
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="bg-white border border-[#E2E8E2] rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 text-xs font-medium text-[#14261C]">
            <Languages className="w-4 h-4 text-[#15803D] shrink-0" />
            <span className="whitespace-nowrap">Language (22 Indian + EN):</span>
            <select
              value={languageCode}
              onChange={(e) => onChangeLanguage(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.nativeName}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setTranslatorOpen((prev) => !prev)}
            className="px-3 py-1.5 text-xs font-semibold text-[#15803D] bg-[#EAF4ED] rounded-lg hover:bg-[#DCEEE2] transition-colors whitespace-nowrap cursor-pointer"
          >
            {translatorOpen ? "Hide Text Translator" : "Translate Advice"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (voice.isListening) {
                voice.stopListening();
              } else {
                voice.startListening((transcript) => {
                  onAskVoiceQuestion(transcript);
                });
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              voice.isListening
                ? "bg-[#B91C1C] text-white"
                : "bg-[#15803D] text-white hover:bg-[#166534]"
            }`}
          >
            {voice.isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>Voice Ask ({activeLang.name})</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleEasyRead}
            aria-pressed={easyReadMode}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              easyReadMode
                ? "bg-[#14261C] text-white border-[#14261C]"
                : "bg-[#F8FAF8] text-[#14261C] border-[#DCE5DC] hover:bg-[#EEF3EE]"
            }`}
          >
            {easyReadMode ? "Large Text: ON" : "Large Text"}
          </button>
        </div>
      </div>

      {voice.voiceError && (
        <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
          {voice.voiceError}
        </p>
      )}

      {translatorOpen && (
        <div className="pt-3 border-t border-[#EEF2EE] grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#4F6356]">
              Farming text to translate into {activeLang.name} ({activeLang.nativeName})
            </label>
            <textarea
              rows={2}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C]"
            />
            <button
              type="button"
              onClick={() => void handleTranslate()}
              disabled={translating}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
            >
              {translating ? "Translating..." : `Translate to ${activeLang.name}`}
            </button>
          </div>

          <div className="space-y-2 bg-[#F8FAF8] border border-[#E2E8E2] rounded-lg p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4F6356]">
                Translated Output ({activeLang.nativeName})
              </span>
              {translatedOutput && voice.ttsSupported && (
                <button
                  type="button"
                  onClick={() =>
                    voice.isSpeaking ? voice.stopSpeaking() : voice.speakText(translatedOutput)
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] cursor-pointer"
                >
                  {voice.isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </>
                  )}
                </button>
              )}
            </div>
            {translatedOutput ? (
              <p className="text-sm text-[#14261C] leading-relaxed">{translatedOutput}</p>
            ) : translateNotice ? (
              <p className="text-xs text-[#B45309] leading-relaxed">{translateNotice}</p>
            ) : (
              <p className="text-xs text-[#4F6356]">
                Click Translate to convert advice into {activeLang.name} and listen aloud.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
