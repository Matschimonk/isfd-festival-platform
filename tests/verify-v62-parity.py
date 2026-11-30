"""Verify website parity independently against the saved V6.2 production ZIP."""

from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://italyshortfilmdays2027.rawdrivers.org"
LOCALES = ("it", "de", "en")
CLIENT = re.compile(rb'/assets/index-[A-Za-z0-9_-]+\.js(?=")')


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.links = []
        self.assets = set()
        self.alternates = {}
        self.canonical = self.lang = self.robots = ""
        self.image_count = 0
        self.feed(text)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs["id"])
        if tag == "html":
            self.lang = attrs["lang"]
        if tag == "img":
            assert "alt" in attrs, "Image alt attribute is missing"
            self.image_count += 1
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])
        if tag == "link":
            if "hreflang" in attrs:
                self.alternates[attrs["hreflang"]] = attrs["href"]
            if attrs.get("rel") == "canonical":
                self.canonical = attrs["href"]
            if "href" in attrs and attrs.get("rel") in ("stylesheet", "preload", "modulepreload"):
                self.assets.add(attrs["href"])
        if tag == "meta" and attrs.get("name") == "robots":
            self.robots = attrs["content"]
        for key in ("src", "poster"):
            if key in attrs:
                self.assets.add(attrs[key])
        for key in ("srcset", "imagesrcset"):
            if key in attrs:
                self.assets.update(part.strip().split()[0] for part in attrs[key].split(",") if part.strip())


def verify(baseline_zip, site):
    identity = json.loads((ROOT / "release/v62.media.v1.json").read_text())["archive"]["sha256"]
    assert sha256(baseline_zip.read_bytes()).hexdigest() == identity, "Wrong V6.2 ZIP"
    with ZipFile(baseline_zip) as archive:
        baseline = {name: archive.read(name) for name in archive.namelist()}
    built = {p.relative_to(site).as_posix(): p.read_bytes() for p in site.rglob("*") if p.is_file()}
    assert len(baseline) == 401
    baseline_js = [p for p in baseline if p.endswith(".js")]
    built_js = [p for p in built if p.endswith(".js")]
    assert len(baseline_js) == len(built_js) == 1
    assert set(baseline) - set(baseline_js) == set(built) - set(built_js) - {"sitemap.xml"}

    docs = {}
    exclusions = (
        "/__isfd_local_review/", "archive-short-full.mp4", "archive-short-opening.webp",
        "pilot-festival-preview.mp4", "film-card-comparison", "Draft translation from the 2026 programme file",
        "The Behind the Screen section is intended", "After the lights come up",
        "Before the first question", "What the cut leaves out", "Short is a form",
        "drive.google.com", "docs.google.com",
    )
    draft_data = json.loads((ROOT / "src/film-editorial-review.json").read_text())
    exclusions += tuple(
        synopsis[:90] for draft in draft_data.values()
        for synopsis in draft.get("synopsis", {}).values() if len(synopsis) > 90
    )
    for path, value in baseline.items():
        if path in baseline_js:
            continue
        if not path.endswith(".html"):
            assert value == built[path], f"Changed media, font or style: {path}"
            continue
        assert CLIENT.sub(b"/assets/[client].js", value) == CLIENT.sub(b"/assets/[client].js", built[path]), path
        html = built[path].decode()
        assert all(term not in html for term in exclusions), path
        doc = Page(html)
        route = "/" + path.removesuffix("index.html")
        slug_path = route.split("/", 2)[-1] if route != "/" else ""
        assert doc.lang == (route.split("/")[1] or "en"), path
        assert doc.canonical == ORIGIN + (route if route != "/" else "/en/"), path
        assert doc.robots == "noindex,nofollow", path
        assert doc.alternates == {locale: f"{ORIGIN}/{locale}/{slug_path}" for locale in LOCALES}, path
        docs[route] = doc

    script = built[built_js[0]].decode()
    assert all(term not in script for term in exclusions), [term for term in exclusions if term in script]
    assert len(docs) == 259 and Counter(doc.lang for doc in docs.values()) == {"en": 87, "de": 86, "it": 86}
    assets = set()
    internal_links = 0
    for route, doc in docs.items():
        for value in doc.links:
            target = urlsplit(value)
            if target.scheme or target.netloc or not value.startswith(("/", "#")):
                continue
            internal_links += 1
            destination = target.path or route
            assert destination in docs, (route, value)
            if target.fragment:
                assert unquote(target.fragment) in docs[destination].ids, (route, value)
        for value in doc.assets:
            if value.startswith("/") and not value.startswith("//"):
                target = urlsplit(value).path
                assert target[1:] in built, (route, target)
                assets.add(target)
    print(f"{len(docs)} exact prerenders after normalizing the generated JS filename")
    print(f"{len(assets)} unique local static asset references, {internal_links} internal link occurrences,"
          f" {sum(p.image_count for p in docs.values())} image elements with alt attributes")
    print("Locale, canonical, hreflang, noindex, anchor and exclusion checks passed")
    print(f"{len(baseline) - len(docs) - 1} baseline media, font and stylesheet files matched byte for byte")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 tests/verify-v62-parity.py BASELINE_ZIP BUILT_SITE")
    verify(Path(sys.argv[1]), Path(sys.argv[2]))
