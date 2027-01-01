import asyncio
import os
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
from time import monotonic
from typing import Literal
from uuid import UUID

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from . import media, models, readers, shares
from .review import Decision, clauses, review

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")


@asynccontextmanager
async def lifespan(app):
    app.state.encoder = None
    if os.getenv("BRIEFREADY_LOCAL_AI", "1") != "0":
        try:
            app.state.encoder = models.Encoder()
        except Exception:
            print("Local model unavailable. Rule-based review is enabled.")
    app.state.probe_lock = asyncio.Lock()
    app.state.probe_until = 0.0
    app.state.bge_ready = False
    app.state.rate = defaultdict(deque)
    app.state.lock = asyncio.Semaphore(3)
    yield


app = FastAPI(title="BriefReady API", version="1.0", lifespan=lifespan)
if not os.getenv("BRIEFREADY_HOSTED"):
    app.include_router(shares.router)
app.include_router(media.router)
app.include_router(readers.router)


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_id: UUID
    source: str = Field(min_length=1, max_length=12000, pattern=r"\S")
    category: Literal[
        "Website",
        "Video",
        "Design",
        "General",
        "Mobile app",
        "Online store",
        "Social media",
        "Web app",
        "UI/UX",
        "Branding",
    ] = "General"
    follow_up: bool = False
    provider: Literal["local", "gemini", "groq"] = "local"
    consent: Literal[True]


class Result(BaseModel):
    request_id: UUID
    mode: str
    model: str
    items: list[Decision]
    warnings: list[str]


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse({"detail": "Invalid analysis input or missing consent."}, 422)


@app.middleware("http")
async def limits(request: Request, call_next):
    if request.method == "POST":
        size = request.headers.get("content-length", "")
        is_media = request.url.path == "/v1/media"
        if not size.isdigit() or int(size) > (15000000 if is_media else 80000):
            return JSONResponse({"detail": "Request too large or missing size."}, 413)
        if (
            not is_media
            and request.headers.get("content-type", "").split(";")[0]
            != "application/json"
        ):
            return JSONResponse({"detail": "Send JSON."}, 415)
        now = monotonic()
        rates = app.state.rate
        for key in list(rates):
            if not rates[key] or rates[key][-1] <= now - 60:
                del rates[key]
        client = request.client.host if request.client else "local"
        if os.getenv("BRIEFREADY_HOSTED"):
            client = request.headers.get("x-vercel-forwarded-for", client)
        hits = rates[client]
        while hits and hits[0] <= now - 60:
            hits.popleft()
        if len(hits) >= 30:
            return JSONResponse({"detail": "Try again in a minute."}, 429)
        hits.append(now)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/health")
async def health():
    # Probe only the local model, with synthetic data. Share the result across tabs.
    state = app.state
    if state.encoder:
        async with state.probe_lock:
            if monotonic() >= state.probe_until:
                try:
                    async with asyncio.timeout(2):
                        matches = await asyncio.to_thread(
                            state.encoder.match, ["Build a website."]
                        )
                    state.bge_ready = len(matches) == 1
                except Exception:  # noqa: BLE001 - inference runtimes raise provider-specific exceptions
                    state.bge_ready = False
                state.probe_until = monotonic() + 25
    return {
        "ok": True,
        "local": "BGE small EN v1.5" if state.encoder and state.bge_ready else "Rules",
        "cloud": models.configured(),
    }


@app.post("/v1/analyse", response_model=Result)
async def analyse(data: Input):
    parts = clauses(data.source)
    encoder = app.state.encoder
    hints = [""] * len(parts)
    warnings = []
    proposals = None
    mode = "rules"
    model = "rules-v1"
    if data.provider != "local":
        model = models.configured().get(data.provider)
        if not model:
            raise HTTPException(503, "Provider is not configured.")
        try:
            async with asyncio.timeout(12):
                proposals = await models.generate(
                    data.provider,
                    model,
                    data.model_dump(include={"source", "category", "follow_up"}),
                )
            mode = data.provider
        except (httpx.TimeoutException, TimeoutError):
            raise HTTPException(504, "Provider timed out.") from None
        except httpx.HTTPStatusError as err:
            status = err.response.status_code
            if status == 429:
                raise HTTPException(
                    429, "Provider quota or rate limit reached."
                ) from None
            if status in (401, 403):
                raise HTTPException(
                    502, "Provider denied access. Check its key and model permissions."
                ) from None
            if status in (400, 404, 422):
                raise HTTPException(
                    502,
                    "Provider rejected the request. Check the model, key and input size.",
                ) from None
            raise HTTPException(502, "Provider unavailable.") from None
        except httpx.RequestError:
            raise HTTPException(502, "Unable to reach provider.") from None
        except (
            httpx.HTTPError,
            ValidationError,
            ValueError,
            KeyError,
            IndexError,
            TypeError,
            AttributeError,
        ):
            raise HTTPException(502, "Invalid provider response.") from None
    elif encoder:
        try:
            async with app.state.lock:
                hints = await asyncio.to_thread(encoder.match, parts)
            mode = "local"
            model = "BGE small EN v1.5"
        except Exception:
            app.state.probe_until = 0.0
            warnings.append("Local inference failed. Rules were used.")
    items, notes = review(
        data.source, data.category, data.follow_up, parts, hints, proposals
    )
    if mode == "local":
        try:
            async with app.state.lock:
                await asyncio.to_thread(encoder.interpret, items, data.source)
        except Exception:
            warnings.append("Alternatives are shown in default order.")
    return Result(
        request_id=data.request_id,
        mode=mode,
        model=model,
        items=items,
        warnings=warnings + notes,
    )


if (ROOT / "dist/index.html").exists():
    app.mount("/", StaticFiles(directory=ROOT / "dist", html=True), name="frontend")
