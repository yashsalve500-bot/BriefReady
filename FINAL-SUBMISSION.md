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

React, TypeScript, Vite, Lucide, FastAPI, ONNX Runtime with Xenova BGE small EN v1.5, Gemini, Groq, RapidOCR, faster-whisper, SQLite, Vercel and Vercel Blob support this build. See package-lock.json, requirements.txt and deploy/requirements.txt for dependencies. The prior Team Oasis prototype and its public repository informed workflow comparison. Codex assisted with planning, code, UI, tests, synthetic examples, debugging and documentation. Confirm licences and disclose any additional reused components, templates and AI assistance before filing.

## Team evidence to complete before submission

Record the actual participant names, individual responsibilities, repository evidence, significant tools and development dates. Preserve the original history. Confirm the official build window, repository access and public production build. No roles or participant observations are inferred from commit authorship.

## Release checklist

- Test hosting separately from local SQLite. In two browsers, verify a synthetic shared snapshot, restricted replies, selective approval, stale snapshot notice, revocation and expiry.
- Inspect both PDFs with long text and Hindi on target devices. Never send the private copy to clients.
- Test recording consent, deny permissions, select a speaker, choose a chat side, open quoted media and verify the source location. Browser tab audio support varies.
- Check keyboard navigation and focus, reduced motion, high zoom and small displays. Hindi assistance currently covers selected controls, headings and known questions. Free-form text is preserved.
- Publish actual feedback, raw denominators and known misses. Future work includes full interface localization, richer category coverage, conflict-aware cross-tab editing and device testing.
