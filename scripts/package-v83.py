#!/usr/bin/env python3
"""Package the current clean full-media V8 build for the festival host."""

import argparse
import hashlib
import json
import re
import subprocess
import tarfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://italyshortfilmdays2027.rawdrivers.org"
BASELINE_PACKAGES = {
    "8.3.0": "f47938e3e8c0fe25fe2ad22c816ac0546639030fee2bd2e7c12ea3eff095af8d",
    "8.5.0": "838de84395f6624ed2416028f293a4469770f3f968bd553735f5d305d03e777e",
    "8.6.2": "371fc007a4068b24b879564058b1d471b477b946285c852b9f8e0b2441a4b478",
    "8.6.1": "c685d57759d02f11e1d6311cca3b7b2ffdc7f64c0faa96a903be45a9e3b14e86",
    "8.6.0": "2242cbe9d36a04ed2fe3c5172f3aea7821878d2a63b31d291d523dc2951e0e63",
    "8.4.0": "b5d28e04ee689d0059fdc4a181d095e22385f4f0bce92ecfff780fa4ab085b2f",
}
REMAP = {
    b"/__v8_photo_review/": b"/presentation-media/photos/",
    b"/__v8_media_review/": b"/presentation-media/cinema/",
}
CLIENT = re.compile(r"assets/[^/]+\.(?:js|css)$")
ENTRY = re.compile(r"assets/index-[^/]+\.(?:js|css)$")
HTML = re.compile(r"(?:(?:en|it|de)/(?:[a-z0-9-]+/){0,2})?index\.html$")


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def read_json(path):
    return json.loads(path.read_text())


def package(baseline, output, release, version, extra_retired):
    stamp = read_json(ROOT / ".prerender/build-info.json")
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    if not (stamp["codeSha"] == commit and stamp["sourceTreeClean"] and stamp["photoReview"]
            and stamp["mediaReview"] and stamp["origin"] == ORIGIN and stamp["indexPolicy"] == "preview"):
        raise ValueError("Build a clean release commit with both V8 media flags and preview indexing.")
    baseline_checksum = BASELINE_PACKAGES[version]
    if sha256((baseline / "candidate.tar.gz").read_bytes()) != baseline_checksum:
        raise ValueError(f"Use the verified baseline package for V{version}.")
    with tarfile.open(baseline / "candidate.tar.gz") as archive:
        before = json.load(archive.extractfile("release-manifest.json"))
        files = {
            path: archive.extractfile("site/" + path).read()
            for path in before["files"]
            if not (HTML.fullmatch(path) or CLIENT.fullmatch(path) or path == "sitemap.xml")
        }
    for path, content in files.items():
        if sha256(content) != before["files"][path]["sha256"]:
            raise ValueError(f"Baseline media hash differs for {path}")
    dist = ROOT / "dist"
    for path, digest in stamp["distHashes"].items():
        if not (HTML.fullmatch(path) or CLIENT.fullmatch(path) or path == "sitemap.xml"):
            continue
        contents = (dist / path).read_bytes()
        if sha256(contents) != digest:
            raise ValueError(f"Build output changed for {path}")
        for old, new in REMAP.items():
            contents = contents.replace(old, new)
        files[path] = contents
    for folder in ("images/identity-v85", "assets/identity-v85", "assets/seats-v02", "images/editorial-polish", "assets/artqr-v86", "assets/artqr-v861", "assets/artqr-v862"):
        for asset in (dist / folder).rglob("*"):
            if asset.is_file():
                files[asset.relative_to(dist).as_posix()] = asset.read_bytes()
    for path in list(files):
        if not ENTRY.fullmatch(path):
            continue
        contents = files.pop(path)
        name = f"assets/{Path(path).stem.rsplit('-', 1)[0]}-{sha256(contents)[:12]}{Path(path).suffix}"
        files[name] = contents
        for page in [key for key in files if HTML.fullmatch(key)]:
            files[page] = files[page].replace(("/" + path).encode(), ("/" + name).encode())
    ledger = read_json(ROOT / "release/v8.media-authorization.v1.json")
    for path, approved in ledger["assets"].items():
        if sha256(files[path]) != approved["sha256"]:
            raise ValueError(f"Approved V8 media changed for {path}")
    for path, content in files.items():
        if not (HTML.fullmatch(path) or CLIENT.fullmatch(path)):
            continue
        if any(key in content for key in (*REMAP, b"/__isfd_local_review/", b"/director-media/", b"127.0.0.1")):
            raise ValueError(f"Local preview references in {path}")
        if HTML.fullmatch(path):
            if b"noindex" not in content:
                raise ValueError(f"Preview indexing guard missing from {path}")
            references = re.findall(rb'(?:src|poster)="(/[^"?#]+)', content)
            references.extend(re.findall(rb'href="(/assets/[^"?#]+)', content))
            for source_set in re.findall(rb'srcset="([^"]+)', content):
                references.extend(part.strip().split()[0] for part in source_set.split(b",") if part.strip().startswith(b"/"))
            if any(ref.decode()[1:] not in files for ref in references):
                raise ValueError(f"Missing packaged media dependency in {path}")

    retired = {
        path: meta["sha256"] for path, meta in before["files"].items()
        if path not in files and (HTML.fullmatch(path) or (CLIENT.fullmatch(path) and path.endswith(".js")))
    }
    if extra_retired:
        retired.update(read_json(extra_retired))
    for name in retired:
        if name in files or not (HTML.fullmatch(name) or CLIENT.fullmatch(name)):
            raise ValueError(f"Retirement path is still in use or outside the release: {name}")
    manifest = {
        "release": release,
        "version": version,
        "codeSha": commit,
        "origin": ORIGIN,
        "documentRoot": before["documentRoot"],
        "baselineRelease": before["release"],
        "baselinePackageSha256": baseline_checksum,
        "contentSnapshotSha256": stamp["contentSnapshotSha256"],
        "indexPolicy": stamp["indexPolicy"],
        "retiredFiles": retired,
        "files": {p: {"bytes": len(b), "sha256": sha256(b)} for p, b in sorted(files.items())},
    }
    output.mkdir(parents=True, exist_ok=True)
    if (output / "candidate.tar.gz").exists():
        raise ValueError("Use a new output directory to keep the previous package recoverable.")
    site = output / "site"
    for path, content in files.items():
        location = site / path
        location.parent.mkdir(parents=True, exist_ok=True)
        location.write_bytes(content)
    manifest_path = output / "release-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    candidate = output / "candidate.tar.gz"
    with tarfile.open(candidate, "w:gz") as archive:
        for path in sorted(files):
            archive.add(site / path, arcname="site/" + path, recursive=False)
        archive.add(manifest_path, arcname=manifest_path.name)
    checksum = sha256(candidate.read_bytes())
    (output / "SHA256SUMS").write_text(f"{checksum}  {candidate.name}\n")
    print(f"{release} · {len(files)} verified files · {len(retired)} scoped retirements")
    print(f"SHA-256 {checksum}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--baseline", type=Path, required=True)
    cli.add_argument("--output", type=Path, required=True)
    cli.add_argument("--release", required=True)
    cli.add_argument("--version", choices=BASELINE_PACKAGES, default="8.3.0")
    cli.add_argument("--extra-retired", type=Path)
    args = cli.parse_args()
    package(args.baseline, args.output, args.release, args.version, args.extra_retired)
