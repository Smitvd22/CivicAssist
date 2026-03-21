# CivicAssist Monorepo

CivicAssist is a CivicTech starter kit that lets multiple teams build in parallel across web, mobile, backend, and browser extension surfaces. This repository only contains scaffolding and placeholder wiring so the squad can plug in business logic later.

## Project Structure

```
civic-assist/
├── backend/     # Express API and data engine
├── frontend/    # Next.js + Tailwind web workspace
├── mobile/      # Expo React Native field app
├── extension/   # Chrome (Manifest v3) helper
├── shared/      # Shared TypeScript contracts
├── docs/        # Architecture notes
├── package.json # Root workspaces + scripts
└── README.md
```

### Module Overview
- **backend**: Express server with `/evaluate`, `/schemes`, `/scheme/:id` routes, Supabase-backed auth (`/auth/signup`, `/auth/login`), and a protected `/profile/save` persistence path. Reads mock data from `src/data/schemes.json` and uses placeholder eligibility + ranking services.
- **frontend**: Next.js App Router project styled with Tailwind. Includes placeholder profile, results, scheme detail, and draft pages plus an API helper in `services/api.ts`.
- **mobile**: Expo + React Navigation app with three starter screens (`Profile`, `Results`, `Scheme`) and a matching API helper.
- **extension**: Manifest v3 Chrome extension with popup UI and a content script that logs extracted page text.
- **shared**: TypeScript interfaces for `UserProfile` and `Scheme` entities to be consumed by any TypeScript-aware module.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```
   This bootstraps every workspace via npm workspaces.

2. **Run the backend API**
   ```bash
   npm run dev:backend
   ```
   Create `backend/.env` with at least `PORT=4000`, `SUPABASE_URL=<project-url>`, and `SUPABASE_ANON_KEY=<anon-or-service-key>` before starting. In the Supabase dashboard, open **Authentication → URL Configuration** and add `http://localhost:3000` (and optionally `http://localhost:3000/workspace`) to the Redirect URLs so verification links return to the app. The server listens on port `4000` by default and exposes health + Scheme endpoints.

3. **Run the web app**
   ```bash
   npm run dev:frontend
   ```
   Next.js serves the app at `http://localhost:3000` with Tailwind already configured.

4. **Run the mobile app**
   ```bash
   npm run dev:mobile
   ```
   Use Expo CLI options (`a`, `i`, `w`) to target Android, iOS, or web previews.

5. **Load the browser extension**
   - Open `chrome://extensions`
   - Enable Developer Mode
   - Choose "Load unpacked" and select the `extension/` folder
   - Use the popup button to trigger the sample "Simplify Page" action

## Backend Routes
- `GET /health` – service heartbeat
- `GET /schemes` – returns the mock scheme catalog
- `GET /scheme/:id` – fetches a single scheme
- `POST /evaluate` – placeholder response combining eligibility + ranking services
- `POST /auth/signup` – create a Supabase user with email/password
- `POST /auth/login` – issue a Supabase session for an existing user
- `POST /profile/save` – save a profile row for the authenticated user (requires `Authorization: Bearer <token>` header)

## Shared Data Contracts
- `shared/types/user.ts` defines the `UserProfile` interface mirroring the product spec.
- `shared/types/scheme.ts` defines the `Scheme` model, `EligibilityRule`, and comparator types.

## Next Steps for Teams
- Flesh out eligibility + ranking logic in `backend/src/services`.
- Connect frontend and mobile screens to live API data via the provided service helpers.
- Expand shared types into a publishable package (npm or internal registry).
- Add automated tests, linting rules, and CI workflows as the project matures.
