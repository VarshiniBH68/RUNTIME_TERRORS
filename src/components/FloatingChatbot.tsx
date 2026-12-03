import { useState, type FormEvent } from "react";
import { MessageSquare, Mic, MicOff, Send, Volume2, VolumeX, X } from "lucide-react";
import { getLanguageOption } from "../data/indianLanguages";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import type { AiStatusResponse, ChatMessage, CropInputParams, CropProfile } from "../types/agri";
import { buildDemoAssistantReply } from "../utils/demoAssistant";

interface FloatingChatbotProps {
  selectedCrop: CropProfile;
  fieldInput: CropInputParams;
  aiStatus: AiStatusResponse;
  languageCode: string;
}

export function FloatingChatbot({
  selectedCrop,
  fieldInput,
  aiStatus,
  languageCode,
}: FloatingChatbotProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeLang = getLanguageOption(languageCode);
  const voice = useVoiceAssistant(activeLang.speechLocale);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    setMessages((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        sourceMode: aiStatus.mode,
      },
    ]);
    setInput("");
    setLoading(true);

    if (!aiStatus.configured) {
      setTimeout(() => {
        const reply = buildDemoAssistantReply(trimmed, selectedCrop, fieldInput);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: reply,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            sourceMode: "demo",
          },
        ]);
        setLoading(false);
      }, 240);
      return;
    }

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          provider: "auto",
          targetLanguage: `${activeLang.name} (${activeLang.nativeName})`,
          history: messages.slice(-4).map((m) => ({ role: m.role, content: m.content })),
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
      };
      if (!response.ok) {
        setErrorMsg(data.error || "Unable to get reply.");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: data.reply || "",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            sourceMode: data.mode || "gemini",
          },
        ]);
      }
    } catch {
      setErrorMsg("Network error reaching chatbot.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AgriSage AI Chatbot"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] rounded-lg shadow-lg hover:bg-[#166534] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Farm Chat</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[340px] sm:w-[380px] max-w-[calc(100vw-2rem)] bg-white border border-[#DCE5DC] rounded-xl shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-[#14261C] text-white flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-semibold">AgriSage Quick Chatbot</p>
              <p className="text-[11px] text-emerald-200">
                {aiStatus.configured ? "Server AI Connected" : "Demo Rules Mode"} ·{" "}
                {activeLang.name}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close chatbot"
              onClick={() => {
                setOpen(false);
                voice.stopSpeaking();
              }}
              className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-72 overflow-y-auto p-3.5 space-y-3 bg-[#F8FAF8]">
            {messages.length === 0 ? (
              <div className="text-xs text-[#3D5245] space-y-2 py-4">
                <p className="font-semibold text-[#14261C]">
                  Ask a quick question about {selectedCrop.name}
                </p>
                <p>
                  Type or tap the mic to ask in {activeLang.name} ({activeLang.nativeName}).
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                      m.role === "user"
                        ? "bg-[#15803D] text-white"
                        : "bg-white border border-[#DCE5DC] text-[#14261C]"
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.role === "assistant" && voice.ttsSupported && (
                    <button
                      type="button"
                      onClick={() =>
                        voice.isSpeaking ? voice.stopSpeaking() : voice.speakText(m.content)
                      }
                      className="mt-1 text-[11px] font-medium text-[#15803D] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {voice.isSpeaking ? (
                        <VolumeX className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                      <span>{voice.isSpeaking ? "Stop" : "Listen"}</span>
                    </button>
                  )}
                </div>
              ))
            )}
            {loading && <p className="text-xs text-[#4F6356]">Thinking...</p>}
            {errorMsg && <p className="text-xs text-[#B91C1C]">{errorMsg}</p>}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2.5 border-t border-[#E2E8E2] bg-white flex items-center gap-2"
          >
            <button
              type="button"
              aria-label="Voice input"
              onClick={() => {
                if (voice.isListening) voice.stopListening();
                else voice.startListening((t) => void sendMessage(t));
              }}
              className={`p-2 rounded-lg border shrink-0 cursor-pointer ${
                voice.isListening
                  ? "bg-[#B91C1C] text-white border-[#B91C1C]"
                  : "bg-[#F8FAF8] text-[#15803D] border-[#DCE5DC]"
              }`}
            >
              {voice.isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a farming question..."
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#F8FAF8] border border-[#DCE5DC] rounded-lg"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send chat message"
              className="p-2 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
