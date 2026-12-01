# ClinAgent

A clinical trial discovery and review application built with Next.js 16, React 19, TypeScript, Tailwind CSS, Better Auth, Drizzle ORM and PostgreSQL. It retrieves public study records from ClinicalTrials.gov API v2 and ranks them against a user-entered profile using transparent rules.

## Run locally

Use Node.js 24 and npm. Run these commands from this directory:

```powershell
npm install
npm run setup
```

The setup command preserves existing settings and generates missing authentication settings in `.env.local`. Add your PostgreSQL `DATABASE_URL` and, when available, a direct `DATABASE_URL_UNPOOLED` to that file. See `.env.example`. Existing configured database credentials are reused.

```powershell
npm run db:push
npm run demo:seed
npm run dev
```

Open **http://localhost:3000**. The app uses the `clinagent` PostgreSQL schema, separate from existing `public` and `neon_auth` tables. Initializing that schema does not migrate existing accounts from other schemas. The seed command creates fictional academic demo accounts and preserves them on subsequent runs.

| Workspace | Email | Password |
| --- | --- | --- |
| Patient | patient@clinagent.demo | ClinAgent2026! |
| Doctor / reviewer | doctor@clinagent.demo | ClinAgent2026! |
| Administrator | admin@clinagent.demo | ClinAgent2026! |

These are local demonstration credentials for fictional profiles. A new reviewer must supply the `REVIEWER_ACCESS_CODE` from `.env.local`. Administrators are provisioned by the trusted seed script, not public signup.

Internet access is required for the configured hosted database and live registry queries. No ClinicalTrials.gov API key is required. Resend is optional for local sign-in: without a `RESEND_API_KEY`, verification emails are disabled and development password-reset links are printed in the server terminal. Configure `EMAIL_FROM` and Resend to deliver real emails.

## Features

- Patient signup, persistent cookie sessions, profile editing and deletion.
- Explicit stored sharing consent, with withdrawal from the patient profile.
- Ranked live studies with recruitment, phase and location filters.
- Matching explanations, inclusion/exclusion criteria and site contacts.
- Reviewer access to consenting patients, patient-specific matching, shortlists and notes.
- CSV exports for visible trial results and reviewer shortlists.
- Printable study reports using the browser's Print / Save PDF option.
- Admin account listing and reviewer access logs.
- Responsive layouts, loading states, error messages and retry controls.

## Matching

Search first retrieves up to 40 studies for the condition and requested recruitment statuses. Matching starts at 35 points. Recruiting status adds 22; meeting the age range adds 28; matching the profile location adds 16; a condition mention adds 8. Notes overlapping inclusion text can add 6. An age mismatch subtracts 35, and an exclusion-keyword overlap subtracts 18. The score is bounded to 0–99.

- **Promising:** score at least 70, known age within the stated bounds, and no exclusion-keyword overlap.
- **Review:** uncertainty or an exclusion overlap requires further review.
- **Unlikely:** age outside the bounds or score below 35.

Scores are heuristic rankings, not probabilities. The app does not determine clinical eligibility or enroll participants. It has no LLM or trained matching model. Keywords do not interpret medical meaning or negation. Study investigators must review the full official criteria.

## Architecture

```mermaid
flowchart LR
  Patient[Patient browser] --> App[Next.js pages and API routes]
  Reviewer[Reviewer browser] --> App
  App --> Auth[Better Auth sessions]
  Auth --> DB[(PostgreSQL: clinagent schema)]
  App --> DB
  App --> Registry[ClinicalTrials.gov API v2]
  Registry --> Matcher[Rule-based ranking]
  Matcher --> App
  App --> Output[Trial cards, CSV and printable reports]
```

Public registry responses are cached for 15 minutes. Rankings are computed for the current profile. The public query contains the condition and recruitment filters; names, birth dates, notes and account identifiers remain in the app. Reviewer routes verify the account role and the patient's sharing consent. Opening a patient for review records an audit event.

## Verify and build

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Webpack is explicitly selected for this Windows project because Turbopack's CSS worker failed in the current installation. Type checking remains enabled during the production build.

For browser tests, initialize the database and demo accounts first, then run:

```powershell
npm run test:e2e
```

The test runner uses Microsoft Edge on Windows. On other systems install the Playwright Chromium browser using `npx playwright install chromium`. Tests exercise the real application and live registry, so an internet connection is required. They write screenshots, sample CSV exports and a PDF report under `submission/` using fictional demo data.

Read [SUBMISSION_GUIDE.md](SUBMISSION_GUIDE.md) for a presentation script and project explanation.
"# ClinAgent" 
