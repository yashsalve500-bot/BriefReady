# BriefReady production

[Live workspace](https://briefready-codestr.vercel.app/#/app) · [Health check](https://briefready-codestr.vercel.app/health)

The production deployment uses the Vercel project briefready-codestr on the shreyas-95bf team. It is deployed from an allow-listed staging directory. There is no Git auto-deploy. The project root, .env files, SQLite database, test fixtures and local Python environment must stay outside the upload. The bundle contains the quantized Xenova/bge-small-en-v1.5 weights and tokenizer from the revision in backend/models.py.

The frontend is prebuilt locally. The Python function serves analysis, health, reader comparison and media. A separate Node function serves /v1/shares using a private production Blob store. Share tokens authorize reading and replying. A separate owner token is required to read replies or revoke the link. Conditional writes reject concurrent changes. The application enforces seven-day expiration and Blob TTL cleans up expired records. The local version still uses SQLite.

Set GEMINI_API_KEY and GROQ_API_KEY in Vercel as sensitive production variables. Connect the private Blob store to production only. Never use frontend environment variables for credentials. Rotate credentials through the provider and Vercel dashboards and redeploy after a change.

## Update an already linked checkout

Use Node 24, Python 3.13 and Vercel CLI. Install dependencies and prepare BGE as described in the root README. Ensure the project in .vercel-stage/.vercel/project.json is the correct production project. Run in PowerShell from the root.

```powershell
$env:VITE_HOSTED = "1"
npm run build
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
.venv\Scripts\python deploy/stage.py
if ($LASTEXITCODE -ne 0) { throw "Staging failed" }
Push-Location .vercel-stage
try {
  vercel deploy --prod --scope shreyas-95bf
} finally {
  Pop-Location
  Remove-Item Env:VITE_HOSTED
}
npm run build
```

The final build restores the local-only media UI for the local server. Hosted media requires separate explicit consent. Voice and microphone segments go to Groq Whisper. Screenshots go to Google Gemini. Large inputs are compacted in the browser. The API does not persist media. Provider retention policies apply. Do not send sensitive client data without permission.

## Verification

Check /health, run a fictional client request, check quote links and the actual engine label, test media with synthetic fixtures, and create, answer and revoke a test share. Check both PDF downloads. Do not log tokens, raw request bodies, environment values or private share URLs. Provider quotas and platform limits still apply. The built-in analysis rate limit is per process. For larger public traffic use deployment-level rate limiting and provider usage caps.
