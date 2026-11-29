# Breathwise

**Smarter Choices. Cleaner Air. Healthier Lives.**

Breathwise is a lightweight, frontend-only React + TypeScript web application designed to help families and communities navigate severe winter smog and urban air pollution through personalized GenAI guidance, AQI-adapted daily routines, affordable indoor air quality practices, sustainable alternatives, and transparent environmental impact tracking.

---

## Problem Statement

Urban winter smog and elevated PM2.5/PM10 episodes disproportionately affect households—especially children, elderly family members, and individuals with respiratory sensitivities. Families often lack:

- Clear, actionable guidance tied to current local AQI conditions rather than raw pollutant numbers.
- Affordable, practical indoor air improvements suitable for everyday Indian households.
- Low-emission daily routines and sustainable lifestyle alternatives tailored to their commute and schedule.
- Transparent ways to understand the environmental impact of everyday choices without misleading claims.

Breathwise bridges these gaps in a fast, accessible, privacy-respecting web dashboard that works both with hosted OpenRouter free GenAI models and with a deterministic local rule-based fallback.

---

## Key Features

1. **Smart Air Quality Monitor (Dashboard)**
   - Displays current AQI, 5-tier severity category (`Good`, `Satisfactory/Moderate`, `Poor`, `Very Poor`, `Severe`), PM2.5, PM10, temperature, humidity, and a 24-hour trend chart.
   - Supports manual preset city selection, debounced global city search, optional browser geolocation, manual refresh, last-updated timestamps, and explicit data provenance badges (`Forecast Model`, `Cached`, `Demo Data`).
   - Provides personalized family health precautions, window guidance, and shareable community advisory cards.

2. **Context-Aware GenAI Assistant**
   - Uses OpenRouter (`https://openrouter.ai/api/v1/chat/completions`) with the `openrouter/free` free model router via native `fetch()`.
   - Injects verified current AQI, PM2.5/PM10, location, timestamp, and household profile into every request, instructing the model never to invent measurements.
   - Includes a deterministic 5-section rule-based fallback engine when no API key is set or when rate limits/timeouts/network errors occur, with clear badges distinguishing **AI Generated** vs **Rule-Based Fallback** responses.

3. **Personalized Daily Planner**
   - Organizes Morning, Afternoon, and Evening routines adapted dynamically to current AQI severity and household schedule.
   - Tracks daily completion percentage, progress bar, and estimated CO2 avoided, syncing completed actions to the Impact Tracker.

4. **Indoor Air Quality Guide**
   - Practical, zero/low-cost guidance for Indian households across ventilation, wet-mopping dust control, cooking smoke exhaust, humidity balance, HEPA/DIY purifier placement, smoke-free living, and low-VOC household sources.
   - Live AQI guardrail ensures window ventilation is never recommended during Poor, Very Poor, or Severe outdoor air episodes.

5. **Environmental Impact Tracker & "What If I Change?" Simulator**
   - Tracks estimated CO2 avoided, completed actions, estimated fuel savings, and alternative transit trips across Recharts weekly, category-distribution, and monthly charts.
   - Interactive simulator with explicit formulas, assumptions, and a clear transparency note explaining that estimated CO2 reductions do not equal a specific measurable reduction in local PM2.5.

6. **Sustainable Alternatives**
   - Actionable habit swaps across Transportation, Household Energy, Shopping, Waste Management, Food & Lifestyle, and Outdoor Activities, personalized by commute type and persisted as adopted habits.

7. **Family & Community Personalization + Settings**
   - Captures minimal household preferences (city, family size, children/elderly/respiratory sensitivity, work routine, commute method, outdoor frequency) in browser `localStorage`, backed by a first-visit Dashboard onboarding prompt.
   - Provides a clean user-facing Settings page with Household Profile editing, visual shareable Community Awareness Card, privacy summary, one-click data reset, and a collapsed-by-default **Developer GenAI Setup** panel for optional `sessionStorage` OpenRouter testing.

---

## Technology Stack

- **Frontend:** React 19, TypeScript (strict mode), Vite 6, Tailwind CSS v4, React Router v7
- **Visualizations & Icons:** Recharts, Lucide React
- **State & Persistence:** React Context API, `localStorage` (non-sensitive preferences/history), `sessionStorage` (temporary developer-entered OpenRouter key)
- **GenAI:** OpenRouter Chat Completions API (`openrouter/free`) using native `fetch()` (no heavyweight AI SDK)
- **Air Quality & Weather Data:** Open-Meteo Air Quality API, Weather Forecast API, and Geocoding API
- **Testing:** Vitest, React Testing Library, JSDOM

---

## Architecture Overview

```text
src/
├── components/
│   ├── common/          # Layout, SidebarNav, Card, AqiBadge, FilterTabs, CommunityAwarenessCard, ErrorBoundary, LoadingSkeleton, OnboardingModal, ToastContainer
│   ├── dashboard/       # AqiHeroCard, AqiTrendChart, LocationSelector, RecommendationsGrid
│   ├── assistant/       # ChatMessageBubble, SuggestedQuestionsPanel
│   ├── planner/         # PlannerSectionCard
│   ├── indoor-air/      # IndoorGuideCard
│   ├── impact/          # ImpactSummaryCards, ImpactChartsGrid, WhatIfSimulator, QuickActionForm
│   └── sustainable/     # AlternativeCard
├── context/
│   └── BreathwiseContext.tsx
├── data/
│   └── presets.ts       # Preset cities, demo baselines, indoor guide, sustainable catalog, simulator scenarios
├── hooks/
│   └── useDebounce.ts
├── pages/               # Concise lazy-loaded route pages
├── services/
│   ├── aiService.ts         # OpenRouter native fetch client, error mapping, sanitization, rule-based fallback
│   ├── airQualityService.ts # Open-Meteo integration, 15-min caching, geolocation matching, demo fallback
│   └── storageService.ts    # Safe localStorage & sessionStorage persistence with corruption recovery
├── tests/               # Vitest unit, service, integration, and accessibility tests
└── utils/
    ├── aqiUtils.ts          # 5-tier AQI classification, formatting, source badges
    ├── communityShare.ts    # Community advisory text builder
    ├── impactCalculator.ts  # Transparent CO2/fuel aggregation and simulator formulas
    └── recommendationEngine.ts # Pure AQI & household recommendation logic
```

---

## Screenshots

> Add screenshots of your local build before hackathon submission:
>
> - `docs/screenshots/dashboard.png` — Dashboard with AQI card, 24h trend chart, and precautions
> - `docs/screenshots/assistant.png` — Context-aware GenAI Assistant showing AI vs Fallback badges
> - `docs/screenshots/impact.png` — Environmental Impact Tracker & "What If I Change?" Simulator

---

## Installation & Development Commands

### Prerequisites

- Node.js 20+ (tested on Node 24)
- npm 10+

### Setup

```bash
git clone <your-repo-url>
cd BreatheWise
npm install
```

### Commands

```bash
# Start local development server
npm run dev

# Run TypeScript strict typecheck
npm run typecheck

# Run automated test suite (Vitest + React Testing Library)
npm test

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## AI Integration & OpenRouter Architecture

Breathwise integrates OpenRouter (`https://openrouter.ai/api/v1/chat/completions`, default model `openrouter/free`) in [src/services/aiService.ts](src/services/aiService.ts) via native `fetch()`.

- For public end users, developer API key inputs remain collapsed by default in **Settings** (`Developer GenAI Setup`), and the AI Assistant automatically runs on Breathwise's deterministic 5-section **Rule-Based Fallback** engine when no session key is set.
- Developers/evaluators can expand **Developer GenAI Setup** in **Settings** to configure an OpenRouter key in `sessionStorage` and choose a model (`openrouter/free` by default), handled via [src/services/storageService.ts](src/services/storageService.ts) (never persisted to `localStorage` or bundled into source).

### Security Notice

- Breathwise is a **frontend-only** React application. A browser-only application cannot securely conceal API secrets in production bundles.
- Never hardcode API keys in source files or commit `.env` files with private keys.
- Developer-entered keys in Breathwise are kept only in browser `sessionStorage` (cleared when the browser tab closes) and are never written to `localStorage`.
- For a public production deployment, route all OpenRouter requests through a secure serverless proxy so credentials stay server-side.

### Free Model Limitations

- `openrouter/free` routes requests across currently available community/free models on OpenRouter, which are subject to provider rate limits (HTTP 429), occasional cold starts, or temporary model unavailability (HTTP 502/503).
- When rate-limited, offline, timed out, or unconfigured, Breathwise automatically falls back to its local rule-based engine and clearly labels the response as **Rule-Based Fallback**.

---

## AQI Provider Information

Breathwise uses the public, no-key-required **Open-Meteo** APIs:

- **Air Quality:** `https://air-quality-api.open-meteo.com/v1/air-quality` (`pm2_5`, `pm10`, `us_aqi` from CAMS atmospheric forecast)
- **Weather:** `https://api.open-meteo.com/v1/forecast` (`temperature_2m`, `relative_humidity_2m`)
- **Geocoding:** `https://geocoding-api.open-meteo.com/v1/search`

Responses are cached locally for 15 minutes (`Cached`). When Open-Meteo is unreachable, Breathwise displays clearly labeled `Demo Data` baselines rather than fabricating live readings.

---

## Environment Configuration

An optional `.env.example` is included for non-secret configuration:

```env
VITE_OPENROUTER_MODEL=openrouter/free
VITE_OPENROUTER_SITE_URL=http://localhost:5173
VITE_OPENROUTER_APP_NAME=Breathwise
```

Do **not** treat `VITE_*` variables as secret storage, since Vite embeds them into client-side JavaScript.

---

## Testing

Breathwise includes automated unit, service, integration, and accessibility tests using Vitest and React Testing Library with mocked `fetch` calls:

```bash
npm test
```

Covered areas:
- 5-tier AQI category calculations and edge cases
- AQI-based recommendation and Daily Planner adaptation logic
- Indoor Air Quality window-ventilation guardrails
- OpenRouter native `fetch` integration, HTML sanitization, HTTP 401/403 invalid key, HTTP 429 rate limit, and timeout handling
- Deterministic rule-based AI fallback behavior
- Environmental impact aggregation and "What If I Change?" simulator formulas
- `localStorage` persistence, corrupted JSON recovery, and `sessionStorage`-only API key isolation
- Routing, form validation, and WCAG accessibility attributes

---

## Known Limitations

- **Client-Side Credential Scope:** Public production deployment requires a backend/serverless proxy to protect API keys.
- **Modeled vs. Ground Station AQI:** Open-Meteo provides Copernicus (CAMS) forecast/modeled data rather than hyperlocal street-level ground sensors.
- **Estimated Carbon Factors:** CO2 and fuel savings use transparent illustrative emission factors and do not represent direct local PM2.5 reductions.
- **Browser Storage Scope:** User preferences and impact history live in browser `localStorage` on the current device/browser.

## Future Enhancements

- Optional serverless edge proxy template (Cloudflare Workers / Vercel Functions) for production OpenRouter key protection
- Integration with local ground-sensor feeds alongside CAMS forecasts
- Exportable weekly family impact summary reports (CSV/JSON)
- Multi-language support (Hindi, Marathi, Bengali, Tamil) for wider community accessibility
