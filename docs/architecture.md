# CivicAssist Architecture Notes

## Modules
- **frontend**: Next.js + Tailwind UI for civic analysts.
- **backend**: Express API surface for evaluation workflows.
- **mobile**: Expo React Native app to capture data in the field.
- **extension**: Chrome companion that surfaces quick helpers.
- **shared**: Common TypeScript interfaces.

## Data Flow (planned)
1. Residents submit `UserProfile` details on any client.
2. Clients call `/evaluate` to receive ranked schemes.
3. Operators review `/schemes` and `/scheme/:id` endpoints for reference.

## Next Steps
- Connect frontend/mobile API service to backend.
- Flesh out eligibility + ranking logic.
- Add persistence and authentication.
