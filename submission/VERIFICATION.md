# ClinAgent verification — 30 October 2026

The finished application was built and tested locally with Node.js 24 on Windows.

| Check | Result |
| --- | --- |
| ESLint | Passed |
| TypeScript | Passed |
| Unit tests | 12 passed across 2 files |
| Next.js production build | Passed with Webpack and type checking enabled |
| Browser integration tests | 5 passed against the production server |
| Source archive privacy check | 0 private configuration entries |

## Browser scenarios verified

1. Anonymous requests cannot access protected patient or trial APIs.
2. A patient signs in, retrieves 40 live registry studies, exports CSV and opens a detailed study report. Mobile layout has no horizontal overflow. A PDF report is generated.
3. A reviewer selects the consenting demo patient, retrieves patient-specific rankings, saves a study with notes and exports the shortlist.
4. An administrator sees users and actual reviewer access records.
5. Registration requires sharing consent, incorrect reviewer codes are rejected, patient accounts cannot elevate their role or match another patient's profile, future birth dates are rejected, consent can be withdrawn, and account deletion invalidates the session.

## Included output

- `screenshots/`: seven captured views, including mobile results.
- `outputs/trial-matches.csv`: 40 live study results and scoring explanations.
- `outputs/shortlist.csv`: a saved reviewer shortlist using a fictional patient.
- `outputs/study-report.pdf`: printable study details and eligibility criteria.
- `ClinAgent-source.zip`: application source, configuration examples and instructions. Real environment settings and generated dependency/build folders are excluded.

The screenshots and exports use fictional demo accounts. Study records come from ClinicalTrials.gov and may change. The score is a rule-based ranking, not an eligibility probability. Hosted database and live search access require an internet connection.

Start the existing installation with `npm start` after a production build, or `npm run dev` during development. Open http://localhost:3000. Login credentials and the demonstration script are in SUBMISSION_GUIDE.md and README.md.
