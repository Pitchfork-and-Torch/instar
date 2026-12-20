# INSTAR skip+main check. ASCII. No spoilers. No decipherment.
# Run from repo root: python3 scripts/skip_check.py
#
# Every public HTML page needs a skip link to #main and a main#main
# landmark. Cooks who copy a chamber can drop either. This script
# does not fetch and does not name a molt answer.
#
# It also pins where the shared script loads. Page-to-page transitions
# are switched on in the stylesheet, and the browser reads that switch
# as the body starts. A script in the head, after the stylesheets,
# makes the page wait for them. Moved back to the end of the body, most
# link clicks log an aborted-transition error.
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "public"
SKIP = re.compile(r'<a\s+class="skip"\s+href="#main">', re.I)
MAIN = re.compile(r"<main\b[^>]*\bid=['\"]main['\"]", re.I)
SHEET = re.compile(r'<link\s+rel="stylesheet"', re.I)
CORE = re.compile(r'<script\s+src="/js/core\.js', re.I)


def head_order_fails(rel: str, text: str) -> list[str]:
    head = text.split("</head>", 1)[0]
    core = CORE.search(head)
    if not core:
        return [rel + " loads /js/core.js outside the head"]
    sheets = [m.start() for m in SHEET.finditer(head)]
    if not sheets:
        return [rel + " has no stylesheet in the head"]
    if core.start() < max(sheets):
        return [rel + " loads /js/core.js before the last stylesheet"]
    return []


def html_rel(path: Path) -> str:
    return path.relative_to(PUB).as_posix()


def scan_public() -> list[str]:
    fails: list[str] = []
    pages = sorted(PUB.rglob("*.html"))
    if not pages:
        fails.append("no public HTML pages")
        return fails
    for path in pages:
        if "fonts" in path.parts:
            continue
        text = path.read_text(encoding="utf-8")
        rel = html_rel(path)
        if not SKIP.search(text):
            fails.append(rel + " missing skip to #main")
        if not MAIN.search(text):
            fails.append(rel + " missing main#main")
        low = text.lower()
        skip_at = low.find('class="skip"')
        header_at = low.find("<header")
        main_at = low.find('id="main"')
        if header_at != -1 and skip_at > header_at:
            fails.append(rel + " skip is after header")
        if main_at != -1 and skip_at > main_at:
            fails.append(rel + " skip is after main")
        fails.extend(head_order_fails(rel, text))
    return fails


def self_check() -> list[str]:
    sheet = '<link rel="stylesheet" href="/css/instar.css">'
    core = '<script src="/js/core.js"></script>'
    fails: list[str] = []
    if head_order_fails("t", "<head>" + sheet + core + "</head><body></body>"):
        fails.append("self-check: good head order was refused")
    if not head_order_fails("t", "<head>" + core + sheet + "</head><body></body>"):
        fails.append("self-check: script before the stylesheet was accepted")
    if not head_order_fails("t", "<head>" + sheet + "</head><body>" + core + "</body>"):
        fails.append("self-check: script in the body was accepted")
    return fails


def main() -> int:
    fails = self_check() + scan_public()
    if fails:
        print("SKIP CHECK FAIL", file=sys.stderr)
        for item in fails:
            print("  " + item, file=sys.stderr)
        return 1
    print("SKIP OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
