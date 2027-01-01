# BriefReady final-round comparison

Team CodeSTR · [Production](https://briefready-codestr.vercel.app/) · [CodeSTR a3a987e](https://github.com/yashsalve500-bot/BriefReady/tree/a3a987e) · [Team Oasis production](https://briefready-five-jade.vercel.app/) · [Reference source 3ae58ef](https://github.com/VyomVyas4765/briefready/tree/3ae58ef)

## Recommendation

Keep the existing design and demo the studio workflow. Spend the remaining build time on preserving facts, exposing open decisions and measuring the three Round 1 promises. A judge can expose all three weaknesses by pasting one request, opening the client preview and comparing it line by line. Avoid claiming a general accuracy lead.

## Evidence and limits

- **Live** means observed on a production interface. Both sites received the same three invented messages in the normal freelancer flow. The reference sometimes showed provisional Quick mode. The results below use its later full results. Our three runs reported gemini-3.1-flash-lite. No controlled latency or provider benchmark was performed.
- **Local** means tested at the submitted CodeSTR revision. 49 frontend tests and 42 Python tests passed. One Starlette dependency deprecation warning appeared. All 15 examples were run through the browser rules function. Passing tests do not establish semantic accuracy.
- **Source** means inspected implementation, project documentation or the winners’ [workflow scenarios](https://github.com/VyomVyas4765/briefready/blob/3ae58ef/e2e/app.spec.ts). The scenarios describe intended behavior. I did not execute the winners’ suite.
- **Not verified end to end in production** includes real recordings, screenshot recognition, live calls, extension installation, offline startup, induced provider failures, link creation and revocation across devices, hosted reply storage, Hindi PDF rendering, screen readers and physical phone browsers. I triggered both CodeSTR PDF downloads but did not inspect these specific files visually. No real client material or published test links were used.

## The three matched requests

### 1 · Booking and exclusion

> We need a modern website for our yoga studio. Let visitors book a trial class. We’ll confirm by phone. Please don’t collect payment online. We’ll provide the photos.

**Live, CodeSTR** — 4 confirmed, 2 unclear, 8 missing, 1 exclusion and 33% readiness. The first question asked about preferred time versus available slots. Styling came later. The copied checklist had two tasks and no payment work. Phone confirmation and photo supply stayed with the client. The supporting explanation in backend/review.py distinguishes staff scheduling from availability and double-booking checks.

**Live, Oasis** — 4 confirmed, 1 unclear, 12 missing, 17/100. It preserved the payment prohibition and phone confirmation. It did not extract the supplied photos among its four confirmed items. Pages, date and budget led its seven questions. The checklist included phone confirmation and several optional website tasks labelled To be confirmed. Our clearer separation of responsibilities is worth keeping.

**Live, CodeSTR follow-up** — “Take a deposit online.” Changes showed the prior prohibition, a scope reversal and an initially unselected change. After selecting and applying it, the copied client brief allowed the deposit, excluded other online payments and retained phone confirmation and photos. This is the strongest final demo. Test decline, undo and restoring history again on the production release candidate.

### 2 · Logo and revised deadline

> Design a logo for Leaf Studio. Deliver SVG and PNG by 12 May. Budget ₹8,000. We’ll provide the colours. No printing. Actually, deliver by 19 May instead.

**Live, CodeSTR** — 3 confirmed, 1 unclear, 5 missing, 1 exclusion and 32% readiness. It preserved budget, ownership and printing restriction. The dates correctly triggered a conflict. SVG and PNG appeared only inside the conflicting date question, leaving the actual deliverables incomplete. An answer about the date could then lose the formats.

**Live, Oasis** — 4 confirmed, 2 unclear, 6 missing. SVG and PNG remained confirmed and the date question isolated the two dates. Logo creation appeared twice. Colour ownership and printing restriction were absent from its confirmed list. Neither output was perfect.

**Fix** — Split the format obligation from its date before resolving contradictions. The verb lists in backend/review.py and src/engine.ts omit “deliver” in the date-splitting path. Test more than adding a verb. Keep source spans for each claim, deduplicate equivalent tasks and change only the date when answered. Verify original text, checklist, client copy, both PDFs and a shared snapshot.

### 3 · Video editing or ongoing social management?

> Edit two 30-second vertical reels for Instagram by 10 August. I’ll send raw footage. Include English captions. No music. Budget ₹6,000. One revision.

**Live, CodeSTR** — 6 confirmed, 0 unclear, 1 missing, 1 exclusion and 83% readiness. Client copy preserved quantity, duration, orientation, platform, date, footage owner, captions, music exclusion, budget and revision count. It asked about acceptance criteria.

**Live, Oasis** — 6 confirmed, 0 unclear, 7 missing. The final result captured most production requirements but asked about weekly posting, platforms, management duration and success after three months. It missed the footage owner in its confirmed list. Keep our focused video questions. A larger question count would have made this result worse.

## Workflow comparison

| Area | What CodeSTR has | What Oasis adds or does differently | Recommended action and evidence |
|---|---|---|---|
| Landing and tour | Four groups with 16 cards, targeted studio tour, masking demo, light and dark themes | Separate privacy and trust destinations, public extension and About links, interactive reader demonstration | Put one real before/after result and a link to measured outcomes near the main CTA. Live sections and source |
| Examples | 15 filterable examples, local review or edit before AI | 13 in a dedicated library, including client mode, playable voice and chat examples | Make example labels match actual functionality. Offer “Reanalyse with AI” inside example review. Live library and local results |
| Project types | Auto, Website, Design, Video, General | Dedicated mobile app, store and social decision sets among others | Add rules for app platforms and permissions, store checkout and fulfilment, social posting frequency and moderation. Live selection and source |
| Text intake | One click, text file, manual mode, masked preview, server-only and browser-only controls | Separate freelancer and requester modes, saved default mode | Add a client entry point that ends with a rewritten enquiry. Current improved-copy action is buried in Brief tools. Live and source |
| Invalid input | Empty and common greeting guards | Dedicated non-request test scenario | Test unrelated prose, casual chats and very short valid projects before adding stronger rejection. Source |
| Slow or failed AI | Provisional output, automatic Gemini, Groq, BGE and rules path | Quick mode with late replacement, retry scenarios | Make active provider, local-only state and retry unambiguous. AI ready can mean BGE passed, not that both cloud providers answered. Live and source |
| Evidence and interpretations | Quote highlighting, selected text, manual additions, four readings for ambiguous phrases, private assumptions | Verified quotes, alternate readings, coaching and feedback on flags | Add mismatch feedback and separate source matching from meaning. Check amounts, negations and who owns a task. Source |
| Decision quality | Ranked questions, impact, readiness drivers, deferral and answer handling | Up to seven questions with options, relative dates, price ranges and reference-product prompts | Retain five priorities. Show every other open topic separately. Test dates, festivals, mixed languages and “like X” prompts. Live and source |
| Brief and checklist | Editable categorized items, copyable task checklist, private notes, client preview and next step | Tabbed draft, editable checkboxes, explicit agreed scope and sign-off | Let users edit and tick tasks independently. Separate agreed work from suggestions, show owner and status. Live |
| Client handoff | Client and freelancer PDFs, copy formats, reply checker, private notes filtered | Profile branding, language preferences, client and private versions | Add sender profile and a preview of exactly what is sent. Live PDF events and source |
| Shared answers | Frozen masked snapshot, seven-day expiry, check replies, owner approval, revoke, stale snapshot warning | Active link management in Settings and richer client-language flow | Test in two browsers. Preserve owner controls across sessions with explicit consent. Local Python cycle and source, Vercel Blob path unverified |
| Scope changes | Compare, before/after, reversal warning, selective apply, draft reply, undo and history | Explicit agreed baseline and comparison against it | Add “Mark agreed” with date and version so ongoing edits cannot silently alter the comparison baseline. Live CodeSTR and reference scope screen |
| Saved work | Searchable, tab-session drafts and delete controls | Device persistence, undo deletion and profile settings | Offer opt-in device storage, expiry, undo and clear controls. Warn before losing active link management. Live settings and source |
| WhatsApp | Timestamped Android and iOS parsing, choose client | Imported chat examples connected to review | Preserve sender and timestamp when opening evidence. Local parser tests and source |
| Voice and screenshot | Consent, transcription, side selection, line exclusion and review | Play the exact quoted moment or outline original chat bubble | Store local evidence references for the session and clear on removal. Source |
| Live calls | Microphone chunks and transcript filtering | Other-tab audio, ongoing counts, “ask next” and open-topic guidance | Add prompts only after stable inference and consent tests. Source |
| Hindi and Hinglish | English app, Hindi help, mixed-language examples | UI language and client copy language are independent preferences | Prioritize client questions, replies and PDF font checks before full UI translation. Live settings and source |
| Navigation and accessibility | Keyboard controls, guided tour, reduced motion and hash navigation | Page routes, shortcuts, 404 and mobile regression scenarios | Add restore-on-refresh per draft, 320–390 px tests and focus checks for dialogs, tabs and tour return. Source |
| Quality evidence | Live Trust checks said 18/18 fixed browser assertions | [Trust report](https://briefready-five-jade.vercel.app/trust) showed 66 labelled requests and 9/10 targets met | Publish methodology, denominators, errors, model and version. These two scores measure different things. Live |
| Distribution | Web workspace | Separate [browser extension](https://briefready-five-jade.vercel.app/extension) | Defer extension work. It contributes little to the three committed improvements. Reference navigation |

## Specific release blockers and acceptance criteria

1. **Preserve independent facts.** Fix the logo case above in browser, BGE and cloud paths. After choosing 19 May, both file formats must still be confirmed. No duplicate logo task or printing task.
2. **Make the client draft complete.** The five-question cap in src/engine.ts flows through compose into src/report.ts. In the studio run ten unclear or missing entries produced only five questions. Keep five immediate asks and show the remaining distinct, non-deferred decisions under “Also unresolved”. A shared form can still request only five answers. Verify copy, PDF and share consistency.
3. **Fix the examples judges can reach first.** Local “Lunch specials” classified both Instagram management and weekday posts as unclear, with zero deliverables. “Running club” treated route logging and joining runs as unclear. “Gallery opening” treated the curator’s stated sign-off as unclear. Add expected tasks, owners and exclusions per sample. The current per-sample test checks nonempty output and quote matching, which cannot catch those failures.
4. **Prove all three Round 1 improvements.** Keep original and revised copies, a screenshot of the ranked booking explanation, and evidence of decline, accept and undo with independent facts unchanged. Include one negative case per improvement.
5. **Verify the hosted handoff.** Use a synthetic brief, a second browser and a private note. Publish, answer, refresh owner inbox, accept one answer, undo, edit the draft, confirm the old snapshot is unchanged, revoke and verify access ends. Check the owner can recover or receives a clear warning before losing the tab. Run both PDF exports with long text and Hindi. Never include share credentials in screenshots.

## Round 2 submission packet

Use the applicable two-round instructions. The supplied problem statement lists core workflow 30, technical depth and reliability 25, plan progress 20, three improvements 15 and usability 10. The separately listed Round 3 is not assumed mandatory.

- **30** — Record the studio request through client copy and the selective deposit revision. Include a working production link and judge-accessible source.
- **25** — One architecture diagram with browser masking, provider fallback, quote validation, private versus shared storage and media consent. Report automated tests separately from production observations. Include failure handling and known limitations.
- **20** — Map the submitted plan to implemented, partial and deferred features. The proposal called for 10 tuning requests and 20 held-out examples with two independent reviewers. Keep this audit’s examples out of the held-out set. Report exact quote matches, unsupported tasks and top-five critical-gap coverage with raw denominators. The proposed targets were 100%, zero and at least 85%. Do not present them as achieved without evidence.
- **15** — Show the three acceptance tests from page 4 of the CodeSTR plan. The booking explanation should be visible where the question appears.
- **10** — Collect structured freelancer feedback where feasible. The plan proposed five users comparing manual and assisted work. Record time, mistakes and changes made. Make actual sample size and limitations explicit.
- Include named team contributions, build-window evidence, services, libraries, templates, reuse and significant AI assistance. Preserve truthful history. Update the root README to distinguish local SQLite and local media tools from hosted Blob and cloud media. Mark historical audit files as superseded in the submission index.

## Suggested two-minute demonstration

0–20 s — Paste the studio message. Point out who supplies photos, who confirms by phone and what is excluded.

20–45 s — Show the source quote and why booking method impacts estimates more than styling. Answer one question.

45–75 s — Copy the checklist and show the client preview with no private notes. Show a client reply if the hosted round trip has passed.

75–105 s — Compare the deposit follow-up. Accept only that change, verify the remaining payment restriction and original phone confirmation, then undo.

105–120 s — Show measured evidence and one known limitation. Keep the detailed video example ready as a second demonstration.
