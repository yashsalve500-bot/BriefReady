# BriefReady release verification · MeetAndHack Round 2

Tests on 2 January 2027 IST used synthetic requests, isolated Chrome profiles and the public deployment. These are engineering checks, not participant observations. Browser rules are deterministic. AI wording and the number of open questions may vary.

## Reproduce the main path

Start a new brief with this fictional message.

> We need a modern website for our yoga studio. Let visitors book a trial class. We'll confirm by phone. Please don't collect payment online. We'll provide the photos.

1. Analyze twice in separate drafts. On both runs the booking question came first. The copied checklist excluded payment. Each result kept two deliverables, two client responsibilities and one exclusion.
2. Download both reports from Brief tools. Four files reopened successfully. All contained the trial, phone, photos and payment language. Evidence appeared only in the two private reports.
3. From Changes, mark the baseline agreed and compare “Take a deposit online.” Declining keeps the draft. Selecting the deposit preserves phone confirmation, photos and the exclusion of other online payments. Undo removes the deposit.
4. Create a synthetic link, open it in another Chrome context and send a suggested time. Accept the answer as the owner. Check the outdated snapshot warning, revoke, then reload the client view. The old link must show an expiry or revocation message.

## Results and boundaries

| Check | Observed |
|---|---|
| Automated suites | 69 frontend tests and 52 backend tests passed. One Starlette dependency deprecation warning. The trust page reported 37/37 on fixed browser cases. |
| Inference | One Gemini request returned 502 and automatically continued via Groq. Two subsequent release runs used Gemini. Server-only BGE handled a design request. Blocking all three analysis calls in the test browser produced browser rules. |
| Input protection | Punctuation and entirely masked text previously reached analysis. Invalid input now stops before transmission. Oversized pastes previously lost the end. A paste over 12,000 characters now preserves the previous draft. An empty text import also preserves it. |
| Privacy and edits | The preview masked a synthetic email. An unsupported commitment required confirmation and could be kept privately. The client preview omitted it. Answering the booking question increased sample readiness from 33% to 43%. Undo was available. |
| Media | WhatsApp selection extracted only the chosen speaker. Screenshot recognition preserved the payment exclusion. Voice transcription preserved the photo owner. Consent gates and denied microphone handling were exercised. |
| Recovery | Cancel retained the request. Empty library, rename, duplicate, search, delete, undo, clear, IndexedDB reload, invalid backup rejection and importing two drafts as copies worked. |
| Presentation | All 15 examples opened. The 15-step reduced-motion tour returned to the original draft. Text, Markdown and WhatsApp copies preserved the exclusion. The reply checker flagged Friday and payment language. |
| Responsive layout | At 320, 390 and 768 CSS pixels the landing page, composer, review, brief, comparison and library had no page-level horizontal overflow. This does not establish touch or physical device support. |
| Installation | A clean source export with the release frontend, pinned Python requirements, npm ci and a production build returned HTTP 200 for the app and health endpoint in FastAPI TestClient. Local AI was disabled and no keys were copied. |

## Limits

The tour simulates replies. A real shared snapshot is accessible to anyone with its link. Owners should revoke before clearing their storage. Expiry over a full seven days, concurrent edits across devices, physical call capture, screen readers and exhaustive localization were outside this run. Free-form Hindi input is not automatically translated. No completed interviews or independent holdout scores are claimed.
