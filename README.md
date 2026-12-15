# AmalgamLedger

AmalgamLedger helps dental offices and DSOs organize 40 CFR Part 441 compliance records and prepare inspector binders and One-Time Compliance Reports.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Add Supabase project credentials.
3. Start Supabase locally: `npm run supabase:start`.
4. Apply migrations: `npm run supabase:reset`.
5. Install dependencies and start: `npm install && npm run dev`.

Open `http://localhost:3000`.

## Demo

Open `/demo` for the seeded DSO workspace redirect.

## Validation

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

## Regulatory safety

The app labels federal, FAQ, authority, internal, and unverified rules. Federal minimum rules are source-backed, while CA/NY/WA overlays remain unverified until reviewed. AmalgamLedger does not submit reports to authorities.

Every PDF and page includes the disclaimer in `src/lib/rules/text/disclaimer.ts`. Do not upload documents containing patient information.
