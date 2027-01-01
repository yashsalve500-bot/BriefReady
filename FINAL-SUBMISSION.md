# BriefReady · Team CodeSTR · Round 2

## Problem and result

Freelancers often receive requests as fragments of conversation. BriefReady keeps the client's wording beside a review so the freelancer can separate agreed work, responsibilities, exclusions and decisions that affect the estimate. A requester can also improve their own message before sending it.

## Architecture

```mermaid
flowchart TD
  A[React workspace] --> B{Input}
  B --> C[Text or selected WhatsApp speaker]
  B --> D[Consent for unmasked media]
  D --> E[Local OCR or Whisper / hosted Gemini or Groq]
  E --> F[Review transcript and speaker]
  C --> G[Preview and mask]
  F --> G
  G --> H[Browser rules]
  G --> I[FastAPI]
  I --> J[Gemini then Groq then BGE]
  J --> K[Check source offsets, exclusions, dates and ownership]
  K --> L[Editable review]
  H --> L
  L --> M[Private working copy and version history]
  M --> N[Client preview and local PDF generation]
  M --> O[Explicit sharing]
  O --> P[SQLite locally / private Vercel Blob in production]
  P --> Q[Client reply]
  Q --> R[Owner reviews each answer]
  R --> L
```

Model outputs are suggestions. The server matches quotes to the supplied text and rechecks clauses for responsibility and negation. A quote match alone cannot establish meaning. The UI ranks unresolved topics by weight and limits immediate asks to five, with the rest visible in a separate section. Users can defer, correct or keep suggestions private. Browser rules also power instant samples. The example tour simulates publishing.

## Three commitments to demonstrate

1. Paste the studio website example. Compare the source, checklist and client copy. Payment must be an exclusion and the checklist must not ask the freelancer to process payments.
2. Show why choosing between a time request and a real-time slot affects availability and double-booking work. Resolve it before discussing visual style.
3. Mark the scope agreed. Compare “Take a deposit online.” Show before and after, decline once and then accept only the deposit. Other payments remain excluded. Verify phone confirmation and photo ownership remain unchanged, then undo.

## Two-minute presentation script

- **0–20 seconds** — Show the client's exact message and explain why a quote based on “book a class” could hide significant work.
- **20–45 seconds** — Run analysis. Point to evidence, exclusions and the booking question. Explain how unresolved decisions change readiness.
- **45–75 seconds** — Open the client preview and private report. Show the remaining questions, send a synthetic reply through the test link and apply it after review.
- **75–105 seconds** — Demonstrate the deposit follow-up and undo. Show the agreed snapshot beside the current draft.
- **105–120 seconds** — Open the trust report and describe one fixed failure. A changed delivery date originally removed SVG and PNG from the task. The regression now checks them independently.

## Evidence and limits

The in-app trust report runs 37 browser assertions covering selected labels and examples. The recorded comparison in src/provider-checks.json uses three known synthetic requests with three engines. The evaluation includes the rules after extraction. It measures quote offsets and selected categories, not raw model accuracy. A first pass missed a revision limit with BGE. The rule for explicit revision counts now preserves that limit. The rerun matched all selected checks with two warnings across nine results. Results can vary. Reproduce with the commands in README.md.

The proposed held-out study requires independent labels before evaluating the 20 reserved prompts in evaluation/holdout.md. Do not tune on this set. The development requests and previous audit do not count as held-out evidence. The usability study has no recorded participants in this submission draft.

## Data and access

Browser session storage is the default. Opt-in IndexedDB stores drafts including original messages, private notes and share controls on that browser. Avoid shared devices. Backups include private text and omit link credentials and raw media. Media can expose names or sensitive content before masking. In hosted mode the user consents separately to Gemini for screenshots or Groq for audio. Media evidence is held in the active tab. An explicit share creates a snapshot for seven days. A link holder can read and respond. It does not prove identity. Never publish share tokens, owner credentials or API keys in screenshots.

## Tools and originality

React, TypeScript, Vite, Lucide, FastAPI, ONNX Runtime with Xenova BGE small EN v1.5, Gemini, Groq, RapidOCR, faster-whisper, SQLite, Vercel and Vercel Blob support this build. See package-lock.json, requirements.txt and deploy/requirements.txt for dependencies. The prior Team Oasis prototype and its public repository informed workflow comparison. Codex assisted with planning, code, UI, tests, synthetic examples, debugging and documentation. The Round 1 proposal also credits a Team Pookie proposal and ChatGPT assistance with research and preparation. The comparison above refers to the public prototype.

## Changes since the proposal

| Planned | Delivered | Reason |
|---|---|---|
| One pasted message | Paste remains central. A speaker filter, text files, screenshots and audio also supply text for review. | Avoid manual retyping while retaining control over what enters analysis. |
| Compare candidate models | Gemini, Groq, local BGE and browser fallback | Preserve a usable draft if a provider or network fails. |
| Session drafts and copied replies | Optional device storage, PDF reports and revocable client snapshots | Return to a project and collect answers without requiring a client account. |
| Independent labels and a timed usability study | Development benchmarks and browser checks completed. Independent work remains open. | The available tests cannot establish unseen accuracy or freelancer time savings. |

## Responsibilities proposed in Round 1

Anand Utture planned backend validation and failure handling. Shreyas Warghude planned model evaluation and evidence checks. Yash Salve planned frontend interaction and accessibility. Om Wagh planned QA and deployment. These are planned assignments only.

## Next three milestones

1. Have two reviewers label the 20 reserved prompts independently. Measure unsupported commitments and the proportion of critical gaps covered by the first five questions. Targets are zero unsupported tasks and at least 85% coverage.
2. Run the five-person counterbalanced manual versus assisted study. Include mobile and Hindi checks. Publish median completion times, errors, device details and missed exclusions so usability changes have a baseline.
3. Improve owner recovery and respondent verification. Simulate a lost tab and a forwarded link, then verify that an unauthorized reader cannot act as the owner and that revoked links remain inaccessible.

See [release verification](evaluation/release.md) for test boundaries and reproduction steps.
