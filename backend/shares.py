"""Versioned client snapshots with separate reader and owner capabilities."""

import json
import os
import secrets
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from time import time
from typing import Literal, Annotated
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

router = APIRouter(prefix="/v1/shares")
Line = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=3000)
]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Section(Strict):
    title: Literal[
        "Deliverables",
        "Client responsibilities",
        "Out of scope",
        "Details",
        "Also unresolved",
    ]
    lines: list[Line] = Field(max_length=100)


class Question(Strict):
    id: str = Field(pattern=r"^[a-f0-9-]{36}$")
    text: Line


class Snapshot(Strict):
    title: str = Field(min_length=1, max_length=120)
    sections: list[Section] = Field(max_length=5)
    questions: list[Question] = Field(max_length=5)
    next_step: str = Field(max_length=500)
    consent: Literal[True]


class Reply(Strict):
    id: str
    answer: Line


@contextmanager
def db():
    path = (
        os.getenv("BRIEFREADY_DB")
        or Path(__file__).resolve().parents[1] / "shares.sqlite3"
    )
    conn = sqlite3.connect(path, timeout=5)
    try:
        with conn:
            conn.execute(
                "CREATE TABLE IF NOT EXISTS shares (id TEXT PRIMARY KEY, owner TEXT, expires INTEGER, snapshot TEXT, replies TEXT)"
            )
            conn.execute("DELETE FROM shares WHERE expires <= ?", (int(time()),))
        with conn:
            yield conn
    finally:
        conn.close()


def load(conn, token):
    row = conn.execute(
        "SELECT owner, expires, snapshot, replies FROM shares WHERE id=? AND expires>?",
        (token, int(time())),
    ).fetchone()
    if not row:
        raise HTTPException(404, "Link expired or revoked.")
    return row[0], row[1], json.loads(row[2]), json.loads(row[3])


@router.post("")
def create(snapshot: Snapshot):
    token = secrets.token_urlsafe(24)
    owner = secrets.token_urlsafe(32)
    expires = int(time()) + 7 * 86400
    with db() as conn:
        conn.execute(
            "INSERT INTO shares VALUES(?,?,?,?,?)",
            (token, owner, expires, snapshot.model_dump_json(), "[]"),
        )
    return {"token": token, "owner": owner, "expires": expires}


@router.get("/{token}")
def read(token: str):
    with db() as conn:
        _, expires, data, _ = load(conn, token)
    return {**data, "expires": expires}


@router.post("/{token}/answers")
def answer(token: str, replies: list[Reply]):
    with db() as conn:
        conn.execute("BEGIN IMMEDIATE")
        _, _, snapshot, old = load(conn, token)
        keys = {q["id"] for q in snapshot["questions"]}
        if not 1 <= len(replies) <= 5 or any(x.id not in keys for x in replies):
            raise HTTPException(422, "Unknown or empty answers.")
        if len(old) + len(replies) > 50:
            raise HTTPException(429, "Answer limit reached.")
        for x in replies:
            old.append({**x.model_dump(), "replyId": secrets.token_urlsafe(12)})
        conn.execute("UPDATE shares SET replies=? WHERE id=?", (json.dumps(old), token))
    return {"received": len(replies)}


def owner_access(conn, token, owner):
    expected, _, _, answers = load(conn, token)
    if not secrets.compare_digest(expected, owner):
        raise HTTPException(403, "Owner access required.")
    return answers


@router.get("/{token}/answers")
def inbox(token: str, x_owner: str = Header(default="")):
    with db() as conn:
        return owner_access(conn, token, x_owner)


@router.delete("/{token}")
def revoke(token: str, x_owner: str = Header(default="")):
    with db() as conn:
        owner_access(conn, token, x_owner)
        conn.execute("DELETE FROM shares WHERE id=?", (token,))
    return {"revoked": True}
