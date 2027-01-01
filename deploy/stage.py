"""Build a minimal production upload from allow-listed files only."""

import json
from pathlib import Path
import shutil
from dotenv import dotenv_values

root = Path(__file__).resolve().parents[1]
target = root / ".vercel-stage"
dist = root / "dist"
src = root / "deploy"
cfg = dotenv_values(root / ".env")
weights = Path(
    cfg.get("BRIEFREADY_MODEL_DIR")
    or Path.home()
    / ".cache/huggingface/hub/models--Xenova--bge-small-en-v1.5/snapshots/ea104dacec62c0de699686887e3f920caeb4f3e3"
)
secrets = [v.encode() for k, v in cfg.items() if k.endswith("_API_KEY") and v]
files = {p.relative_to(dist).as_posix(): p for p in dist.rglob("*") if p.is_file()}
files = {"public/" + k: v for k, v in files.items()}
files["backend/categories.json"] = root / "backend/categories.json"
for name in ["app", "models", "review", "media", "readers", "shares", "hosted_media"]:
    files["backend/" + name + ".py"] = root / "backend" / (name + ".py")
for dest, name in {
    "api/index.py": "index.py",
    "api/shares.mjs": "shares.mjs",
    "requirements.txt": "requirements.txt",
    "vercel.json": "vercel.json",
}.items():
    files[dest] = src / name
for name in ["tokenizer.json", "onnx/model_quantized.onnx"]:
    files["weights/" + name] = weights / name
for dest, source in files.items():
    data = source.read_bytes()
    if (
        any(secret in data for secret in secrets)
        or ".env" in dest
        or dest.endswith(".map")
    ):
        raise ValueError("Unsafe deployment file: " + dest)
    out = target / dest
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_bytes(data)
(target / "package.json").write_text(
    json.dumps(
        {"private": True, "type": "module", "dependencies": {"@vercel/blob": "3.0.1"}}
    )
)
(target / ".python-version").write_text("3.13\n")
(target / ".vercelignore").write_text(".env*\n.git*\n__pycache__\n*.sqlite*\n*.pyc\n")
for p in target.rglob("*"):
    if p.is_dir():
        continue
    name = p.relative_to(target).as_posix()
    if (
        name in files
        or name.startswith(".vercel/")
        or name in [".gitignore", ".vercelignore", ".python-version", "package.json"]
    ):
        continue
    if name.startswith("public/assets/") and p.suffix in (".css", ".js", ".woff2"):
        p.unlink()
    else:
        raise ValueError("Unexpected staging file: " + name)
print("Verified", len(files), "files against", len(secrets), "local API secrets.")
