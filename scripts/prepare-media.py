"""Stage the exact archive-backed media members from the verified V6.2 ZIP."""

import hashlib
import json
import os
from pathlib import Path
import re
import sys
import tempfile
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "release/v62.media.v1.json"
DESTINATION = ROOT / ".release-media"


def prepare(archive):
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    with archive.open("rb") as source:
        digest = hashlib.sha256()
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
        if digest.hexdigest() != manifest["archive"]["sha256"]:
            raise ValueError("Archive SHA-256 differs from the approved V6.2 input")
        with ZipFile(source) as zipped, tempfile.TemporaryDirectory(dir=ROOT, prefix=".media-stage-") as scratch:
            if DESTINATION.is_symlink() or (DESTINATION.exists() and not DESTINATION.is_dir()):
                raise ValueError("Media staging path must be a real directory")
            staged = []
            for entry in manifest["assets"]:
                if entry["input"] != "archive":
                    continue
                path = entry["hostingerPath"][1:]
                if not re.fullmatch(r"v61-media/[a-zA-Z0-9_-]+\.(webp|mp4)", path):
                    raise ValueError(f"Unexpected archive media path: {path}")
                name = path.rsplit("/", 1)[1]
                member = zipped.getinfo(path)
                if member.file_size != entry["bytes"]:
                    raise ValueError(f"Media size mismatch: {path}")
                data = zipped.read(member)
                if hashlib.sha256(data).hexdigest() != entry["sha256"]:
                    raise ValueError(f"Media hash mismatch: {path}")
                (Path(scratch) / name).write_bytes(data)
                staged.append(name)
            DESTINATION.mkdir(exist_ok=True)
            for name in staged:
                os.replace(Path(scratch) / name, DESTINATION / name)
    print(f"Staged {len(staged)} verified V6.2 derivatives in .release-media/")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: npm run media:prepare -- /path/to/ISFD-V6.2-production.zip")
    try:
        prepare(Path(sys.argv[1]))
    except (OSError, ValueError, KeyError) as error:
        sys.exit(str(error))
