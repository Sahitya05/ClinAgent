# ClinAgent submission guide

## Project title

**ClinAgent: A rule-based clinical trial discovery and reviewer workspace**

## Abstract

Finding relevant clinical trials requires comparing study criteria with a patient's condition, age and location. ClinAgent provides a browser-based workspace that retrieves current study records from ClinicalTrials.gov and ranks them using explainable rules. Patients control the profiles they enter and whether reviewers can access them. Reviewers can examine patient-specific results, read official criteria and save trial shortlists with notes. Results can be exported as CSV, and individual study reports can be printed or saved as PDF. The project demonstrates full-stack development, external API integration, authentication, database persistence, access control and explainable scoring. It supports research review; it does not determine eligibility or enroll participants.

## Start before the demonstration

If setup has already been completed, run `npm run dev` and open http://localhost:3000. Keep the laptop connected to the internet. Stop the existing server before starting another on the same port.

If starting from a new copy: `npm install`, configure `.env.local`, then run `npm run setup`, `npm run db:push`, `npm run demo:seed`, and `npm run dev`. Detailed instructions and demo credentials are in README.md.

## Five-minute demonstration

1. **Login — 30 seconds.** Explain the patient and reviewer workspaces. Sign in as `patient@clinagent.demo`, password `ClinAgent2026!`.
2. **Patient profile — 45 seconds.** Show the fictional profile: Type 2 Diabetes, India, date of birth 1 January 1990. Use Edit profile to show input fields and the sharing-consent checkbox. Keep consent enabled for the reviewer demonstration.
3. **Matching results — 60 seconds.** Show study cards and ranking explanations. Explain that recruitment, age and location affect the score. Change a recruitment or location filter. Clear filters if no studies remain. Explain that up to 40 records are retrieved per search.
4. **Output — 45 seconds.** Click Export CSV. Open a study and show inclusion criteria, exclusion criteria and sites. Click Print / Save PDF and choose Save as PDF. Point out the official registry link.
5. **Reviewer workflow — 60 seconds.** Sign out, then sign in as `doctor@clinagent.demo` with the same demo password. Open Patient directory and click Review matches for Aarav Sharma (Demo). Explain that these scores now use that patient's profile. Save a study with review notes, return to the directory and export the shortlist.
6. **Audit records — 30 seconds.** Sign in as `admin@clinagent.demo` with the same demo password and open Admin Panel. Show the recorded reviewer access.
7. **Conclusion — 30 seconds.** State the current limitations and possible future work: richer structured criteria, larger search pagination and validated matching methods.

## What to submit

- Application source, package.json, package-lock.json, README.md and this guide.
- Screenshots of login, patient results, study details, patient directory, shortlist and admin logs.
- A sample `trial-matches.csv`, `shortlist.csv` and `study-report.pdf` using fictional demo data.
- Your institution's required report or presentation cover sheet.

Browser tests generate the screenshots and sample outputs in the `submission/` directory. Never include `.env`, `.env.local`, `.neon`, authentication tokens, real patient information, `node_modules` or `.next` in a public submission. Anyone running the source needs their own environment configuration.

## Questions you may be asked

**Is this AI?** The current matcher uses explicit weighted rules. It has no trained model or LLM. The value is transparent ranking and an integrated patient/reviewer workflow.

**Where do the trials come from?** ClinicalTrials.gov API v2. The application displays real public registry records and links to their source. Results can change over time.

**How is a score calculated?** Starting score 35; add or subtract points for recruitment, age, location and text overlap, then constrain the result to 0–99. An age mismatch is labeled unlikely. A possible exclusion overlap requires review. See `lib/trial-match.ts`.

**Does a score of 99 mean 99% eligible?** No. It is a heuristic ranking score. Actual eligibility depends on the complete criteria and investigator review.

**How does the reviewer see the correct patient's results?** The selected patient ID is sent to protected matching routes. The server verifies the reviewer role and the patient's current sharing consent, loads that patient's profile, and computes their ranking.

**What happens if a patient withdraws consent?** Their profile is omitted from the directory and shortlist listings. Matching endpoints deny further reviewer access. The patient can still search for themselves.

**Is the project certified for clinical use?** No. It is an academic prototype demonstrated with fictional profiles. An audit-log screen is not a compliance certification.

## Main files

| Area | Location |
| --- | --- |
| Login and signup | components/auth/auth-screen.tsx |
| Matching rules | lib/trial-match.ts |
| Registry integration | lib/registry.ts |
| Patient search | components/dashboard/trial-search.tsx |
| Reviewer workspace | components/dashboard/patient-directory.tsx |
| Access checks | lib/matching-context.ts |
| Authentication | lib/auth.ts and lib/session.ts |
| Database tables | lib/db/schema.ts |
| CSV output | lib/export.ts |
| Automated checks | __tests__/ and e2e/ |
