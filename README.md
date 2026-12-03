# RUNTIME_TERRORS

AI-powered smart agriculture platform for crop recommendations, farming insights and sustainable agriculture.

# AgriSage AI — Smart Farming & Crop Advisory Prototype

AgriSage AI is a responsive React + TypeScript hackathon prototype designed to help farmers, agricultural workers, and extension advisors with accessible, voice-enabled smart farming tools.

## Features

1. **22 Indian Languages Translator & Voice Assistant**
   - Supports English plus all **22 Scheduled Languages of India** (Hindi, Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Punjabi, Gujarati, Odia, Assamese, Urdu, Konkani, Maithili, Dogri, Bodo, Manipuri, Kashmiri, Nepali, Sanskrit, Santali, Sindhi).
   - Browser Web Speech microphone input (`Voice Ask`), audio read-aloud (`Listen`) on AI replies/schemes/inspections, an **Easy Read / Large Text** toggle, and server-side text translation via `/api/ai/translate`.
2. **Dashboard & Multi-Crop Recommendation**
   - Validated inputs for Soil Type, Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Temperature, Humidity, Rainfall, Location, and Season.
   - Scores 8 crops (**Rice, Wheat, Maize, Cotton, Sugarcane, Tomato, Potato, Pulses**) with transparent strengths, cautions, and one-click sample scenarios.
3. **Camera Photo Capture: Soil Photo Rate & Crop Health**
   - Live device camera viewfinder (`navigator.mediaDevices.getUserMedia`) + mobile/desktop photo upload.
   - **Soil Photo Rate (`/api/ai/soil-analysis`)**: Evaluates visual soil texture, moisture, and organic cues for a preliminary visual rating (explicitly stating camera photos cannot replace lab Soil Health Card NPK tests).
   - **Crop Health (`/api/ai/crop-health`)**: Preliminary leaf screening with 3 built-in leaf samples and strict non-diagnosis disclaimers.
4. **AI Farming Assistant & Quick Chatbot (Gemini & Claude Server Support)**
   - Full-page AI Assistant + floating `Farm Chat` drawer accessible across the workspace.
   - Supports **Gemini (`GEMINI_API_KEY`)** and **Claude (`ANTHROPIC_API_KEY`)** securely on the server (`server.ts`) without exposing keys to browser code, and falls back transparently to Demo Mode when keys are absent.
5. **Nearest Agriculture Department Locator**
   - Uses browser GPS (`navigator.geolocation`) and Haversine distance sorting (or State/District search) across a reference directory of Indian Krishi Vigyan Kendras (KVKs), Soil Testing Labs, and State Agriculture Offices, alongside Kisan Call Centre (`1800-180-1551`).
6. **Schemes, Loans & New Biotech Menu**
   - Dedicated navigation hub covering **National Schemes** (PM-KISAN, PMFBY, Soil Health Card, PM-KUSUM, PKVY + add-your-own scheme note), **Farmer Loans & EMI Estimator** (KCC, AIF, Micro-Irrigation), and **New Agri-Biotech Info** (climate-resilient seeds, bio-fertilizers, biopesticides, microbiome screening).
7. **Farm Labour Account & Available Work Board**
   - Switch between **Labour Account** (register skills, browse free/open local farm jobs, apply to claim slots) and **Post Farm Work** (farmers post tasks, worker counts, and wages).

## Security & Demo Data Transparency

- **API Keys Stay Server-Side**: `GEMINI_API_KEY` and optional `ANTHROPIC_API_KEY` are read solely by `server.ts` from `process.env` (configure via **Settings > Secrets** or local `.env`). Never place secrets in frontend `VITE_*` variables or browser inputs.
- **Demo Datasets Clearly Labelled**: Crop suitability bands, 7-day weather forecasts, KVK directory entries, loan reference rates, and initial labour listings are clearly labelled demonstration/reference data.

## How to Run Locally

```bash
npm install
# Optional: copy .env.example to .env and add GEMINI_API_KEY / ANTHROPIC_API_KEY
npm run dev
```

For production build & type-check:
```bash
npm run lint
npm run build
npm start
```
