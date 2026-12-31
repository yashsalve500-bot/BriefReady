"""Run synthetic checks against each configured cloud provider on explicit invocation."""

import os
from time import monotonic
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient

from . import models
from .app import app
from .models import DEFAULTS, configured

CASES = (
    (
        "scope",
        "We need a website. Let visitors book a trial class. We will provide the photos. Please do not collect payments online.",
        False,
        {
            "website": "Deliverables",
            "payment": "Out of scope",
            "photos": "Client responsibilities",
        },
    ),
    (
        "ambiguity",
        "Build a modern website quickly",
        False,
        {"style": "Unclear", "deadline": "Unclear"},
    ),
    ("revision", "Launch by 20 May. Launch by 24 May.", True, {"deadline": "Unclear"}),
)


def check(client, provider, case):
    name, source, follow, expected = case
    start = monotonic()
    # Record the real adapter output before rules can correct a poor extraction.
    proposals = []
    generate = models.generate

    async def observe(*args):
        result = await generate(*args)
        proposals.extend(result)
        return result

    with patch.object(models, "generate", observe):
        response = client.post(
            "/v1/analyse",
            json={
                "source": source,
                "category": "Website",
                "follow_up": follow,
                "request_id": str(uuid4()),
                "provider": provider,
                "consent": True,
            },
        )
    body = response.json()
    if response.status_code != 200:
        print(
            provider, name, response.status_code, body.get("detail", "Request failed")
        )
        return False
    rows = body["items"]
    errors = []
    grounded = [p for p in proposals if p.quote and p.quote in source]
    if not grounded:
        errors.append("no grounded model output")
    if name == "scope" and not any(
        p.kind == "Out of scope" and "payment" in p.quote.lower() for p in grounded
    ):
        errors.append("model missed exclusion")
    if name == "ambiguity" and not any(
        p.kind == "Unclear" and len(set(p.readings)) >= 2 for p in grounded
    ):
        errors.append("model missed alternative readings")
    if name == "revision" and not all(
        any(day in p.quote for p in grounded) for day in ("20", "24")
    ):
        errors.append("model missed a date")
    if body["mode"] != provider or body["model"] != configured()[provider]:
        errors.append("provider mismatch")
    for topic, kind in expected.items():
        if {r["kind"] for r in rows if r["topic"] == topic} != {kind}:
            errors.append(topic)
    for row in rows:
        if row["kind"] == "Missing":
            if follow or row["quote"]:
                errors.append("unexpected missing decision")
        elif not row["quote"] or source[row["start"] : row["end"]] != row["quote"]:
            errors.append("invalid evidence")
    print(
        provider,
        name,
        "FAIL " + ", ".join(errors) if errors else "PASS",
        f"{monotonic() - start:.1f}s",
        len(grounded),
        "grounded proposals",
        len(rows),
        "items",
        len(body["warnings"]),
        "warnings",
    )
    return not errors


def main():
    os.environ["BRIEFREADY_LOCAL_AI"] = "0"
    available = configured()
    passed = True
    with TestClient(app) as client:
        for provider in DEFAULTS:
            if provider not in available:
                print(provider, "SKIPPED - missing API key or invalid model ID")
                passed = False
                continue
            print(provider, available[provider])
            for case in CASES:
                if not check(client, provider, case):
                    passed = False
                    break
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
