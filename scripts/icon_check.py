# INSTAR seal / icon check. ASCII. No spoilers. No decipherment.
# Run from repo root: python3 scripts/icon_check.py
#
# Every page shares one icon set cut from the seal. This script does
# not fetch and does not name a molt answer. It fails when the icon
# set drifted:
#   - public/media/seal.jpg is missing or not a JPEG
#   - /favicon.ico or /apple-touch-icon.png is missing or the wrong type
#   - a page lost rel=icon or apple-touch-icon, or points elsewhere
#   - a webmanifest icon is missing, not a PNG, or not the declared size
#   - the webmanifest lacks a 192 icon, a 512 icon, or a maskable icon
from __future__ import annotations

import json
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "public"
SEAL_PATH = PUB / "media" / "seal.jpg"
MANIFEST = PUB / "manifest.webmanifest"
FAVICON = "/favicon.ico"
PAGE_ICON = "/icons/icon-192.png"
APPLE = "/apple-touch-icon.png"
APPLE_SIZE = (180, 180)
ICON_HREFS = (FAVICON, PAGE_ICON)
SKIP_DIRS = {"fonts"}
LINK = re.compile(r"<link\b[^>]*>", re.I)
REL = re.compile(r'\brel="([^"]+)"', re.I)
HREF = re.compile(r'\bhref="([^"]+)"', re.I)
PNG_MAGIC = b"\x89PNG\r\n\x1a\n"


def jpeg_ok(path: Path) -> bool:
    try:
        head = path.read_bytes()[:3]
    except OSError:
        return False
    return head == b"\xff\xd8\xff"


def ico_ok(path: Path) -> bool:
    try:
        head = path.read_bytes()[:4]
    except OSError:
        return False
    return head == b"\x00\x00\x01\x00"


def png_size(path: Path) -> tuple[int, int] | None:
    try:
        head = path.read_bytes()[:24]
    except OSError:
        return None
    if len(head) < 24 or head[:8] != PNG_MAGIC or head[12:16] != b"IHDR":
        return None
    width, height = struct.unpack(">II", head[16:24])
    return width, height


def public_file(url: str) -> Path:
    return PUB / url.lstrip("/")


def pages() -> list[tuple[str, Path]]:
    out: list[tuple[str, Path]] = []
    for path in sorted(PUB.glob("*.html")) + sorted(PUB.glob("*/index.html")):
        if path.parent.name in SKIP_DIRS:
            continue
        out.append(("/" + path.relative_to(PUB).as_posix(), path))
    return out


def link_hrefs(text: str, want: str) -> list[str]:
    out: list[str] = []
    for tag in LINK.finditer(text):
        raw = tag.group(0)
        rm = REL.search(raw)
        hm = HREF.search(raw)
        if not rm or not hm:
            continue
        rels = {part.strip().lower() for part in rm.group(1).split()}
        if want in rels:
            out.append(hm.group(1).strip())
    return out


def scan_page(url: str, html: str) -> list[str]:
    fails: list[str] = []
    icons = link_hrefs(html, "icon")
    apples = link_hrefs(html, "apple-touch-icon")
    if FAVICON not in icons:
        fails.append(url + " missing rel=icon " + FAVICON)
    for href in icons:
        if href not in ICON_HREFS:
            fails.append(url + " icon is not one of " + ", ".join(ICON_HREFS))
    if not apples:
        fails.append(url + " missing apple-touch-icon")
    for href in apples:
        if href != APPLE:
            fails.append(url + " apple-touch-icon is not " + APPLE)
    return fails


def scan_manifest(text: str, size_of=None) -> list[str]:
    fails: list[str] = []
    size_of = size_of or (lambda src: png_size(public_file(src)))
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return ["public/manifest.webmanifest is not JSON"]
    if not isinstance(data, dict):
        return ["public/manifest.webmanifest is not JSON"]
    icons = data.get("icons")
    if not isinstance(icons, list) or not icons:
        fails.append("manifest has no icons")
        return fails
    sizes_any: set[str] = set()
    maskable = False
    for icon in icons:
        if not isinstance(icon, dict):
            fails.append("manifest icon is not an object")
            continue
        src = str(icon.get("src") or "")
        declared = str(icon.get("sizes") or "")
        purpose = str(icon.get("purpose") or "any").split()
        if not src.startswith("/icons/"):
            fails.append("manifest icon src is not under /icons/: " + src)
            continue
        actual = size_of(src)
        if actual is None:
            fails.append("manifest icon is missing or not a PNG: " + src)
            continue
        if declared != "%dx%d" % actual:
            fails.append("manifest icon " + src + " is %dx%d, declared " % actual + declared)
        if icon.get("type") != "image/png":
            fails.append("manifest icon type is not image/png: " + src)
        if "any" in purpose:
            sizes_any.add(declared)
        if "maskable" in purpose:
            maskable = True
    for want in ("192x192", "512x512"):
        if want not in sizes_any:
            fails.append("manifest has no " + want + " icon")
    if not maskable:
        fails.append("manifest has no maskable icon")
    return fails


def scan_public() -> list[str]:
    fails: list[str] = []
    if not SEAL_PATH.is_file():
        fails.append("public/media/seal.jpg is missing")
    elif not jpeg_ok(SEAL_PATH):
        fails.append("public/media/seal.jpg is not a JPEG")
    if not ico_ok(public_file(FAVICON)):
        fails.append("public" + FAVICON + " is missing or not an ICO")
    if png_size(public_file(PAGE_ICON)) is None:
        fails.append("public" + PAGE_ICON + " is missing or not a PNG")
    if png_size(public_file(APPLE)) != APPLE_SIZE:
        fails.append("public" + APPLE + " is not a %dx%d PNG" % APPLE_SIZE)
    found = pages()
    if not found:
        fails.append("no public pages found")
    for url, path in found:
        fails += scan_page(url, path.read_text(encoding="utf-8"))
    if not MANIFEST.is_file():
        fails.append("public/manifest.webmanifest is missing")
    else:
        fails += scan_manifest(MANIFEST.read_text(encoding="utf-8"))
    return fails


def self_check() -> list[str]:
    fails: list[str] = []
    page = (
        '<link rel="icon" href="/favicon.ico" sizes="32x32">\n'
        '<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">\n'
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
    )
    if scan_page("/", page):
        fails.append("honest page flagged")
    if not scan_page("/", "<html lang=\"en\">\n"):
        fails.append("missing icon not flagged")
    if not any(
        "icon is not" in x
        for x in scan_page("/", page + '<link rel="icon" href="/media/other.jpg">\n')
    ):
        fails.append("wrong icon href not flagged")

    def sizes(src: str) -> tuple[int, int] | None:
        return {
            "/icons/icon-192.png": (192, 192),
            "/icons/icon-512.png": (512, 512),
            "/icons/icon-maskable-512.png": (512, 512),
        }.get(src)

    man = json.dumps(
        {
            "icons": [
                {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
                {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
                {
                    "src": "/icons/icon-maskable-512.png",
                    "sizes": "512x512",
                    "type": "image/png",
                    "purpose": "maskable",
                },
            ]
        }
    )
    if scan_manifest(man, sizes):
        fails.append("honest manifest flagged")
    if not scan_manifest(man.replace('"192x192"', '"512x512"', 1), sizes):
        fails.append("wrong declared size not flagged")
    if not scan_manifest(man.replace('"purpose": "maskable"', '"purpose": "any"'), sizes):
        fails.append("missing maskable icon not flagged")
    if not scan_manifest('{"icons":[{"src":"/other.jpg"}]}', sizes):
        fails.append("wrong manifest icon not flagged")
    return fails


def main() -> int:
    fails = self_check()
    if fails:
        print("ICON SELF-CHECK FAIL " + "; ".join(fails), file=sys.stderr)
        return 1
    fails = scan_public()
    if fails:
        print("ICON FAIL", file=sys.stderr)
        for item in fails:
            print("  " + item, file=sys.stderr)
        return 1
    print("ICON OK")
    print("every page links the favicon and touch icon, and the webmanifest")
    print("icons exist at their declared sizes.")
    print("This is not a decipherment.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
