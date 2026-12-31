# BriefReady workflow audit

**Historical baseline.** This audit predates the four-phase implementation. See README.md for the new readiness, interpretation, sharing, import, revision, language and review features. The matrix below records the earlier build.

**Verdict** The CodeSTR build supports the main freelancer text workflow. It has substantial gaps against the previous team's prototype. Passing the CodeSTR test suite does not certify equivalence.

**Baseline** [Reference commit 3ae58ef](https://github.com/VyomVyas4765/briefready/tree/3ae58ef898425437ad5144b79806f67c63b3249f), checked against the public repository HEAD, [reference scenarios](https://github.com/VyomVyas4765/briefready/blob/3ae58ef/e2e/app.spec.ts) and [live app](https://briefready-five-jade.vercel.app/app). CodeSTR local base bbec08f plus the working-tree fixes described below. The reference scenarios are a checklist. They were not run against CodeSTR. The live reference sample was precomputed. CodeSTR used the actual local BGE model and deterministic rules.

## Like-for-like sample

Input — “Build a modern website quickly”

| Observation | Previous team | CodeSTR before fixes | CodeSTR after fixes |
|---|---|---|---|
| Confirmed / unclear / missing | 1 / 2 / 12 | 1 / 2 / 1 | 1 / 2 / 7 |
| Visible client questions | 7 | 3 | 5, by design |
| Readiness | 13/100 with next actions | Absent | Absent |
| Confirmed task | Website | Build a website quickly | Build a website |

After fixes, the initial five questions ask about delivery, pages, functionality, copy ownership and budget. Remaining decisions stay in the editor. Counts reflect different review criteria and are not measures of accuracy.

## Reference coverage

Working covers the stated path only. Partial indicates an implemented subset. Missing means the user cannot complete that workflow in CodeSTR. These classifications draw on code inspection as well as the specific checks below.

| Reference | Workflow | CodeSTR status and gap |
|---|---|---|
| E1 | Sample → review → edit → copy | Working for text. Three examples and manual entry. Samples go through review and consent. |
| E2 | Evidence and guarded edits | Partial. Quote highlighting works. An unsupported positive edit can still be saved as a commitment. Add an assumption guard. |
| E3 | WhatsApp export | Missing speaker selection and attribution. Plain text and Markdown import do not identify the client. |
| E4 | Non-project rejection | Partial. Common greetings handled. Unrelated prose can still trigger project questions. |
| E5 | Service failure | Partial. Browser-only rules, error message and manual path exist. No automatic improving stream or tested full cold-start offline experience. |
| E6 | Client self-review | Missing requester mode and rewritten enquiry. |
| E7 | Saved briefs | Partial. Same-tab session refresh works. No durable cross-session library, search, sorting, duplicate or undo delete. |
| E8 | Share link | Missing publishing, expiry and revocation. |
| E9 | PDF export | Partial. Browser print for client view. No dedicated internal and client PDF downloads. Print output not verified. |
| E10 | Navigation | Partial. Ctrl/Command + Enter starts review. No route-based workspace recovery or dedicated 404 screen. |
| E12 | Mobile | Selected 320 px review, compare, draft and preview screens had no horizontal overflow. Other devices, keyboard and screen-reader behaviour need broader checks. |
| E13 | Client copy | Partial. Private notes excluded. No dedicated editable sign-off and next-step workflow. |
| E14 | Remote answers | Missing. Local answer entry and pasted changes are available. |
| E15, E17 | Voice capture and voice sample | Missing transcription and timestamp links. |
| E16 | Chat screenshots | Missing OCR, speaker side and image evidence. |
| E18 | Trust report | Missing public run history, per-case metrics and feedback. Local regression tests only. |
| E19 | Live call | Missing recording, consent, transcription and live prompts. |
| E20 | Scope changes | Partial. Compare, approve selected topics, decline and undo. No agreed baseline, named history or drafted change reply. Topic matching can group multiple statements. |
| E21, E22 | Localisation | Partial Hinglish recognition only. No Hindi UI, localised brief or Hindi answer workflow. |
| Tour, extension and distribution | Onboarding and browser integration | Missing guided tour, browser extension, installable offline shell and mobile share target. |
| Review aids | Decision support | Partial. Impact explanations and priority questions exist. No readiness drivers, multi-reader interpretations, answer chips, sitemap, reply checker or structured feedback. |
| Settings and output | Preferences and formats | Theme switch and plain copy available. No export profile, persistent preferences or WhatsApp/Markdown output menus. |

## Checks run

- Production build passed. Run `npm run build`, `npm test` and `.venv\Scripts\python -m pytest -q`. Fourteen JS checks and sixteen Python checks passed. One dependency deprecation warning came from the Starlette test client.
- Seven shared fixtures in tests/parity.json exercise both engines. They cover urgency, mixed exclusions, competing dates, video scope, greetings, a Hinglish budget phrase and the studio scenario. These are regression fixtures, not an independent held-back evaluation.
- Browser checks covered the benchmark, the studio sample, exact source highlighting, adding a private note, actual checklist and client clipboard text, one-of-two changes, undo, session reload and narrow layouts. The client clipboard preserved phone confirmation and the exclusion, omitted the private marker and excluded the undone deposit.
- Gemini and Groq adapter tests used simulated HTTP responses. No live cloud comparison, user study, full accessibility review, print verification, forced browser network outage or production deployment check was performed.

## Fixes and priority

The local changes separate trailing “without” exclusions, flag competing delivery dates, remove tested tentative timing from tasks, improve website questions, preserve video work alongside relative deadlines, handle common greetings and prevent one vague budget phrase becoming an exclusion. Browser rules now use the masked preview while retaining original source links locally.

1. Protect client commitments first. Review ungrounded edits as assumptions, improve mixed-clause and speaker handling, compare two live models on the same labelled cases, and publish failures.
2. Close the client workflow. Add readiness explanations, editable sign-off, reply checks and tested client/internal PDF exports. Add explicitly consented share links and version-bound answers.
3. Expand supported inputs. Start with WhatsApp speaker selection and multilingual tests. Treat audio, screenshots, calls and the extension as separate work requiring privacy and reliability checks.
