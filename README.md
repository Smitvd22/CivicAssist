# CivicAssist — Smart Government Scheme Finder

CivicAssist is an **offline-first government scheme intelligence platform** that helps Indian citizens discover schemes they're eligible for, understand them in simple language, and apply with guided step-by-step assistance. This monorepo spans a web app, mobile app, Express backend, a Chrome extension, and shared type contracts — all wired through npm workspaces.

## Project Structure

```
civic-assist/
├── backend/       # Express API — auth, eligibility engine, notifications, AI video
├── frontend/      # Next.js 14 + Tailwind web application
├── mobile/        # Expo React Native field app (English + Hindi)
├── extension/     # "MITRA Policy Simplifier" Chrome extension (Manifest V3 + Gemini AI)
├── shared/        # Shared TypeScript interfaces (UserProfile, Scheme)
├── docs/          # Architecture notes & project spec
├── package.json   # Root workspaces + scripts
└── README.md
```

---

## Module Deep Dive

### Backend (`backend/`)

Express server backed by **Supabase** (PostgreSQL) with a local JSON fallback for offline-resilient data access.

| Area | Details |
|---|---|
| **Auth** | Email/password signup, login, and OTP email confirmation via Supabase Auth. Auto-creates a `profiles` row on signup. |
| **Profile** | Full CRUD (`GET /profile`, `PUT /profile`) behind JWT-verified middleware. Supports tracking opted/applied schemes (`POST /profile/opted-schemes`). |
| **Scheme Model** | Fetches from Supabase `schemes` table; falls back to `src/data/schemes.json`. Supports filtering by category, finding similar schemes by shared tags/categories, and querying new schemes by timestamp. |
| **Eligibility Engine** | Real rule engine checking gender, age (with category-specific ranges), caste, disability, occupation, student/BPL status, state, and residence against each scheme. Returns an eligibility score (0–100%) per scheme. Supports both new column-based (Supabase) and legacy `eligibilityRules` array formats. |
| **Ranking Service** | Sorts evaluated schemes by score (desc), eligibility (eligible-first), then alphabetically. |
| **Similarity Service** | Cosine-similarity collaborative filtering — one-hot encodes categorical fields + normalizes numeric fields to build user profile vectors, then recommends schemes that similar users have opted for. |
| **Notification Service** | Combined WhatsApp notifications via **Twilio**: tracked-scheme updates, eligibility-based recommendations, and similarity-based suggestions. Also supports notifying users about newly added schemes. |
| **AI Video Service** | Generates narrated scheme explainer videos using the **D-ID Talks API** — builds a script from scheme metadata and polls for the completed video. |
| **Seed Script** | `npm run seed` upserts local scheme JSON data into the Supabase `schemes` table. |

**Key dependencies:** `@supabase/supabase-js`, `express`, `twilio`, `node-fetch`, `dotenv`, `morgan`, `cors`

### Frontend (`frontend/`)

Next.js 14 App Router + Tailwind CSS with a dark-themed "Ethereal Authority" design system (Space Grotesk + Manrope fonts, glassmorphic cards, ambient glow effects).

| Page | Description |
|---|---|
| **Home (`/`)** | 3-step eligibility questionnaire (Personal → Economic → Social) with chip-based inputs. Pre-fills from saved profile or cached answers. |
| **Results (`/results`)** | Calls `POST /evaluate` with user answers, displays ranked scheme cards. Full-text search + sidebar filters (category, complexity, gender, age range, tags). |
| **Scheme Detail (`/scheme?id=`)** | Rich scheme page: overview, benefits, eligibility analysis ("Why You Qualify" / "Missing Requirements"), required documents list, step-by-step application guide, similar schemes, and an **AI video explainer** that generates a narrated walkthrough on demand. "Apply Now" button tracks the scheme in the user's profile and opens the official portal. |
| **Explore (`/explore`)** | Smart redirect — resolves the best results path from the user's saved profile or cached answers. |
| **Applied (`/applied`)** | Shows all schemes the logged-in user has marked as applied, fetched from their profile. |
| **Profile (`/profile`)** | Account settings — editable profile form that syncs to the backend. |
| **Admin (`/admin`)** | Dashboard with summary stats (active schemes, residents, applicants), visual breakdowns (category mix, complexity distribution, resident hotspots), sortable/filterable scheme table, and recent resident cards. Falls back to static demo data when the API is unavailable. |
| **Workspace (`/workspace`)** | Placeholder authenticated control room for future collaboration tools. |

**Key components:** `AuthModal`, `ProfileForm`, `ProfileMenu`, `SchemeCard`, `FilterSidebar`, `SessionGate`, `VoiceAssistantInput`, `ThemeToggle`, `VerificationHandler`, `DocumentChecklist`, `StepIndicator`

**Key dependencies:** `next@14.1.0`, `react@18.2.0`, `tailwindcss@3.4.1`, `typescript@5.3.3`

### Mobile (`mobile/`)

Expo + React Navigation app with a nearly identical eligibility flow, optimized for field data capture.

| Feature | Details |
|---|---|
| **Home Screen** | 3-step questionnaire (Personal → Economic → Education & Social) with chip selectors and dark/light theme toggle. |
| **Results Screen** | Displays evaluated schemes from the backend with filter modal (category, complexity, gender, age range, tags), search, and sorting. |
| **Scheme Detail** | Full scheme view with eligibility analysis, documents list, application steps, and similar scheme suggestions. |
| **Language Support** | Built-in `LanguageContext` provider with English and Hindi translations. |
| **API Auto-Discovery** | Reads the development machine's IP from Expo config so physical devices can connect to the backend without manual setup. |

**Key dependencies:** `expo`, `expo-router`, `react-native`, `@expo/vector-icons`

### Extension (`extension/`)

**MITRA Policy Simplifier** — a Manifest V3 Chrome extension that uses **Gemini 2.0 Flash** to simplify complex government policy text in real time.

| Feature | Details |
|---|---|
| **Text Selection** | Select any policy text on any website → click "Explain with MITRA" floating button. |
| **AI Simplification** | Gemini breaks text into: simple summary, key points, personal implications, and a real-life example. |
| **Conversational Flow** | Follow-up actions: "Explain more", "Give example", "What should I do?", "हिंदी में". |
| **Text-to-Speech** | Browser-native Web Speech API reads explanations aloud in English or Hindi. |
| **Draggable Panel** | Side panel can be repositioned anywhere on screen. |
| **API Key Management** | Gemini API key stored securely in `chrome.storage.sync`. All API calls go through the background service worker, never exposed to the host page. |

### Shared (`shared/`)

TypeScript interfaces consumed by any module:
- `UserProfile` — user demographic fields (age, gender, income, state, category, occupation, disability, education, familySize)
- `Scheme`, `EligibilityRule`, `ComparisonOperator` — scheme model and rule definitions

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- A **Supabase** project (for auth and data persistence)

### 1. Install dependencies

```bash
npm install
```

This bootstraps every workspace (frontend, backend, mobile, extension, shared) via npm workspaces.

### 2. Configure the backend

Create `backend/.env`:

```env
PORT=4000
SUPABASE_URL=<your-supabase-project-url>
SUPABASE_ANON_KEY=<your-supabase-anon-key>

# Optional — WhatsApp notifications
TWILIO_ACCOUNT_SID=<sid>
TWILIO_AUTH_TOKEN=<token>
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Optional — AI video generation
DID_API_KEY=<your-d-id-api-key>
DID_SOURCE_URL=<presenter-image-url>
DID_VOICE_ID=en-US-JennyNeural
DID_POLL_INTERVAL_MS=2000
DID_POLL_MAX_ATTEMPTS=30
```

In the Supabase dashboard, open **Authentication → URL Configuration** and add `http://localhost:3000` to the Redirect URLs so verification links return to the app.

### 3. Seed scheme data (optional)

```bash
npm --prefix backend run seed
```

Uploads the local `schemes.json` into your Supabase `schemes` table.

### 4. Run the backend API

```bash
npm run dev:backend
```

The server starts on `http://localhost:4000`.

### 5. Run the web app

```bash
npm run dev:frontend
```

Next.js serves the app at `http://localhost:3000`.

### 6. Run the mobile app

```bash
npm run dev:mobile
```

Use Expo CLI options (`a`, `i`, `w`) to target Android, iOS, or web. The API base URL is auto-detected from the Expo manifest.

### 7. Load the browser extension

1. Open `chrome://extensions`
2. Enable **Developer Mode**
3. Click **Load unpacked** → select the `extension/` folder
4. Click the **MITRA** toolbar icon → paste your **Gemini API key** → Save
5. Select text on any government website and click **"✨ Explain with MITRA"**

---

## Backend API Routes

### Public
| Method | Route | Description |
|---|---|---|
| `GET` | `/health` | Service heartbeat |
| `GET` | `/schemes` | Returns all schemes |
| `GET` | `/schemes/category/:category` | Filter schemes by category |
| `GET` | `/scheme/:id` | Fetch a single scheme |
| `GET` | `/scheme/:id/similar` | Find schemes with shared tags/categories |
| `POST` | `/evaluate` | Evaluate a user profile against all schemes (returns ranked results) |
| `POST` | `/scheme/:id/ai-video` | Generate a narrated AI video explainer for a scheme |

### Auth
| Method | Route | Description |
|---|---|---|
| `POST` | `/auth/signup` | Create a Supabase user with email/password |
| `POST` | `/auth/login` | Issue a session + fetch profile |
| `POST` | `/auth/confirm` | Verify email OTP |

### Protected (requires `Authorization: Bearer <token>`)
| Method | Route | Description |
|---|---|---|
| `GET` | `/profile` | Fetch current user's profile |
| `PUT` | `/profile` | Update/create profile |
| `POST` | `/profile/opted-schemes` | Add a scheme to user's opted list |

### Notifications
| Method | Route | Description |
|---|---|---|
| `POST` | `/notify-users` | Send combined WhatsApp notifications (tracked updates + eligibility + similarity) |
| `POST` | `/notify-new-scheme` | Notify eligible users about a newly added scheme |
| `POST` | `/notify-recommendations` | Send similarity-based recommendations via WhatsApp |

---

## Shared Data Contracts

- `shared/types/user.ts` — `UserProfile` interface (age, gender, income, state, category, occupation, disability, education, familySize)
- `shared/types/scheme.ts` — `Scheme`, `EligibilityRule`, and `ComparisonOperator` types

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS 3.4, TypeScript |
| Mobile | Expo, React Native, Expo Router |
| Backend | Express 4, Node.js |
| Database | Supabase (PostgreSQL) with local JSON fallback |
| Auth | Supabase Auth (email/password + OTP) |
| Notifications | Twilio WhatsApp API |
| AI Video | D-ID Talks API |
| Extension AI | Google Gemini 2.0 Flash |
| Design | "Ethereal Authority" system — Space Grotesk + Manrope, glassmorphic dark UI |