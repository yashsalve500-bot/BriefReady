"""Explicit, synthetic provider comparison. No customer data or credentials logged."""

from time import monotonic
from uuid import uuid4
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from .app import app
from .models import configured
import json

CASES = [
    (
        "Website",
        "We need a modern website for our yoga studio. Let visitors book a trial class. We’ll confirm by phone. Please don’t collect payment online. We’ll provide the photos.",
        [
            ("Deliverables", "trial class"),
            ("Client responsibilities", "phone"),
            ("Client responsibilities", "photos"),
            ("Out of scope", "payment"),
            ("Unclear", "slot"),
        ],
        "payment",
    ),
    (
        "Design",
        "Design a logo for Leaf Studio. Deliver SVG and PNG by 12 May. Budget ₹8,000. We’ll provide the colours. No printing. Actually, deliver by 19 May instead.",
        [
            ("Deliverables", "svg and png"),
            ("Client responsibilities", "colours"),
            ("Out of scope", "printing"),
            ("Details", "8,000"),
            ("Unclear", "19 may"),
        ],
        "printing",
    ),
    (
        "Video",
        "Edit two 30-second vertical reels for Instagram by 10 August. I’ll send raw footage. Include English captions. No music. Budget ₹6,000. One revision.",
        [
            ("Deliverables", "30-second"),
            ("Deliverables", "captions"),
            ("Client responsibilities", "footage"),
            ("Out of scope", "music"),
            ("Details", "10 august"),
            ("Details", "6,000"),
            ("Details", "revision"),
        ],
        "music",
    ),
]


def measure(client, provider, case):
    category, source, labels, excluded = case
    start = monotonic()
    res = client.post(
        "/v1/analyse",
        json=dict(
            request_id=str(uuid4()),
            source=source,
            category=category,
            provider=provider,
            consent=True,
        ),
    )
    result = dict(
        provider=provider,
        category=category,
        seconds=round(monotonic() - start, 2),
        http=res.status_code,
    )
    if res.status_code != 200:
        return result
    body = res.json()
    items = body["items"]
    problems = [
        phrase
        for kind, phrase in labels
        if not any(x["kind"] == kind and phrase in x["text"].lower() for x in items)
    ]
    if body["mode"] != provider:
        problems.append("provider mismatch")
    if any(
        x["kind"] == "Deliverables" and excluded in x["text"].lower() for x in items
    ):
        problems.append("exclusion became task")
    quoted = [x for x in items if x["kind"] != "Missing"]
    verified = sum(
        bool(x["quote"]) and source[x["start"] : x["end"]] == x["quote"] for x in quoted
    )
    if verified != len(quoted):
        problems.append("evidence mismatch")
    return dict(
        **result,
        model=body["model"],
        verified=verified,
        total=len(quoted),
        issues=problems,
        warnings=len(body["warnings"]),
    )


if __name__ == "__main__":
    with TestClient(app) as client:
        print(
            json.dumps(
                dict(
                    ran=datetime.now(timezone.utc).isoformat(),
                    checks=[
                        measure(client, p, c)
                        for p in ("local", "gemini", "groq")
                        if p == "local" or p in configured()
                        for c in CASES
                    ],
                )
            )
        )
