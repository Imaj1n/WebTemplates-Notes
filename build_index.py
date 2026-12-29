#!/usr/bin/env python3
"""Generate data/articles.json from YAML-frontmatter Markdown files under docs/.

Uses only the Python 3 standard library (no pip install required).
"""

from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOCS_DIR = ROOT / "docs"
OUTPUT_FILE = ROOT / "data" / "articles.json"
PY_DIR = ROOT / "py"
PY_MODULES_OUTPUT = ROOT / "data" / "py-modules.json"

FRONTMATTER_RE = re.compile(r"\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", re.DOTALL)
HEADING_RE = re.compile(r"^[ \t]*#[ \t]+(.+?)[ \t]*#*[ \t]*$", re.MULTILINE)


def unquote(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == '"' and value[-1] == '"':
        inner = value[1:-1]
        # Handle common YAML double-quoted escapes
        inner = (
            inner.replace('\\"', '"')
            .replace("\\\\", "\\")
            .replace("\\n", "\n")
            .replace("\\t", "\t")
            .replace("\\r", "\r")
        )
        return inner
    if len(value) >= 2 and value[0] == "'" and value[-1] == "'":
        return value[1:-1].replace("''", "'")
    return value


def split_inline_list(raw: str) -> list[str]:
    """Split a bracketed YAML inline list like [a, "b, c", 'd']."""
    items: list[str] = []
    buf: list[str] = []
    quote: str | None = None
    escaped = False

    for ch in raw:
        if escaped:
            buf.append(ch)
            escaped = False
            continue
        if quote == '"' and ch == "\\":
            buf.append(ch)
            escaped = True
            continue
        if quote:
            buf.append(ch)
            if ch == quote:
                quote = None
            continue
        if ch in ('"', "'"):
            quote = ch
            buf.append(ch)
        elif ch == ",":
            item = unquote("".join(buf))
            if item:
                items.append(item)
            buf = []
        else:
            buf.append(ch)

    tail = unquote("".join(buf))
    if tail:
        items.append(tail)
    return items


def parse_tags(value: object) -> list[str]:
    if isinstance(value, list):
        return [str(t).strip() for t in value if str(t).strip()]
    if isinstance(value, str):
        s = value.strip()
        if not s:
            return []
        if s.startswith("[") and s.endswith("]"):
            return split_inline_list(s[1:-1])
        return [unquote(part) for part in s.split(",") if unquote(part)]
    return []


def strip_inline_comment(value: str) -> str:
    """Strip an unquoted trailing YAML comment (preceded by whitespace)."""
    quote: str | None = None
    escaped = False
    for idx, ch in enumerate(value):
        if escaped:
            escaped = False
            continue
        if quote == '"' and ch == "\\":
            escaped = True
            continue
        if quote:
            if ch == quote:
                quote = None
            continue
        if ch in ('"', "'"):
            quote = ch
        elif ch == "#" and idx > 0 and value[idx - 1].isspace():
            return value[:idx].rstrip()
    return value.rstrip()


def parse_frontmatter(text: str) -> tuple[dict[str, object], str]:
    normalized = text.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")
    match = FRONTMATTER_RE.match(normalized)
    if not match:
        return {}, normalized

    raw_meta = match.group(1)
    body = normalized[match.end() :]
    meta: dict[str, object] = {}
    current_list_key: str | None = None

    for raw_line in raw_meta.split("\n"):
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue

        list_match = re.match(r"^[ \t]*-[ \t]+(.*)$", raw_line)
        if list_match and current_list_key is not None:
            item_val = unquote(strip_inline_comment(list_match.group(1)))
            if item_val:
                meta.setdefault(current_list_key, [])
                assert isinstance(meta[current_list_key], list)
                meta[current_list_key].append(item_val)
            continue

        kv_match = re.match(r"^([A-Za-z_][A-Za-z0-9_-]*)[ \t]*:[ \t]*(.*)$", raw_line)
        if not kv_match:
            current_list_key = None
            continue

        key = kv_match.group(1)
        val_raw = strip_inline_comment(kv_match.group(2))

        if val_raw == "":
            meta[key] = []
            current_list_key = key
        elif val_raw.startswith("[") and val_raw.endswith("]"):
            meta[key] = split_inline_list(val_raw[1:-1])
            current_list_key = None
        else:
            meta[key] = unquote(val_raw)
            current_list_key = None

    return meta, body


def slugify_id(raw: str) -> str:
    slug = re.sub(r"\s+", "-", raw.strip().lower())
    return slug or "artikel"


def file_mtime_iso(path: Path) -> str:
    ts = path.stat().st_mtime
    return dt.datetime.fromtimestamp(ts, tz=dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def build_article(path: Path) -> dict[str, object]:
    text = path.read_text(encoding="utf-8")
    meta, body = parse_frontmatter(text)

    rel = path.relative_to(DOCS_DIR)
    rel_parent = rel.parent.as_posix()
    default_folder = "root" if rel_parent in ("", ".") else rel_parent
    default_vault = default_folder.split("/", 1)[0] if default_folder != "root" else "umum"
    default_id = slugify_id(path.stem)

    heading_match = HEADING_RE.search(body)
    default_title = heading_match.group(1).strip() if heading_match else default_id

    raw_id = meta.get("id")
    article_id = slugify_id(str(raw_id)) if isinstance(raw_id, str) and raw_id.strip() else default_id

    raw_folder = meta.get("folderPath")
    folder_path = (
        str(raw_folder).strip().strip("/")
        if isinstance(raw_folder, str) and raw_folder.strip()
        else default_folder
    )
    if not folder_path:
        folder_path = "root"

    raw_vault = meta.get("vaultId")
    vault_id = (
        str(raw_vault).strip().lower()
        if isinstance(raw_vault, str) and raw_vault.strip()
        else default_vault.lower()
    )

    raw_title = meta.get("title")
    title = (
        str(raw_title).strip()
        if isinstance(raw_title, str) and raw_title.strip()
        else default_title
    )

    tags = parse_tags(meta.get("tags", []))

    raw_updated = meta.get("updatedAt")
    if isinstance(raw_updated, str) and raw_updated.strip():
        updated_at = raw_updated.strip()
    else:
        updated_at = file_mtime_iso(path)

    content = body.lstrip("\n").rstrip() + "\n" if body.strip() else ""

    return {
        "id": article_id,
        "vaultId": vault_id,
        "folderPath": folder_path,
        "title": title,
        "tags": tags,
        "updatedAt": updated_at,
        "content": content,
    }


def build_py_modules_index() -> list[str]:
    if not PY_DIR.exists():
        return []
    modules: list[str] = []
    for path in sorted(PY_DIR.rglob("*.py")):
        rel = path.relative_to(PY_DIR)
        if "__pycache__" in rel.parts:
            continue
        modules.append(rel.as_posix())
    return modules


def main() -> int:
    if not DOCS_DIR.exists():
        print(f"[build_index] Folder tidak ditemukan: {DOCS_DIR}", file=sys.stderr)
        return 1

    md_files = sorted(DOCS_DIR.rglob("*.md"))
    articles = [build_article(path) for path in md_files]
    articles.sort(key=lambda a: (str(a["updatedAt"]), str(a["id"])), reverse=True)
    # Tie-breaker: keep same updatedAt sorted alphabetically by id asc
    articles.sort(key=lambda a: str(a["id"]))
    articles.sort(key=lambda a: str(a["updatedAt"]), reverse=True)

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(
        json.dumps(articles, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[build_index] Berhasil menulis {len(articles)} artikel ke {OUTPUT_FILE.relative_to(ROOT)}")

    py_modules = build_py_modules_index()
    PY_MODULES_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    PY_MODULES_OUTPUT.write_text(
        json.dumps(py_modules, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[build_index] Berhasil menulis {len(py_modules)} modul Python ke {PY_MODULES_OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
