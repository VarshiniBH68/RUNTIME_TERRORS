import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import type { Request, Response } from "express";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = "gemini-4-hydrogen";
const CLAUDE_MODEL = "claude-sonnet-4-20250514";
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

app.use(express.json({ limit: "6mb" }));

interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

interface FarmContextInput {
  selectedCrop?: string;
  soilType?: string;
  season?: string;
  location?: string;
}

function getConfiguredGeminiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === "MY_GEMINI_API_KEY") {
    return null;
  }
  return raw;
}

function getConfiguredClaudeKey(): string | null {
  const raw = process.env.ANTHROPIC_API_KEY?.trim();
  if (!raw || raw === "MY_ANTHROPIC_API_KEY") {
    return null;
  }
  return raw;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredGeminiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const fallback = "Unable to reach the AI service right now. Please try again.";
  if (!err || typeof err !== "object") {
    return { status: 500, message: fallback };
  }
  const maybeErr = err as { status?: number; message?: string };
  const msg = typeof maybeErr.message === "string" ? maybeErr.message : fallback;
  if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message:
        "The server AI API key is invalid or lacks permission. Please verify it in Settings > Secrets.",
    };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || maybeErr.status === 429) {
    return {
      status: 429,
      message: "AI request quota reached temporarily. Please wait a moment and try again.",
    };
  }
  if (msg.includes("NOT_FOUND") || maybeErr.status === 404) {
    return {
      status: 404,
      message: "Configured AI model was not found.",
    };
  }
  return {
    status: typeof maybeErr.status === "number" && maybeErr.status >= 400 ? maybeErr.status : 500,
    message: msg,
  };
}

async function callClaudeChat(
  apiKey: string,
  systemInstruction: string,
  history: ChatHistoryItem[],
  userPrompt: string
): Promise<string> {
  const messages = [
    ...history.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    { role: "user" as const, content: userPrompt },
  ];

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 700,
      system: systemInstruction,
      messages,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    throw {
      status: response.status,
      message: `Claude API request failed (${response.status}). ${errBody.slice(0, 180)}`.trim(),
    };
  }

  const data = (await response.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const textPart = data.content?.find((c) => c.type === "text")?.text?.trim();
  if (!textPart) {
    throw { status: 502, message: "Claude returned an empty response." };
  }
  return textPart;
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get("/api/ai/status", (_req: Request, res: Response) => {
  const geminiConfigured = Boolean(getConfiguredGeminiKey());
  const claudeConfigured = Boolean(getConfiguredClaudeKey());
  const configured = geminiConfigured || claudeConfigured;
  res.json({
    configured,
    geminiConfigured,
    claudeConfigured,
    mode: geminiConfigured ? "gemini" : claudeConfigured ? "claude" : "demo",
    model: geminiConfigured ? GEMINI_MODEL : claudeConfigured ? CLAUDE_MODEL : null,
  });
});

app.post("/api/ai/chat", async (req: Request, res: Response) => {
  const body = req.body as {
    question?: unknown;
    history?: unknown;
    farmContext?: unknown;
    provider?: unknown;
    targetLanguage?: unknown;
  };

  if (typeof body?.question !== "string" || !body.question.trim()) {
    res.status(400).json({ error: "Please enter a farming question before sending." });
    return;
  }

  const requestedProvider =
    body.provider === "claude" ? "claude" : body.provider === "gemini" ? "gemini" : "auto";
  const targetLanguage =
    typeof body.targetLanguage === "string" && body.targetLanguage.trim()
      ? body.targetLanguage.trim().slice(0, 50)
      : "English";

  const geminiClient = createGeminiClient();
  const claudeKey = getConfiguredClaudeKey();

  const useClaude =
    (requestedProvider === "claude" && Boolean(claudeKey)) ||
    (requestedProvider === "auto" && !geminiClient && Boolean(claudeKey));
  const useGemini =
    (requestedProvider === "gemini" && Boolean(geminiClient)) ||
    (requestedProvider === "auto" && Boolean(geminiClient));

  if (requestedProvider === "claude" && !claudeKey) {
    res.status(503).json({
      error: "Claude (ANTHROPIC_API_KEY) is not configured in server secrets.",
      code: "PROVIDER_NOT_CONFIGURED",
      provider: "claude",
    });
    return;
  }

  if (requestedProvider === "gemini" && !geminiClient) {
    res.status(503).json({
      error: "Gemini (GEMINI_API_KEY) is not configured in server secrets.",
      code: "PROVIDER_NOT_CONFIGURED",
      provider: "gemini",
    });
    return;
  }

  if (!useClaude && !useGemini) {
    res.status(503).json({
      error: "No live AI provider is configured on the server.",
      code: "GEMINI_NOT_CONFIGURED",
    });
    return;
  }

  const question = body.question.trim().slice(0, 1500);
  const historyList: ChatHistoryItem[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-8)) {
      if (
        item &&
        typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim()
      ) {
        historyList.push({
          role: item.role,
          content: item.content.trim().slice(0, 1200),
        });
      }
    }
  }

  const ctx: FarmContextInput =
    body.farmContext && typeof body.farmContext === "object"
      ? (body.farmContext as FarmContextInput)
      : {};

  const contextLines = [
    ctx.selectedCrop ? `Selected crop: ${String(ctx.selectedCrop).slice(0, 60)}` : null,
    ctx.soilType ? `Soil type: ${String(ctx.soilType).slice(0, 60)}` : null,
    ctx.season ? `Season: ${String(ctx.season).slice(0, 60)}` : null,
    ctx.location ? `Location/Region: ${String(ctx.location).slice(0, 80)}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const systemInstruction =
    "You are AgriSage AI, a practical, farmer-friendly agricultural advisor for farmers in India and globally. " +
    "Provide clear, structured, sustainable farming guidance on crop selection, irrigation, soil fertility, " +
    "government schemes awareness, and integrated pest management. Keep answers concise (120-220 words), " +
    "use simple everyday language easy to listen to via voice read-aloud, never invent live weather or market prices, " +
    "and remind farmers to confirm chemical dosages with their nearest Agriculture Department or Krishi Vigyan Kendra (KVK). " +
    `Respond in ${targetLanguage}.`;

  try {
    if (useClaude && claudeKey) {
      const promptWithContext = contextLines
        ? `Farmer Context: ${contextLines}\n\nQuestion: ${question}`
        : question;
      const reply = await callClaudeChat(claudeKey, systemInstruction, historyList, promptWithContext);
      res.json({
        mode: "claude",
        model: CLAUDE_MODEL,
        reply,
      });
      return;
    }

    if (geminiClient) {
      const conversationTranscript = historyList
        .map((m) => `${m.role === "user" ? "Farmer" : "Advisor"}: ${m.content}`)
        .join("\n");

      const prompt = [
        contextLines ? `Farmer Context: ${contextLines}` : null,
        conversationTranscript ? `Recent Conversation:\n${conversationTranscript}` : null,
        `Farmer Question: ${question}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const response = await geminiClient.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: { systemInstruction },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: "The AI service returned an empty response. Please try again." });
        return;
      }

      res.json({
        mode: "gemini",
        model: GEMINI_MODEL,
        reply,
      });
    }
  } catch (err) {
    const details = extractErrorDetails(err);
    res.status(details.status).json({ error: details.message });
  }
});

app.post("/api/ai/translate", async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Live translation requires server-side Gemini configuration.",
      code: "GEMINI_NOT_CONFIGURED",
    });
    return;
  }

  const body = req.body as {
    text?: unknown;
    targetLanguage?: unknown;
  };

  if (typeof body?.text !== "string" || !body.text.trim()) {
    res.status(400).json({ error: "Provide text to translate." });
    return;
  }
  if (typeof body?.targetLanguage !== "string" || !body.targetLanguage.trim()) {
    res.status(400).json({ error: "Select a target language." });
    return;
  }

  const text = body.text.trim().slice(0, 2500);
  const targetLanguage = body.targetLanguage.trim().slice(0, 60);

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Translate the following agricultural text clearly and naturally into ${targetLanguage} using simple farmer-friendly wording. Preserve numbers, units, and bullet formatting. Output only the translated text:\n\n${text}`,
    });

    const translatedText = response.text?.trim();
    if (!translatedText) {
      res.status(502).json({ error: "Translation returned empty text." });
      return;
    }
    res.json({ translatedText, targetLanguage, mode: "gemini" });
  } catch (err) {
    const details = extractErrorDetails(err);
    res.status(details.status).json({ error: details.message });
  }
});

app.post("/api/ai/crop-health", async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Live Gemini vision analysis is not configured on the server.",
      code: "GEMINI_NOT_CONFIGURED",
    });
    return;
  }

  const body = req.body as {
    imageBase64?: unknown;
    mimeType?: unknown;
    cropName?: unknown;
    notes?: unknown;
    targetLanguage?: unknown;
  };

  if (typeof body?.imageBase64 !== "string" || !body.imageBase64.trim()) {
    res.status(400).json({ error: "Please capture or upload a leaf image first." });
    return;
  }

  const mimeType = typeof body.mimeType === "string" ? body.mimeType.trim() : "";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: "Unsupported image format. Please use JPG, PNG, or WebP." });
    return;
  }

  const cleanBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "").trim();
  if (cleanBase64.length > 5_500_000) {
    res.status(400).json({ error: "Image is too large. Please choose an image under 4 MB." });
    return;
  }

  const cropName =
    typeof body.cropName === "string" ? body.cropName.trim().slice(0, 60) : "Unspecified crop";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 300) : "";
  const targetLanguage =
    typeof body.targetLanguage === "string" && body.targetLanguage.trim()
      ? body.targetLanguage.trim().slice(0, 50)
      : "English";

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text:
              `Perform a preliminary visual plant health observation on this image. ` +
              `Reported crop: ${cropName}. ` +
              `${notes ? `Farmer notes: ${notes}. ` : ""}` +
              `Describe only what is visually observable. If the image is not a plant or leaf, clearly state that. ` +
              `Write all field strings in ${targetLanguage}. Do not fabricate numeric accuracy percentages or lab diagnoses.`,
          },
        ],
      },
      config: {
        systemInstruction:
          "You are a careful agricultural visual screening assistant. Always frame findings as preliminary visual observations, " +
          "never as a confirmed diagnosis. Suggest safe field-scouting and preventive cultural practices.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            observedCondition: { type: Type.STRING },
            severityLevel: { type: Type.STRING },
            confidenceNote: { type: Type.STRING },
            visualSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            "observedCondition",
            "severityLevel",
            "confidenceNote",
            "visualSigns",
            "recommendedNextSteps",
          ],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText) as {
      observedCondition?: string;
      severityLevel?: string;
      confidenceNote?: string;
      visualSigns?: string[];
      recommendedNextSteps?: string[];
    };

    res.json({
      mode: "gemini",
      model: GEMINI_MODEL,
      analysis: {
        observedCondition: parsed.observedCondition || "Preliminary Visual Observation Completed",
        severityLevel: parsed.severityLevel || "Unclear Image",
        confidenceNote:
          parsed.confidenceNote ||
          "Visual screening depends on lighting and leaf angle and cannot replace lab or field verification.",
        visualSigns: Array.isArray(parsed.visualSigns) ? parsed.visualSigns.slice(0, 5) : [],
        recommendedNextSteps: Array.isArray(parsed.recommendedNextSteps)
          ? parsed.recommendedNextSteps.slice(0, 5)
          : [],
        disclaimer:
          "Preliminary visual screening only — not a confirmed diagnosis. Consult your nearest Agriculture Department or KVK before applying chemical treatments.",
      },
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    res.status(details.status).json({ error: details.message });
  }
});

app.post("/api/ai/soil-analysis", async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Live Gemini soil photo observation is not configured on the server.",
      code: "GEMINI_NOT_CONFIGURED",
    });
    return;
  }

  const body = req.body as {
    imageBase64?: unknown;
    mimeType?: unknown;
    locationNote?: unknown;
    targetLanguage?: unknown;
  };

  if (typeof body?.imageBase64 !== "string" || !body.imageBase64.trim()) {
    res.status(400).json({ error: "Please capture or upload a soil photo first." });
    return;
  }

  const mimeType = typeof body.mimeType === "string" ? body.mimeType.trim() : "";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: "Unsupported image format. Please use JPG, PNG, or WebP." });
    return;
  }

  const cleanBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "").trim();
  if (cleanBase64.length > 5_500_000) {
    res.status(400).json({ error: "Image is too large. Please choose an image under 4 MB." });
    return;
  }

  const locationNote =
    typeof body.locationNote === "string" ? body.locationNote.trim().slice(0, 80) : "";
  const targetLanguage =
    typeof body.targetLanguage === "string" && body.targetLanguage.trim()
      ? body.targetLanguage.trim().slice(0, 50)
      : "English";

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text:
              `Inspect this photo of soil visually. ${locationNote ? `Field location: ${locationNote}. ` : ""}` +
              `Estimate ONLY what can be inferred visually (apparent soil texture category such as Loamy/Clay/Sandy/Black Cotton/Red Laterite/Alluvial, ` +
              `surface color organic-matter impression, moisture sheen, and an indicative 0-100 visual soil structure rate). ` +
              `Explicitly state that chemical NPK and exact pH cannot be measured from a camera photo alone and require a Soil Health Card lab test. ` +
              `Write all text fields in ${targetLanguage}.`,
          },
        ],
      },
      config: {
        systemInstruction:
          "You are a careful soil visual observation assistant. Never claim exact chemical NPK ppm or lab pH from an image. " +
          "Provide a clearly labelled preliminary visual soil health rating (0-100) based on visible tilth, organic color, and moisture, plus practical organic manure and Soil Health Card lab steps.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            apparentSoilType: { type: Type.STRING },
            visualSoilRate: { type: Type.INTEGER },
            ratingBand: { type: Type.STRING },
            moistureImpression: { type: Type.STRING },
            organicMatterCue: { type: Type.STRING },
            visualObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            "apparentSoilType",
            "visualSoilRate",
            "ratingBand",
            "moistureImpression",
            "organicMatterCue",
            "visualObservations",
            "recommendedActions",
          ],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText) as {
      apparentSoilType?: string;
      visualSoilRate?: number;
      ratingBand?: string;
      moistureImpression?: string;
      organicMatterCue?: string;
      visualObservations?: string[];
      recommendedActions?: string[];
    };

    const clampedRate = Math.max(
      15,
      Math.min(95, Math.round(Number(parsed.visualSoilRate) || 60))
    );

    res.json({
      mode: "gemini",
      model: GEMINI_MODEL,
      analysis: {
        apparentSoilType: parsed.apparentSoilType || "Mixed Loam (Visual Estimate)",
        visualSoilRate: clampedRate,
        ratingBand: parsed.ratingBand || "Moderate Visual Condition",
        moistureImpression: parsed.moistureImpression || "Surface moisture appears moderate",
        organicMatterCue: parsed.organicMatterCue || "Moderate topsoil organic tint",
        visualObservations: Array.isArray(parsed.visualObservations)
          ? parsed.visualObservations.slice(0, 4)
          : [],
        recommendedActions: Array.isArray(parsed.recommendedActions)
          ? parsed.recommendedActions.slice(0, 4)
          : [],
        disclaimer:
          "Preliminary visual soil rating only — camera photos cannot measure exact N-P-K or soil pH. Confirm with a Soil Health Card laboratory test at your nearest KVK or Agriculture Department.",
      },
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    res.status(details.status).json({ error: details.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AgriSage AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
