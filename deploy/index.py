import os
from pathlib import Path

os.environ["BRIEFREADY_MODEL_DIR"] = str(Path(__file__).resolve().parents[1] / "weights")
os.environ["BRIEFREADY_HOSTED"] = "1"
from backend.app import app as app  # noqa: E402
