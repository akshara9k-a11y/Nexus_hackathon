# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Asaan App (artifacts/asaan)

Mobile-first PWA helping Indian citizens discover government welfare schemes.

- **Stack**: React + Vite + Tailwind, wouter routing, zustand state, framer-motion animations, sonner toasts, Web Speech API (in/out), i18next.
- **Languages (7)**: en, hi, mr, ta, te, kn, ml. Translations live in `src/i18n/locales/*.json`. Hindi/Marathi/Tamil/Telugu have full native translations; Kannada/Malayalam currently fall back to English (translation request hit AI free-tier limit — re-run `node /tmp/translate2.mjs` after the limit resets).
- **Pages**: `/` (Home), `/chat` (WhatsApp-style AI chat), `/results` (matched schemes), `/family`, `/profile` (rewards & milestones).
- **Backend routes** in `artifacts/api-server/src/routes/asaan.ts`:
  - `POST /api/asaan/chat` — Anthropic conversation, system prompt enforces reply only in selected language.
  - `POST /api/asaan/verify-document` — Anthropic vision check on uploaded document image, returns `{isCorrect, detectedDocument, message}`.
- **Express body limit** raised to 25mb in `artifacts/api-server/src/app.ts` for base64 image uploads.
- **Demo profile** auto-seeded on first visit: Maharashtra, ₹1.8L income, age 34, farmer, family 4. Matches 7 schemes.
- **Schemes data**: `src/data/schemes.ts` (12 schemes; eligibility filter in `src/lib/scheme-match.ts`).
- **Points/rewards**: zustand store persisted to localStorage; idempotent per `actionId`. Milestones: 100 Scheme Starter 🌱 / 200 Benefit Seeker 💰 / 300 Smart Citizen 🧠 / 400 Asaan Champion 🏆.
