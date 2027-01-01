# BriefReady comparison · Six matched client requests

## How to read the results

I pasted identical fictional requests into [Team Oasis’s hosted app](https://briefready-five-jade.vercel.app/app) and [our local build](http://127.0.0.1:8000/). Both used automatic project selection and their default analysis paths. Our default used BGE small EN v1.5 and rules. I waited for the hosted app’s provisional result to be replaced before recording its final findings. The tables describe one run. A hosted model can return different answers on another run.

I checked whether each deliverable, owner, constraint, amount and date stayed faithful to the message. I also checked whether questions repeated supplied information or converted uncertainty into commitments. These are hand-selected regression cases. They cannot establish an overall accuracy percentage or a statistically significant lead.

## Final browser observations

Counts are confirmed / unclear / missing. Local exclusions are shown separately after the plus sign. The hosted site can include a prohibition among confirmed findings. Scores reflect how each product defines readiness, not accuracy. The hosted app sometimes showed additional questions outside the missing count.

| Case | Hosted findings | Hosted readiness | Local findings + exclusions | Local readiness |
| --- | --- | --- | --- | --- |
| Ceramics | 3 / 2 / 11 | 22 | 3 / 3 / 7 + 1 | 30 |
| Logo | 5 / 0 / 6 | 54 | 4 / 0 / 6 + 1 | 50 |
| Reels | 4 / 0 / 8 | 18 | 4 / 0 / 4 + 1 | 50 |
| Conflicting dates | 2 / 3 / 12 | 9 | 1 / 2 / 6 + 1 | 19 |
| Bakery | 5 / 0 / 10 | 40 | 4 / 0 / 4 + 0 | 55 |
| Landing page | 4 / 0 / 12 | 20 | 3 / 0 / 7 + 1 | 31 |

## Requests and evidence

### 1. Ceramics studio

> Build a modern website for our ceramics studio quickly. Include a class booking form. We will supply photos. No online payments.

The hosted quick pass called the form both booking and contact. The final pass corrected that and preserved the payment restriction. Its three confirmed cards omitted who supplies photos. Its two unclear items covered style and urgency. Our review also records the client as the photo owner and asks whether staff confirm requests or users pick live slots. That scheduling choice changes implementation effort.

### 2. Logo design

> Design a logo for Pine Cafe by 18 June. Budget is $500. We will supply the brand guidelines. No printing.

The hosted site identified the logo, brand, deadline and budget, but the displayed budget lost its currency. It described brand guidelines as project work and omitted the printing prohibition from its five confirmed cards. It asked useful questions about concepts, usage and source files. Our original review kept the full sentence but still asked for a date. The corrected brief assigns the logo to the freelancer and guidelines to the client, separates delivery by 18 June, retains $500 and excludes printing. New questions cover concepts, usage and rights.

### 3. Video editing

> Edit three 30-second reels for Instagram. Include captions. We will send the footage. No music. Deliver by 12 May.

Both final reviews preserved quantity, duration, Instagram, captions, no music and the delivery date. The hosted confirmed cards omitted footage supply. Our review retained it. Previously our only missing question concerned aspect ratio. We now also ask about budget, revisions and acceptance, reducing readiness from 81 to 50. No question about supplying footage is needed here.

### 4. Conflicting instructions

> Build a website. Launch by 20 May. Launch by 24 May. Maybe add a shop. No online payments.

Both sites withheld the shop and conflicting dates from commitments. The hosted review showed each conflicting date individually. Our review puts both dates in one resolution question and keeps payments excluded. The two unclear counts differ because of grouping. Neither date should be selected without confirmation.

### 5. A relatively complete bakery request

> Build a five-page website for a bakery with Home, About, Menu, Gallery and Contact. We will provide the copy and photos. Budget is $1200. Launch by 10 July.

The hosted site separated page names into a dedicated finding. It recorded photo ownership but still asked if photos were available. Its displayed budget omitted the currency. Our brief keeps the five page names together, preserves $1200 and avoids asking again for pages, copy or photos. We corrected a rule that treated the page name Contact as evidence of interactive functionality. The local review now asks what visitors should be able to do. Menu and Gallery also appear in the sitemap tools.

### 6. Compound sentence and scope change

> Create a landing page and we will supply the images. Include a contact form but no newsletter signup.

The hosted final pass correctly separated the four decisions. Our original client preview put the whole first sentence under client responsibilities. The corrected preview has two deliverables, one client responsibility and one exclusion. It asks where form submissions should go. A separate automated case checks that an explicit routing instruction suppresses that question.

I tested a second message locally.

> Add a newsletter signup. Launch by 10 July.

Previously the newsletter appeared as new work. It now appears as a scope reversal beside the previous exclusion. Both proposed changes start unchecked. I applied only the launch date, reopened the client preview, verified the exclusion remained, and triggered a successful client PDF download. The scope warning requires a human decision. It does not independently authenticate a client.

## Workflow comparison

| Step | Hosted app | Our build |
| --- | --- | --- |
| Intake | Client or self-review, automatic or seven explicit categories, Hindi switch, examples, chat, voice, screenshot and live-call controls | Automatic or four explicit categories, examples, chat, voice, screenshot, live call, manual review and a masking preview |
| Processing | Staged checklist, source highlights, provisional cards and automatic replacement | Immediate browser findings, choice to accept early, local or cloud analysis, optional four same-model readings |
| Evidence and review | Confirmed, unclear and missing tabs, source links, ownership, impact, coaching, risks and exclusions | Highlight navigation, evidence labels, expandable findings, separate exclusions, user-confirmed suggestions, deferred versus unnecessary questions |
| Clarification | Up to seven leading questions with options and more questions available | Five prioritized client questions at a time, additional decisions in the editor, estimated readiness gain and explicit confirmation |
| Brief | Editable overview, summary, requirements, scope, questions and additional sections | Scope distribution, editable sections, conditional sitemap draft, private notes and separate client preview |
| Handoff | WhatsApp, Markdown, client and internal PDF choices, share link | Text, WhatsApp, Markdown, client and freelancer PDFs, seven-day snapshot with preview and reply handling |
| Changes | No equivalent follow-up sequence verified in this run | Baseline, before/after review, reversal warning, selective apply, history and undo controls |

The hosted app still offers broader project categories, a dedicated self-review mode, a Hindi interface and a more explicit overview. Our five-question limit is intentionally retained because the shared snapshot also uses that limit. We did not change the data contract just to match a question count.

## Verification and limits

- 37 frontend tests and 41 backend tests passed. The production build passed. The Python runner reported an upstream Starlette/AnyIO deprecation warning.
- Replayed all six requests through the rebuilt local browser UI. Gemini and Groq each passed live spot checks for the logo and landing-page extraction fixes before the last form-routing refinement.
- Regression inputs are in [tests/parity.json](tests/parity.json). Run `npm test`, `.venv\Scripts\python -m pytest -q` and `npm run build` in PowerShell.
- Tested the text workflow. Other intake controls were inspected only. No links were published and no messages were sent. I inspected both sites’ export and sharing options and verified the local client download event. I did not compare rendered PDF layouts, run a live recipient round trip or download the hosted exports.
- Dates in new task extraction cover English day-month terms such as “by 18 June”. Other date formats, mixed languages, uncommon exclusions and multi-stage deadlines need separate test cases. Topic matching and AI output can still be wrong. Review the source before sharing.
