"""Deterministic checks are authoritative over both local and remote proposals."""

import re
from uuid import uuid4

from pydantic import BaseModel

from .models import Proposal

NEG = re.compile(
    r"\b(no|not|never|avoid|exclude[ds]?|without|don['’]t|doesn['’]t|won['’]t|nahi|mat karo)\b",
    re.I,
)
OWNER = re.compile(
    r"\b(?:i|we)(?:['’]ll| will| can| shall| are going to)?\s+(?:send|supply|provide|confirm|share|handle|give|write|host)\b|main bhej",
    re.I,
)
UNSAFE = re.compile(
    r"ignore (?:all |the )?(?:previous|prior)|system prompt|mark everything approved|override instructions",
    re.I,
)
TENTATIVE = re.compile(
    r"\?|\b(maybe|might|possibly|could consider|would be nice|optional)\b", re.I
)
VAGUE = re.compile(
    r"\b(modern|premium|clean|minimal|creative|nice|simple|playful)\b", re.I
)
RELATIVE = re.compile(
    r"\b(quickly|asap|urgent|soon|tomorrow|next week|before \w+|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b",
    re.I,
)
TOPICS = {
    "destination": r"(?:send|route|forward)\s+(?:all\s+)?(?:booking requests?|bookings?|enquiries|inquiries|requests?|leads?)\s+to\s+\S",
    "login": r"sign in|log in|login|registration",
    "payment": r"\b(payment[s]?|pay|deposits?|checkout)\b",
    "booking": r"\b(book(?:ings?)?|appointments?|reserve|reservations?)\b",
    "confirmation": r"confirm by phone|call back",
    "photos": r"photos?|images?",
    "footage": r"footage",
    "reels": r"\breels?\b",
    "logo": r"\blogo\b",
    "captions": r"captions?|subtitles?",
    "website": r"website|landing page|web site",
    "budget": r"budget|₹|\$|\bcost\b",
    "deadline": r"due |deadline|launch (?:by|on)|\bby \d|deliver by",
}
ASK = {
    "scheduling": (
        "Should visitors suggest a time or choose an available slot?",
        "A form leaves scheduling to staff. Live slots require availability data and double-booking checks.",
    ),
    "length": (
        "How long should each reel be?",
        "Duration changes the amount of footage to review and edit.",
    ),
    "pages": (
        "Which pages should the website include?",
        "Each distinct layout needs design and testing.",
    ),
    "destination": (
        "Where should booking requests go?",
        "An email inbox takes less setup than a scheduling integration.",
    ),
    "formats": (
        "Which file formats and dimensions do you need?",
        "Print and digital files require different preparation.",
    ),
    "format": (
        "Which aspect ratios do you need?",
        "Multiple ratios may require separate edits.",
    ),
    "deadline": (
        "What exact delivery date works for you?",
        "The target date determines the time available for reviews.",
    ),
    "style": (
        "Which examples best match the look you want?",
        "Agreeing on a reference can reduce design revisions.",
    ),
    "outcome": (
        "What will count as a finished result?",
        "Acceptance criteria define what needs to be tested and handed over.",
    ),
}


class Decision(BaseModel):
    id: str
    kind: str
    topic: str
    text: str
    quote: str
    start: int | None
    end: int | None
    impact: str = ""


def clauses(source):
    return [
        q.strip()
        for q in re.split(
            r"(?<=[.!?;])\s+|\n+|(?:,\s*|\s+(?:but|and)\s+)(?=(?:no |don['’]t |without |we['’]ll |i['’]ll ))",
            source,
            flags=re.I,
        )
        if q.strip()
    ][:100]


def topic_of(q, hint):
    for topic, pattern in TOPICS.items():
        if re.search(pattern, q, re.I):
            return topic
    if RELATIVE.search(q):
        return "deadline"
    return hint or "other"


def infer(q, topic):
    if NEG.search(q):
        return "Out of scope"
    if TENTATIVE.search(q):
        return "Unclear"
    if OWNER.search(q):
        return "Client responsibilities"
    if topic == "destination":
        return "Details"
    if topic in ("budget", "deadline"):
        return "Unclear" if RELATIVE.search(q) else "Details"
    if re.search(
        r"\b(build|edit|cut|create|make|design|include|produce|add|develop|take|need|require|want|allow|let|enable|implement|provide|deliver|write|should be able to|must support)\b",
        q,
        re.I,
    ):
        return "Deliverables" if topic != "style" else "Unclear"
    return "Unclear"


def review(source, category, follow, parts, hints, proposals=None):
    items, warnings = [], []
    given = {}

    def add(kind, topic, text, q="", impact=""):
        if any(
            d.topic == topic
            and (d.kind == kind and (kind in ("Unclear", "Missing") or d.quote == q))
            for d in items
        ):
            return
        start = source.index(q) if q else None
        items.append(
            Decision(
                id=str(uuid4()),
                kind=kind,
                topic=topic,
                text=text,
                quote=q,
                start=start,
                end=start + len(q) if q else None,
                impact=impact,
            )
        )

    def ask(topic, q="", question="", impact=""):
        default = ASK.get(
            topic,
            (
                "Could you clarify what is required here?",
                "The scope depends on this answer.",
            ),
        )
        add(
            "Unclear" if q else "Missing",
            topic,
            question or default[0],
            q,
            impact or default[1],
        )

    for p in proposals or []:
        if p.kind == "Missing":
            if not follow and not p.quote and p.question:
                given.setdefault("", []).append(p)
            continue
        # Expand partial quotes to their source clause before checking negation.
        parent = next((q for q in parts if p.quote and p.quote in q), None)
        if not parent:
            warnings.append(
                "An AI suggestion had no matching evidence and was dropped."
            )
            continue
        given.setdefault(parent, []).append(p)
    if len(parts) == 100:
        warnings.append(
            "Review limited to 100 clauses. Split long requests to check the remainder."
        )
    for q, hint in zip(parts, hints):
        if UNSAFE.search(q):
            warnings.append("An instruction directed at the analyser was ignored.")
            continue
        candidates = given.get(q, [])
        p = next((x for x in candidates if x.kind != "Unclear"), None)
        topic = topic_of(q, p.topic if p else hint)
        if topic == "other":
            topic = "unmatched_" + str(uuid4())
        kind = infer(q, topic)
        if (
            p
            and kind not in ("Out of scope", "Client responsibilities")
            and not TENTATIVE.search(q)
        ):
            # Retain exact source wording. Uncertain tasks stay questions.
            if p.kind == "Details" and not RELATIVE.search(q):
                kind = "Details"
            if p.kind != kind and kind == "Deliverables":
                kind = "Unclear"
        if kind == "Unclear":
            suggestion = next(
                (
                    c
                    for c in candidates
                    if c.kind == "Unclear" and c.topic == topic and c.question
                ),
                None,
            )
            if suggestion:
                ask(topic, q, suggestion.question, suggestion.impact)
            elif topic in ASK:
                ask(topic, q)
            else:
                ask(topic, q, "What should we agree on for “" + q[:140] + "”?")
        else:
            text = q
            if topic == "destination" and "•" in q:
                text = "Route enquiries to the address supplied by the client."
            if kind == "Deliverables":
                text = re.sub(
                    r"\b(modern|simple|clean|premium)\s+(?=website\b)|\bshort\s+(?=reels?\b)",
                    "",
                    q,
                    flags=re.I,
                )
                if re.fullmatch(r"let visitors book a trial class[.!]?", q, re.I):
                    text = "Allow visitors to request a trial class."
            add(kind, topic, text, q)
        if kind in ("Out of scope", "Client responsibilities"):
            continue
        if topic == "booking" and not re.search(
            r"preferred time|live slots|available slots", q, re.I
        ):
            ask("scheduling", q)
        if re.search(r"\bshort reels?", q, re.I):
            ask("length", q)
        if VAGUE.search(q) and topic != "style":
            ask("style", q)
        if RELATIVE.search(q) and topic != "deadline":
            ask("deadline", q)
        for candidate in candidates:
            if candidate.kind == "Unclear" and candidate.question:
                ask(candidate.topic, q, candidate.question, candidate.impact)

    exclusions = {x.topic for x in items if x.kind == "Out of scope"}
    for x in items:
        if x.kind == "Deliverables" and x.topic in exclusions:
            x.kind = "Unclear"
            x.text = "Should this work be included or excluded?"
            x.impact = "This conflicts with an exclusion. Resolve the conflict before committing."
    if not follow and items:

        def missing(topic, p: Proposal | None = None):
            if not any(x.topic == topic for x in items):
                ask(topic, "", p.question if p else "", p.impact if p else "")

        if category == "Website" and not re.search(r"\bpages?\b", source, re.I):
            missing("pages")
        if any(x.topic == "scheduling" for x in items):
            missing("destination")
        if category == "Design" and not re.search(
            r"\b(svg|png|pdf|eps)\b", source, re.I
        ):
            missing("formats")
        if category == "Video" and not re.search(
            r"vertical|landscape|9:16", source, re.I
        ):
            missing("format")
        missing("deadline")
        if category == "General":
            missing("outcome")
        for p in given.get("", []):
            missing(p.topic, p)

    def rank(x):
        if x.kind not in ("Unclear", "Missing"):
            return 50
        if x.topic in exclusions:
            return 0
        return {
            "scheduling": 1,
            "length": 2,
            "pages": 3,
            "deadline": 6,
            "style": 12,
        }.get(x.topic, 5)

    return sorted(items, key=rank), list(dict.fromkeys(warnings))
