import pytest
from backend.review import clauses, review
from backend.hosted_media import bounds


def run(text, category):
    parts = clauses(text)
    rows, _ = review(text, category, False, parts, [""] * len(parts))
    assert all(x.kind == "Missing" or text[x.start : x.end] == x.quote for x in rows)
    return rows


def test_formats_independent():
    rows = run(
        "Design a logo for Leaf Studio. Deliver SVG and PNG by 12 May. Budget ₹8,000. We’ll provide the colours. No printing. Actually, deliver by 19 May instead.",
        "Design",
    )
    assert any(
        x.kind == "Deliverables" and x.quote == "Deliver SVG and PNG" for x in rows
    )
    dates = [x for x in rows if x.topic == "deadline"]
    assert len(dates) == 1 and dates[0].kind == "Unclear"
    assert "SVG" not in dates[0].text and "19 May" in dates[0].text


@pytest.mark.parametrize(
    "category,source,key",
    [
        ("Mobile app", "Build an app.", "platform"),
        ("Web app", "Build a web app.", "roles"),
        ("Online store", "Create an online store.", "inventory"),
        (
            "Social media",
            "Manage our Instagram. Post the menu every weekday.",
            "moderation",
        ),
        ("Branding", "Design a logo.", "identity"),
        ("UI/UX", "Design wireframes.", "screens"),
    ],
)
def test_specialized(category, source, key):
    rows = run(source, category)
    assert any(x.topic == key and x.kind == "Missing" for x in rows)
    assert any(x.kind == "Deliverables" for x in rows)
    if category == "Social media":
        assert not any(x.topic == "frequency" for x in rows)


def test_screenshot_coordinates():
    assert (
        bounds([0, 5, 10, 15])
        and not bounds([1, 0, 0, 2])
        and not bounds([-1, 0, 0, 2])
    )


def test_video_revision_is_a_limit():
    rows = run("Edit two reels for Instagram. One revision. No music.", "Video")
    assert any(x.kind == "Details" and x.topic == "revisions" for x in rows)


def test_hinglish_timing():
    rows = run(
        "Ek website chahiye, Diwali se pehle launch karna hai. Budget 15-20k.",
        "Website",
    )
    assert any(x.kind == "Deliverables" and "website" in x.text for x in rows)
    assert any(x.kind == "Unclear" and x.topic == "deadline" for x in rows)
