from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
REQUIRED = [
    PUBLIC / "index.html",
    PUBLIC / "_headers",
    PUBLIC / "sw.js",
    PUBLIC / "manifest.webmanifest",
    PUBLIC / "assets" / "site.css",
    PUBLIC / "assets" / "theme-init.js",
    PUBLIC / "assets" / "tailwind-config.js",
    PUBLIC / "assets" / "app.js",
]


class SiteParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.scripts_without_src = 0
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        if tag == "script" and not attributes.get("src"):
            self.scripts_without_src += 1
        element_id = attributes.get("id")
        if element_id:
            self.ids.add(element_id)


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


for path in REQUIRED:
    if not path.is_file() or path.stat().st_size == 0:
        fail(f"Missing or empty required file: {path.relative_to(ROOT)}")

html = (PUBLIC / "index.html").read_text(encoding="utf-8")
parser = SiteParser()
parser.feed(html)

if parser.scripts_without_src:
    fail("Inline script blocks were found. Keep JavaScript external so the CSP can block inline scripts.")

for required_id in {"countryGrid", "countryProfileModal", "matcherModal", "compareModal"}:
    if required_id not in parser.ids:
        fail(f"Required UI element is missing: #{required_id}")

headers = (PUBLIC / "_headers").read_text(encoding="utf-8")
for header in {
    "Content-Security-Policy",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Permissions-Policy",
    "Strict-Transport-Security",
}:
    if header not in headers:
        fail(f"Security header is missing: {header}")

if "'unsafe-inline'" in re.search(r"Content-Security-Policy:([^\n]+)", headers).group(1).split("style-src")[0]:
    fail("script-src must not allow unsafe-inline")

print("Static site validation passed.")
