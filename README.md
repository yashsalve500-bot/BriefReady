# BriefReady — Team CodeSTR

[Live product](https://briefready-codestr.vercel.app/) · [Guided example](https://briefready-codestr.vercel.app/?tour=1) · [Browser checks](https://briefready-codestr.vercel.app/#/trust) · [Release verification](evaluation/release.md)

Paste a client request, check each finding against its source, then copy the brief or send a client PDF. For a quick test, open **Examples → Studio website → Review now**. Confirm that payment stays excluded and the first question asks how booking should work. This path uses browser rules. To test live AI, edit the example and select **Analyze request**.

![Review of the synthetic studio request](evaluation/studio.png)

The React workspace and the FastAPI analysis endpoint run together on one origin. Drafts, history and share controls stay in the browser session unless you enable device storage in My briefs. That option uses IndexedDB. Local sharing uses SQLite. The hosted version uses a private Blob store. See [production instructions](deploy/README.md), [Round 2 demonstration and architecture](FINAL-SUBMISSION.md) and [evaluation protocol](evaluation/holdout.md).

## Run locally

Use Node 24 and Python 3.13. On Windows, run the following from the repository root. Start in a clean checkout. The default browser review works without credentials. After installation and the first build, the last line alone starts both the site and API.

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
npm ci
npm run build
.venv\Scripts\python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000 --no-access-log
```

Open [the landing page](http://127.0.0.1:8000/), [the workspace](http://127.0.0.1:8000/#/app) or [the API schema](http://127.0.0.1:8000/docs). Build before starting the server for production assets. For frontend development, keep the API running and use `npm run dev` in another terminal. Vite proxies /health and /v1 to the local service.

## Guided tour

Select **Take the tour** on the landing page or **Take the guided tour** in the workspace or open [the tour](http://127.0.0.1:8000/?tour=1). A local example follows a yoga studio request through review, client feedback, changes and export. Choose a time suggestion or a live slot on the client screen. Back and the arrow keys move through the tour. Escape returns to the original draft. The tour simulates sharing and replies, uses browser rules, and does not publish a link, call an AI provider or save the example. Reduced-motion users advance manually.

## Inference modes

- **Local AI** uses [Xenova/bge-small-en-v1.5](https://huggingface.co/Xenova/bge-small-en-v1.5/tree/ea104dacec62c0de699686887e3f920caeb4f3e3) with ONNX Runtime on the API host. Place tokenizer.json and onnx/model_quantized.onnx from that revision under a folder and set BRIEFREADY_MODEL_DIR in .env, or use the existing Hugging Face snapshot cache. The weights are not bundled. At startup the API uses available weights and otherwise reports Rules. Check the actual mode at /health.
- The English embedding model matches clauses against example topics using cosine similarity. A provisional threshold of 0.68 rejects weak matches. Explicit terms, ownership, uncertainty and exclusion checks constrain decisions. The model does not generate prose. Questions and impacts come from templates in local mode. Ambiguous statements require human review.
- **Optional cloud extraction** uses Gemini or Groq. Copy .env.example to .env without overwriting existing settings. Set GEMINI_API_KEY or GROQ_API_KEY in the backend environment. Blank model fields use gemini-3.1-flash-lite and openai/gpt-oss-20b respectively. Optional GEMINI_MODEL and GROQ_MODEL overrides must be available to your account and accept JSON output. Restart FastAPI. Keep credentials out of frontend variables. Review [Google terms](https://ai.google.dev/gemini-api/terms) and [Groq data handling](https://console.groq.com/docs/your-data) before using client material. Automatic mode tries Gemini, then Groq, then local BGE and browser rules. Up to four extra readings may run on the successful provider for ambiguous phrases. Disable them or restrict processing in Privacy & settings.
- **Browser rules** run in the open tab without sending a request body to FastAPI. Manual review skips analysis entirely. A cold offline launch is not supported.

## Live provider checks

After saving credentials, restart FastAPI. AI ready indicates a successful local BGE inference probe (cached for 25 seconds) or a successful cloud analysis in this session. Cloud configuration alone is labelled separately. The result shows the model actually used. Run `.venv\Scripts\python -m backend.check_cloud` from the project root for a live check. It makes up to three potentially billable calls per provider using synthetic enquiries, checks mode, evidence, exclusions, ownership, ambiguity and conflicting follow-up dates, and stops a provider on failure. Missing providers cause a nonzero exit. The normal pytest suite uses simulated cloud responses. Never put keys in VITE_ variables, reports or source control.

## Data flow

1. Select a sample or paste a message. Open Privacy & settings to inspect the masked preview, select any additional sensitive words and choose Hide selection. Masking is best effort. The unmasked original remains in the tab. Check the preview manually.
2. Analyze request sends the masked preview, category, provider, follow-up flag, request ID and consent to POST /v1/analyse. The service caps input at 12,000 characters, reviews up to 100 clauses and limits requests per client per process. No application request-body logging or persistent project storage. Hosting logs must be checked separately before deployment.
3. Review the model label and warnings. Exact quotes and Unicode offsets are checked against the masked input. The browser links them back to original text. Inspect tasks, exclusions and questions before copying. A matching quotation is not proof of meaning.
4. Compare a follow-up. Only that new message is analysed. Inspect matching topics and approve individual changes. Undo restores the previous state. Broad topic matches can group multiple related statements, so check the Before list. Client copy omits private notes.
5. Revoke active client links before clearing the session on shared computers. Browser session storage can survive tab restoration.

## Review and handoff

- **Readiness** counts settled topics by weight. Scoping and timing topics have higher weights than visual preferences. Private notes have no weight. Deferring a question does not resolve it. A score is a review aid and does not establish agreement.
- **Interpretations** are possibilities. Local BGE ranks curated alternatives by the wording of the enquiry. Browser rules use predefined choices. Configured cloud providers may suggest alternatives as structured output. No interpretation is automatically promoted to a task.
- **Edit guard** asks for confirmation when a new commitment lacks evidence. Keep an assumption privately to retain the original item. Use Changes for payment reversals. Double-check combined requirements and unusual negations by hand.
- **Brief tools** offers a reply checker, format selection, closing message, website page suggestions, improved request copy and internal print. Use **Brief tools → Download client PDF** or **Download freelancer PDF** for direct downloads. Client preview also exports the current client brief. A shared link exports its frozen snapshot, excluding unsubmitted answers. The private freelancer PDF includes original text, notes, assumptions, readiness and risks. Check the closing message and visible details before sending a client PDF. Downloads are generated in the browser and remain available to recipients after link revocation. Most Latin text is selectable. Lines with unsupported characters use browser-rendered images and depend on installed fonts. Print remains available as an alternative.
- **Sharing** publishes a frozen, masked client snapshot and up to five questions. Anyone with its link can see the draft and submit answers. The link is not proof of the respondent's identity. Replies require owner review. Refresh via Replies → Check replies. History holds up to 25 previous sets of decisions. Link state and the closing message are separate from decision history.
- **Hosting** is required for clients on other devices. Use HTTPS and persistent local storage for the API. Set BRIEFREADY_DB to an absolute SQLite path outside the web root. The default is shares.sqlite3 in the project root. Links expire in seven days. Expired rows are removed on the next share operation. Revoke to delete the snapshot and answers immediately. Losing the tab can lose the owner controls. No project or database files should be published from the source directory.

## Advanced input

Import a timestamped WhatsApp .txt export and choose the client. Speaker filtering happens in the browser. Media consent covers sending the raw file to this API host. The app processes it in memory before the redaction preview. Check transcripts and screenshot lines, especially sender attribution, before use.

In local installations, RapidOCR processes PNG, JPEG and WebP images up to 6 MB and 16 megapixels. Voice input uses faster-whisper on CPU. Set BRIEFREADY_WHISPER_DIR to a local CTranslate2 English Whisper model folder, or use a cached Systran/faster-whisper-small.en snapshot. Model weights are not included. Audio is limited to three minutes and 15 MB per upload. Live notes use the microphone in 12-second chunks with explicit consent. This is not system audio capture. Speakerphone quality, browser permissions and recording gaps affect the result.

Hindi assistance covers key workspace controls, headings, selected client questions and export content. Free-form text stays in its original language. Hosted media uses consent-gated cloud transcription. Optional live-call browser-tab capture records the selected tab’s audio only on supported browsers.

## Tests and scope

```powershell
npm test
.venv\Scripts\python -m pytest -q
npm run build
```

Tests include actual local inference when weights are available and simulated HTTP responses for both cloud adapters. They do not establish live cloud accuracy. Open the [trust report](http://127.0.0.1:8000/#/trust) for browser regression checks and a recorded comparison. Run .venv\Scripts\python -m backend.evaluate to repeat three known prompts with BGE and both configured cloud providers (up to six paid API calls). Review the results before updating src/provider-checks.json. Independent held-out evaluation remains separate. This configuration is for local use. Add deployment-specific access and cost controls before exposing a paid endpoint publicly.

The earlier BriefReady project and Team CodeSTR proposal informed planning. This implementation uses AI-assisted development. See BriefReady-Plan.md for intended scope and evidence requirements.
