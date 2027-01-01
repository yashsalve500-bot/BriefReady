"""Local-only media inference. No file persistence or runtime downloads."""

import io
import os
import threading
from functools import lru_cache
from pathlib import Path
from fastapi import APIRouter, HTTPException, Request
from starlette.concurrency import run_in_threadpool

router = APIRouter()
lock = threading.Lock()


@lru_cache(maxsize=1)
def ocr():
    from rapidocr import RapidOCR

    return RapidOCR()


@lru_cache(maxsize=1)
def speech():
    from faster_whisper import WhisperModel

    path = os.getenv("BRIEFREADY_WHISPER_DIR")
    if not path:
        base = (
            Path.home()
            / ".cache/huggingface/hub/models--Systran--faster-whisper-small.en/snapshots"
        )
        path = str(next(base.iterdir()))
    return WhisperModel(
        path, device="cpu", compute_type="int8", cpu_threads=3, local_files_only=True
    )


def extract(raw, kind):
    if not lock.acquire(timeout=1):
        raise HTTPException(429, "Media processor busy. Please retry.")
    try:
        if kind == "image":
            from PIL import Image, ImageOps
            import numpy as np

            with Image.open(io.BytesIO(raw), formats=["PNG", "JPEG", "WEBP"]) as im:
                if im.width * im.height > 16000000:
                    raise HTTPException(413, "Use a smaller screenshot.")
                picture = ImageOps.exif_transpose(im).convert("RGB")
                picture.thumbnail((1600, 2000))
                pixels = np.array(picture)[:, :, ::-1].copy()
                result = ocr()(pixels, use_det=True, use_cls=True, use_rec=True)
                lines = []
                for box in sorted(
                    result.boxes if result.boxes is not None else [],
                    key=lambda b: b[:, 1].mean(),
                ):
                    l, t = box.min(axis=0).astype(int)
                    r, b = box.max(axis=0).astype(int)
                    if (
                        lines
                        and abs((lines[-1][1] + lines[-1][3] - t - b) / 2)
                        < (b - t) * 0.55
                    ):
                        x, y, x2, y2 = lines[-1]
                        lines[-1] = (min(l, x), min(y, t), max(r, x2), max(b, y2))
                    else:
                        lines.append((l, t, r, b))
                if len(lines) > 80:
                    raise HTTPException(413, "Crop to fewer than 80 text lines.")
                rows = []
                for l, t, r, b in lines:
                    region = pixels[max(0, t - 3) : b + 4, max(0, l - 3) : r + 4]
                    values = ocr()(
                        region, use_det=False, use_cls=False, use_rec=True
                    ).txts
                    if values:
                        rows.append(
                            {
                                "text": " ".join(values),
                                "box": [
                                    int(1000 * v / d)
                                    for v, d in [
                                        (t, picture.height),
                                        (l, picture.width),
                                        (b, picture.height),
                                        (r, picture.width),
                                    ]
                                ],
                                "side": "left" if l + r < picture.width else "right",
                            }
                        )
                return rows
        import av
        import numpy as np

        with av.open(
            io.BytesIO(raw), options={"protocol_whitelist": "fileless,pipe"}
        ) as container:
            resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
            chunks = []
            samples = 0
            for frame in container.decode(audio=0):
                for part in resampler.resample(frame):
                    samples += part.samples
                    if samples > 16000 * 180:
                        raise HTTPException(413, "Audio must be under three minutes.")
                    chunks.append(part.to_ndarray().flatten())
            if not chunks:
                return []
        pcm = np.concatenate(chunks).astype("float32") / 32768
        segments, _ = speech().transcribe(
            pcm, beam_size=1, language="en", vad_filter=True
        )
        return [
            {"text": s.text.strip(), "start": round(s.start, 2)}
            for s in segments
            if s.text.strip()
        ]
    except HTTPException:
        raise
    except (ImportError, StopIteration, FileNotFoundError):
        raise HTTPException(
            503, "Local media model missing. Paste a transcript instead."
        ) from None
    except Exception:
        raise HTTPException(
            422, "Could not read this file. Check its format and try again."
        ) from None
    finally:
        lock.release()


@router.post("/v1/media")
async def media(request: Request):
    if request.headers.get("x-media-consent") != "yes":
        raise HTTPException(403, "Consent required.")
    mime = request.headers.get("content-type", "").split(";")[0]
    kind = "image" if mime in ("image/png", "image/jpeg", "image/webp") else "audio"
    if kind == "audio" and not mime.startswith("audio/"):
        raise HTTPException(415, "Use an audio file or screenshot.")
    raw = await request.body()
    if len(raw) > (6000000 if kind == "image" else 15000000):
        raise HTTPException(413, "File too large.")
    if os.getenv("BRIEFREADY_HOSTED"):
        if request.headers.get("x-hosted-media-consent") != "yes":
            raise HTTPException(403, "Cloud media consent required.")
        from .hosted_media import convert

        return await convert(raw, mime, kind)
    return await run_in_threadpool(extract, raw, kind)
