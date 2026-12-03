import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Mic, MicOff, Send, Trash2, Volume2, VolumeX } from "lucide-react";
import { getLanguageOption } from "../data/indianLanguages";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type {
  AiProviderChoice,
  AiStatusResponse,
  ChatMessage,
  CropInputParams,
  CropProfile,
} from "../types/agri";
import { buildDemoAssistantReply } from "../utils/demoAssistant";

interface AiAssistantModuleProps {
  selectedCrop: CropProfile;
  fieldInput: CropInputParams;
  aiStatus: AiStatusResponse;
  languageCode: string;
  queuedVoicePrompt?: string | null;
  onConsumeQueuedPrompt?: () => void;
}

const STARTER_PROMPTS = [
  "How should I schedule irrigation for my selected crop this week?",
  "What organic steps help balance nitrogen and soil pH?",
  "Which government schemes or KCC loans can help small farmers?",
  "How can I reduce fungal leaf disease naturally?",
];

export function AiAssistantModule({
  selectedCrop,
  fieldInput,
  aiStatus,
  languageCode,
  queuedVoicePrompt,
  onConsumeQueuedPrompt,
}: AiAssistantModuleProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [provider, setProvider] = useState<AiProviderChoice>("auto");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) {
      setErrorMessage("Please enter or speak a farming question before sending.");
      return;
    }

    setErrorMessage(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      sourceMode: aiStatus.mode,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsSending(true);

    const effectiveNoKey =
      (provider === "auto" && !aiStatus.configured) ||
      (provider === "gemini" && !aiStatus.geminiConfigured) ||
      (provider === "claude" && !aiStatus.claudeConfigured);

    if (effectiveNoKey && provider === "auto") {
      setTimeout(() => {
        const demoReply = buildDemoAssistantReply(trimmed, selectedCrop, fieldInput);
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: demoReply,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            sourceMode: "demo",
          },
        ]);
        setIsSending(false);
      }, 250);
      return;
    }

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          provider,
          targetLanguage: `${activeLang.name} (${activeLang.nativeName})`,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          farmContext: {
            selectedCrop: selectedCrop.name,
            soilType: fieldInput.soilType,
            season: fieldInput.season,
            location: fieldInput.location,
          },
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        mode?: "gemini" | "claude";
        error?: string;
        code?: string;
      };

      if (!response.ok) {
        if (data.code === "GEMINI_NOT_CONFIGURED") {
          const demoReply = buildDemoAssistantReply(trimmed, selectedCrop, fieldInput);
          setMessages((prev) => [
            ...prev,
            {
              id: `assistant-${Date.now()}`,
              role: "assistant",
              content: demoReply,
              timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              sourceMode: "demo",
            },
          ]);
        } else if (data.code === "PROVIDER_NOT_CONFIGURED") {
          setErrorMessage(
            `${data.error} Add the server key in Settings > Secrets (or switch provider to Auto / Demo).`
          );
        } else {
          setErrorMessage(data.error || "Unable to reach the AI assistant right now.");
        }
        setIsSending(false);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply || "No answer text returned.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          sourceMode: data.mode || "gemini",
        },
      ]);
    } catch {
      setErrorMessage("Network error reaching the server AI endpoint. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (queuedVoicePrompt && queuedVoicePrompt.trim()) {
      void sendQuestion(queuedVoicePrompt);
      onConsumeQueuedPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedVoicePrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputValue);
  };

  return (
    <div className="space-y-6">
      {/* Provider & Status Banner */}
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#15803D]">
            {aiStatus.configured
              ? `Server AI Ready · Gemini: ${aiStatus.geminiConfigured ? "Connected" : "Not Set"} · Claude: ${aiStatus.claudeConfigured ? "Connected" : "Not Set"}`
              : "Demo Assistant Active · Offline Agronomic Rules"}
          </p>
          <p className="text-xs text-[#3D5245] leading-relaxed">
            Responding in <strong className="text-[#14261C]">{activeLang.name} ({activeLang.nativeName})</strong>.
            All Gemini & Claude keys stay securely on the server via Settings &gt; Secrets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#EFF4EF] rounded-lg">
            {(
              [
                { id: "auto", label: "Auto" },
                { id: "gemini", label: "Gemini" },
                { id: "claude", label: "Claude" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProvider(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  provider === opt.id
                    ? "bg-white text-[#14261C] shadow-sm"
                    : "text-[#4F6356] hover:text-[#14261C]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setErrorMessage(null);
                voice.stopSpeaking();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#3D5245] bg-[#F4F7F4] border border-[#DCE5DC] rounded-lg hover:bg-[#E9EFE9] whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="bg-white border border-[#E2E8E2] rounded-xl flex flex-col min-h-[500px] max-h-[660px]">
        <div className="px-6 py-3.5 border-b border-[#EEF2EE] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F6356]">
          <span>
            Active context: <strong className="text-[#14261C]">{selectedCrop.name}</strong> ·{" "}
            {fieldInput.soilType} · {fieldInput.season}
          </span>
          <span>Tap the speaker button on any reply to hear it read aloud</span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="py-8 max-w-xl mx-auto text-center space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#14261C]">
                  Ask AgriSage by text or voice
                </h2>
                <p className="text-sm text-[#3D5245]">
                  Ask about crop selection, irrigation, soil care, schemes, or pest prevention in{" "}
                  {activeLang.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendQuestion(prompt)}
                    className="p-3.5 text-xs font-medium text-[#14261C] bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg hover:border-[#15803D] hover:bg-[#F1F7F2] transition-colors text-left cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-[#15803D] text-white"
                      : "bg-[#F4F7F4] text-[#14261C] border border-[#DCE5DC]"
                  }`}
                >
                  {msg.content}
                </div>
                <div className="flex items-center gap-3 mt-1 px-1 text-[11px] text-[#4F6356]">
                  <span>
                    {msg.role === "user"
                      ? "Farmer"
                      : msg.sourceMode === "claude"
                        ? "AgriSage AI (Claude)"
                        : msg.sourceMode === "gemini"
                          ? "AgriSage AI (Gemini)"
                          : "AgriSage Demo Rules"}{" "}
                    · {msg.timestamp}
                  </span>
                  {msg.role === "assistant" && voice.ttsSupported && (
                    <button
                      type="button"
                      onClick={() =>
                        voice.isSpeaking ? voice.stopSpeaking() : voice.speakText(msg.content)
                      }
                      className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline cursor-pointer"
                    >
                      {voice.isSpeaking ? (
                        <>
                          <VolumeX className="w-3 h-3" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}

          {isSending && (
            <div className="flex items-start">
              <div className="bg-[#F4F7F4] border border-[#DCE5DC] rounded-xl px-4 py-3 text-sm text-[#4F6356]">
                Preparing agricultural guidance...
              </div>
            </div>
          )}
        </div>

        {(errorMessage || voice.voiceError) && (
          <div className="mx-6 mb-3 px-4 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage || voice.voiceError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#EEF2EE] flex items-center gap-2.5"
        >
          <button
            type="button"
            aria-label={voice.isListening ? "Stop voice input" : "Speak question"}
            onClick={() => {
              if (voice.isListening) {
                voice.stopListening();
              } else {
                voice.startListening((transcript) => {
                  setInputValue(transcript);
                  void sendQuestion(transcript);
                });
              }
            }}
            className={`p-2.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
              voice.isListening
                ? "bg-[#B91C1C] text-white border-[#B91C1C]"
                : "bg-[#F8FAF8] text-[#15803D] border-[#DCE5DC] hover:bg-[#EAF4ED]"
            }`}
          >
            {voice.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Type or speak in ${activeLang.name}...`}
            className="flex-1 min-w-0 px-4 py-2.5 text-sm bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg text-[#14261C] focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />

          <button
            type="submit"
            disabled={isSending}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
