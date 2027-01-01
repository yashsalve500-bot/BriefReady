import os
from uuid import uuid4
from fastapi.testclient import TestClient
from backend.app import app
from backend import shares


def test_client_cycle(tmp_path, monkeypatch):
    monkeypatch.setenv("BRIEFREADY_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("BRIEFREADY_LOCAL_AI", "0")
    with TestClient(app) as client:
        path = "/v1/shares"
        key = str(uuid4())
        body = {
            "title": "Sample",
            "sections": [
                {"title": "Out of scope", "lines": ["No payments"]},
                {"title": "Also unresolved", "lines": ["Who supplies photos?"]},
            ],
            "questions": [{"id": key, "text": "Which day?"}],
            "next_step": "Confirm",
            "consent": True,
        }
        assert client.post(path, json={**body, "private": "no"}).status_code == 422
        assert (
            client.post(
                path,
                json={
                    **body,
                    "sections": [{"title": "Private notes", "lines": ["secret"]}],
                },
            ).status_code
            == 422
        )
        data = client.post(path, json=body).json()
        url = path + "/" + data["token"]
        headers = {"X-Owner": data["owner"]}
        public = client.get(url)
        assert "Who supplies photos?" in public.text
        assert data["owner"] not in public.text and "No payments" in public.text
        assert (
            client.post(
                url + "/answers", json=[{"id": "stale", "answer": "Tuesday"}]
            ).status_code
            == 422
        )
        assert (
            client.post(
                url + "/answers", json=[{"id": key, "answer": "Tuesday"}]
            ).status_code
            == 200
        )
        assert "Tuesday" not in client.get(url).text
        assert client.get(url + "/answers").status_code == 403
        assert (
            client.get(url + "/answers", headers=headers).json()[0]["answer"]
            == "Tuesday"
        )
        assert client.delete(url).status_code == 403
        assert client.delete(url, headers=headers).status_code == 200
        assert client.get(url).status_code == 404
        other = client.post(path, json=body).json()
        monkeypatch.setattr(shares, "time", lambda: other["expires"] + 1)
        assert client.get(path + "/" + other["token"]).status_code == 404


def test_media_consent(monkeypatch):
    monkeypatch.setenv("BRIEFREADY_LOCAL_AI", "0")
    with TestClient(app) as c:
        assert (
            c.post(
                "/v1/media", content=b"test", headers={"Content-Type": "audio/wav"}
            ).status_code
            == 403
        )
        assert (
            c.post(
                "/v1/media",
                content=b"test",
                headers={"Content-Type": "text/plain", "x-media-consent": "yes"},
            ).status_code
            == 415
        )
