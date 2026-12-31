# BriefReady — Team CodeSTR

The React workspace and the FastAPI analysis endpoint run together on one origin. A brief and its undo history live in the browser session. No project database is required.

## Run locally

Use Node 24 and Python 3.13. On Windows, run the following from the repository root. The current workspace already has a virtual environment.

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
npm ci
npm run build
.venv\Scripts\python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000 --no-access-log
```

Open [the app](http://127.0.0.1:8000/) or [the API schema](http://127.0.0.1:8000/docs). Build before starting the server for production assets. For frontend development, keep the API running and use `npm run dev` in another terminal. Vite proxies /health and /v1 to the local service.

## Inference modes

- **Local AI** uses [Xenova/bge-small-en-v1.5](https://huggingface.co/Xenova/bge-small-en-v1.5/tree/ea104dacec62c0de699686887e3f920caeb4f3e3) with ONNX Runtime on the API host. Place tokenizer.json and onnx/model_quantized.onnx from that revision under a folder and set BRIEFREADY_MODEL_DIR in .env, or use the existing Hugging Face snapshot cache. The weights are not bundled. At startup the API uses available weights and otherwise reports Rules. Check the actual mode at /health.
- The English embedding model matches clauses against example topics using cosine similarity. A provisional threshold of 0.68 rejects weak matches. Explicit terms, ownership, uncertainty and exclusion checks constrain decisions. The model does not generate prose. Questions and impacts come from templates in local mode. Ambiguous statements require human review.
- **Optional cloud extraction** uses Gemini or Groq. Copy .env.example to .env without overwriting existing settings. Supply the API key and an available JSON-capable model ID for each provider to enable. Restart FastAPI. Keep credentials out of frontend variables. Review [Google terms](https://ai.google.dev/gemini-api/terms) and [Groq data handling](https://console.groq.com/docs/your-data) before using client material. Only the selected provider is called. No automatic cloud fallback.
- **Browser rules** run in the open tab without sending a request body to FastAPI. Manual review skips analysis entirely. A cold offline launch is not supported.

## Data flow

1. Select a sample or paste a message. Review the masked preview, select any additional sensitive words and choose Hide selection. Masking is best effort. The unmasked original remains in the tab. Check the preview manually.
2. Run analysis to send the preview, category, provider, follow-up flag, request ID and consent to POST /v1/analyse. The service caps input at 12,000 characters, reviews up to 100 clauses and limits requests per client per process. No application request-body logging or persistent project storage. Hosting logs must be checked separately before deployment.
3. Review the model label and warnings. Exact quotes and Unicode offsets are checked against the masked input. The browser links them back to original text. Inspect tasks, exclusions and questions before copying. A matching quotation is not proof of meaning.
4. Compare a follow-up. Only that new message is analysed. Inspect matching topics and approve individual changes. Undo restores the previous state. Broad topic matches can group multiple related statements, so check the Before list. Client copy omits private notes.
5. Clear the session from My briefs on shared computers. Browser session storage can survive tab restoration.

## Tests and scope

```powershell
npm test
.venv\Scripts\python -m pytest tests/test_api.py -q
npm run build
```

Tests include actual local inference when weights are available and simulated HTTP responses for both cloud adapters. They do not establish live cloud accuracy. A formal two-provider comparison and the proposed held-back evaluation remain separate tasks. This configuration is for local use. Add deployment-specific access and cost controls before exposing a paid endpoint publicly.

The earlier BriefReady project and Team CodeSTR proposal informed planning. This implementation uses AI-assisted development. See BriefReady-Plan.md for intended scope and evidence requirements.
