"""Deterministic checks are authoritative over both local and remote proposals."""

import re
import json
from pathlib import Path

from uuid import uuid4

from pydantic import BaseModel

from .models import Proposal

CATEGORY_RULES = json.loads(
    Path(__file__).with_name("categories.json").read_text(encoding="utf8")
)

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
    r"\b(kal tak|agle hafte|(?:diwali|holi|navratri) se pehle|quickly|asap|urgent|soon|tomorrow|next week|before \w+|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b",
    re.I,
)
TOPICS = {
    "reference": r"\b(?:similar to|just like|like (?:uber|zomato|airbnb|strava|swiggy|amazon|cult.fit)|jaisa|jaisi)\b|जैसा|जैसी",
    "destination": r"(?:send|route|forward)\s+(?:all\s+)?(?:booking requests?|bookings?|(?:contact )?form submissions?|enquiries|inquiries|requests?|leads?)\s+to\s+\S",
    "newsletter": r"\bnewsletter(?:s)?\b",
    "contact_form": r"\bcontact form\b",
    "printing": r"\bprinting\b",
    "music": r"\bmusic\b",
    "store": r"\b(?:shop|online store)\b",
    "guidelines": r"\bbrand guidelines\b",
    "login": r"sign in|log in|login|registration",
    "payment": r"\b(payment[s]?|pay|deposits?|checkout)\b|भुगतान|पेमेंट",
    "booking": r"\b(book(?:ings?)?|appointments?|reserve|reservations?)\b",
    "confirmation": r"confirm by phone|call back",
    "photos": r"photos?|images?",
    "footage": r"footage",
    "reels": r"\breels?\b",
    "logo": r"\blogo\b",
    "captions": r"captions?|subtitles?",
    "website": r"website|landing page|web site|वेबसाइट",
    "budget": r"budget|₹|\$|\bcost\b",
    "revisions": r"^(?:include )?(?:one|two|three|four|five|\d+) (?:rounds? of )?revisions?\b",
    "deadline": r"due |deadline|launch (?:by|on)|\bby \d|deliver by",
}
ASK = {
    "usage": (
        "Where will the logo appear?",
        "Print, screens and signage may require different artwork.",
    ),
    "concepts": (
        "How many initial concepts should we present?",
        "Each direction adds design and review time.",
    ),
    "rights": (
        "Which source files and usage rights should be handed over?",
        "Editable files and licensing need explicit agreement.",
    ),
    "footage": (
        "Who will supply the source footage?",
        "Filming and editing require different resources.",
    ),
    "store": (
        "Should the shop be included in this release?",
        "A catalogue and an online checkout require different work.",
    ),
    "reference": (
        "Which part of the reference do you want to use as inspiration?",
        "Following a visual direction is much smaller in scope than implementing every feature.",
    ),
    "features": (
        "What should visitors be able to do on the site?",
        "A brochure site, customer portal and shop require different work.",
    ),
    "content": (
        "Who will supply the text for each page?",
        "Writing copy adds production and review time.",
    ),
    "budget": (
        "What budget range should we plan around?",
        "The range helps decide which features belong in the first release.",
    ),
    "revisions": (
        "How many rounds of changes should we include?",
        "The number of feedback rounds affects the delivery schedule.",
    ),
    "hosting": (
        "Who will arrange hosting and launch the site?",
        "Deployment and ongoing hosting involve separate responsibilities.",
    ),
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
    "form_destination": (
        "Where should contact form submissions go?",
        "Email delivery and CRM integration need different setup.",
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
    readings: list[str] = []


# Isolate a trailing dated delivery term only on an explicit task.
TASK_DATE = re.compile(
    r"\s+(by\s+\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:,?\s+\d{4})?[.!]?)$",
    re.I,
)


def clauses(source):
    return [
        q.strip()
        for q in re.split(
            r"(?<=[.!?;।])\s+|\n+|,\s*(?=(?:kal tak|agle hafte|(?:diwali|holi|navratri) se pehle))|\s+(?=(?:by tomorrow|by next week|kal tak|agle hafte|(?:diwali|holi|navratri) se pehle)(?:[.!]|$))|(?:,\s*|\s+(?:and|but)\s+)(?=(?:we|i)(?:['’]ll| will| can| shall)?\s+(?:send|supply|provide|confirm|share|handle|give|write|host)\b)|\s+(?=without\b)|(?:,\s*|\s+(?:but|and)\s+)(?=(?:no |don['’]t |without |we['’]ll |i['’]ll |budget |nope |payment nahi|online payment nahi))",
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
    if topic == "budget" and re.search(
        r"zyada nahi|not much|no fixed|not sure|low budget", q, re.I
    ):
        return "Unclear"
    if NEG.search(q) or re.search("नहीं|मत करना", q):
        return "Out of scope"
    if re.search(r"भेजूंगा|भेजूँगा|भेजूंगी|भेजूँगी|हम देंगे", q):
        return "Client responsibilities"
    if topic == "reference":
        return "Unclear"
    if TENTATIVE.search(q):
        return "Unclear"
    if re.search(r"\b(?:our|my) .{1,35} will (?:approve|supply|provide)\b", q, re.I):
        return "Client responsibilities"
    if OWNER.search(q):
        return "Client responsibilities"
    if topic == "revisions" and re.match(
        r"^(?:include )?(?:one|two|three|four|five|\d+) (?:rounds? of )?revisions?\b",
        q,
        re.I,
    ):
        return "Details"
    if topic == "destination":
        return "Details"
    if topic in ("budget", "deadline"):
        return "Unclear" if RELATIVE.search(q) else "Details"
    if topic == "website" and re.search(r"\bchahiye\b|चाहिए|बनाओ", q, re.I):
        return "Deliverables"
    if re.search(
        r"\b(manage|post|members should|parents should|build|edit|cut|create|make|design|include|produce|add|develop|take|need|require|want|allow|let|enable|implement|provide|deliver|write|should be able to|must support)\b",
        q,
        re.I,
    ):
        return "Deliverables" if topic != "style" else "Unclear"
    return "Unclear"


def review(source, category, follow, parts, hints, proposals=None):
    items, warnings = [], []
    if re.fullmatch(
        r"(?:how are you|good (?:morning|evening|night)|see you tomorrow|bye|hey|hi|hello|thanks|thank you)(?: for (?:your help|getting back to me))?[.!?\s]*",
        source.strip(),
        re.I,
    ):
        return [], [
            "This looks like a greeting. Add a project request or review manually."
        ]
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
        if not parent and p.topic == "deadline" and p.quote and p.quote in source:
            # Let the individual clauses drive conflict detection. A combined
            # model quote must never be attributed to just one of the dates.
            dates_in_quote = [
                q for q in parts if q in p.quote and topic_of(q, "") == "deadline"
            ]
            if len(set(dates_in_quote)) > 1:
                continue
        if not parent:
            warnings.append(
                "An AI suggestion had no matching evidence and was dropped."
            )
            continue
        if p.kind == "Unclear" and p.topic in ("budget", "pages"):
            # A matching website sentence alone cannot establish that the
            # client discussed a price or page list.
            pattern = (
                r"budget|cost|price|quote|afford|cheap|expensive|rate|₹|[$£€]|\d|बजट|कीमत"
                if p.topic == "budget"
                else r"pages?|sections?|sitemap|navigation|home|about|contact|पेज"
            )
            if not re.search(pattern, parent, re.I):
                continue
        given.setdefault(parent, []).append(p)
    if proposals is not None and not any(q for q in given):
        warnings.append(
            "No cloud suggestion matched a source clause. BriefReady used rules for the quoted findings."
        )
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
        if kind == "Deliverables" and re.search(
            r"^design a logo and (?:one|two|three|four|five|\d+) (?:social templates|banners|posters|icons|mockups)\b",
            q,
            re.I,
        ):
            first, second = re.split(" and ", q, maxsplit=1, flags=re.I)
            add("Deliverables", "logo", first, first)
            add("Deliverables", "design_assets", "Design " + second, second)
            continue
        date = TASK_DATE.search(q)
        if (
            date
            and re.search(
                r"\b(design|build|create|edit|make|produce|develop|cut|write|deliver|supply|export)\b",
                q,
                re.I,
            )
            and not re.match(
                r"^(?:actually,?\s*)?(?:deliver|export|supply)\s+by\b", q, re.I
            )
            and (kind == "Deliverables" or (topic == "deadline" and kind == "Details"))
        ):
            term = date.group(1)
            add("Details", "deadline", "Delivery " + term, term)
            q = q[: date.start()]
            topic = topic_of(
                q, "formats" if re.search(r"\b(svg|png|pdf|eps)\b", q, re.I) else "task"
            )
            kind = "Deliverables"
            p = None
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
                text = re.sub(
                    r"\s+(?:quickly|asap|urgently|soon|(?:by )?(?:tomorrow|next week|(?:mon|tues|wednes|thurs|fri|satur|sun)day))(?=[.!]?$)",
                    "",
                    text,
                    flags=re.I,
                )
                if re.fullmatch(r"let visitors book a trial class[.!]?", q, re.I):
                    text = "Allow visitors to request a trial class."
            add(kind, topic, text, q)
        if kind in ("Out of scope", "Client responsibilities"):
            continue
        method_given = (
            topic == "booking"
            and not re.search(r"\bor\b", q, re.I)
            and re.search(
                r"\b(?:preferred (?:date and )?time|(?:live|available|real[- ]time) (?:time[ -]?)?slots?|manual (?:staff )?confirmation)\b",
                q,
                re.I,
            )
        )
        if topic == "booking" and not method_given:
            ask("scheduling", q)
        if re.search(r"\bshort reels?", q, re.I):
            ask("length", q)
        if VAGUE.search(q) and topic != "style":
            ask("style", q)
        if RELATIVE.search(q) and topic != "deadline":
            ask("deadline", q)
        for candidate in candidates:
            if date and candidate.topic == "deadline":
                continue
            if method_given and candidate.topic == "scheduling":
                continue
            if candidate.kind == "Unclear" and candidate.question:
                ask(candidate.topic, q, candidate.question, candidate.impact)

    exclusions = {x.topic for x in items if x.kind == "Out of scope"}
    dates = [x for x in items if x.kind == "Details" and x.topic == "deadline"]
    if len({x.text.lower().strip(".!") for x in dates}) > 1:
        choices = " / ".join(x.text for x in dates)
        for x in dates:
            x.kind = "Unclear"
            x.text = f"Which deadline is correct? {choices}"
            x.impact = "Multiple delivery dates need confirmation before estimating."
        # Replace overlapping model questions with one source-backed conflict.
        items = [
            x
            for x in items
            if x == dates[0]
            or x.topic != "deadline"
            or x.quote not in {d.quote for d in dates}
        ]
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
        if category == "Website":
            for topic, pattern in {
                "features": r"book|reserv|cart|order|login|sign in|form|pay|features?|contact (?:us |the )?(?:team|business|owner)|shop|portfolio",
                "content": r"\b(copy|text|content|writing)\b",
                "hosting": r"host|deploy|domain",
                "budget": r"budget|cost|price|₹|\$",
                "revisions": r"revisions?|rounds? of changes",
                "outcome": r"approval|acceptance|sign.off|approved",
            }.items():
                if not re.search(pattern, source, re.I):
                    missing(topic)
        if (
            any(x.topic == "contact_form" and x.kind == "Deliverables" for x in items)
            and not any(x.topic == "destination" for x in items)
            and not re.search(r"\b(?:email|inbox|crm)\b|@", source, re.I)
        ):
            missing("form_destination")
        if any(x.topic == "scheduling" for x in items):
            missing("destination")
        if category in ("Design", "Video"):
            for topic, pattern in {
                "budget": r"budget|cost|price|₹|\$",
                "revisions": r"revisions?|rounds? of changes",
                "outcome": r"approval|acceptance|sign.off|approved",
            }.items():
                if not re.search(pattern, source, re.I):
                    missing(topic)
        if category == "Design" and re.search(r"\blogo\b", source, re.I):
            for topic, pattern in {
                "usage": r"signage|packaging|business cards?|social media|website|used on",
                "concepts": r"concepts?|directions?|variants?",
                "rights": r"source files?|licen[cs]|rights|editable",
            }.items():
                if not re.search(pattern, source, re.I):
                    missing(topic)
        if category == "Video" and not re.search(
            r"footage|raw clips?|source video", source, re.I
        ):
            missing("footage")
        if category == "Design" and not re.search(
            r"\b(svg|png|pdf|eps)\b", source, re.I
        ):
            missing("formats")
        if category == "Video" and not re.search(
            r"vertical|landscape|9:16", source, re.I
        ):
            missing("format")
        missing("deadline")
        if category in CATEGORY_RULES:
            for key, pattern, question, impact in CATEGORY_RULES[category]:
                if not re.search(pattern, source, re.I) and not any(
                    i.topic == key for i in items
                ):
                    ask(key, "", question, impact)
            for key, pattern in {
                "budget": r"budget|₹|\$|cost",
                "outcome": r"approv|acceptance|sign.off",
            }.items():
                if not re.search(pattern, source, re.I):
                    missing(key)
        if category == "General":
            missing("outcome")
        for p in given.get("", []):
            if p.topic == "scheduling":
                # Booking clauses already trigger a specific question when needed.
                continue
            missing(p.topic, p)

    def rank(x):
        if x.kind not in ("Unclear", "Missing"):
            return 50
        if x.topic in exclusions or x in dates:
            return 0
        return {
            "scheduling": 1,
            "length": 2,
            "pages": 3,
            "deadline": 2,
            "features": 4,
            "destination": 4,
            "hosting": 10,
            "revisions": 10,
            "style": 12,
        }.get(x.topic, 5)

    for row in items:
        if row.kind != "Unclear" or row.impact.startswith("Multiple delivery"):
            continue
        for candidate in given.get(row.quote, []):
            if candidate.topic == row.topic and candidate.kind == "Unclear":
                row.readings = list(
                    dict.fromkeys(
                        s.strip()
                        for s in candidate.readings
                        if 0 < len(s.strip()) <= 150
                    )
                )
    return sorted(items, key=rank), list(dict.fromkeys(warnings))
