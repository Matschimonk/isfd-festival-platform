import fcntl
import hashlib
import json
import os
import re
import shutil
import sys
import tarfile
import tempfile
from pathlib import Path, PurePosixPath

origin = "https://italyshortfilmdays2027.rawdrivers.org"
base = Path.home() / "domains" / "italyshortfilmdays2027.rawdrivers.org"
root = base / "public_html"
parent = (Path.home() / "domains/rawdrivers.org/public_html").resolve(strict=True)
release_dir, checksum, previous, release = sys.argv[1:]
assert root == root.resolve(strict=True) and not root.samefile(parent)
assert root not in parent.parents and parent not in root.parents
assert re.fullmatch(r"[a-zA-Z0-9._-]+", release_dir) and release_dir.startswith(".isfd-")
assert re.fullmatch(r"[a-zA-Z0-9._-]+", release)
package = base / release_dir / "candidate.tar.gz"
digest = lambda data: hashlib.sha256(data).hexdigest()
marker = root / "isfd-deploy-target.txt"
assert not marker.is_symlink() and re.fullmatch(r"isfd-2027-[a-f0-9]{32}", marker.read_text().strip())
assert not (parent / marker.name).exists()
access = (root / ".htaccess").read_bytes()
assert b"noindex" in access and not re.search(rb"(?im)^\s*(?:AuthType|Require)\s", access)
assert digest(package.read_bytes()) == checksum

def target(name):
    p = PurePosixPath(name)
    assert str(p) == name and not p.is_absolute() and ".." not in p.parts
    assert p.parts[0] in {"index.html", "sitemap.xml", "assets", "images", "media",
                           "v61-media", "presentation-media", "en", "it", "de"}
    for ancestor in [p, *p.parents]:
        assert not (root / ancestor).is_symlink()
    return root / p

def install(source, path):
    path.parent.mkdir(mode=0o755, parents=True, exist_ok=True)
    fd, pending = tempfile.mkstemp(prefix=".isfd-install-", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as file:
            shutil.copyfileobj(source, file)
        os.chmod(pending, 0o644)
        os.replace(pending, path)
    finally:
        if os.path.exists(pending):
            os.unlink(pending)

with (base / ".isfd-release.lock").open("a") as lock, tarfile.open(package) as candidate:
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    assert digest((root / "index.html").read_bytes()) == previous
    data = json.load(candidate.extractfile("release-manifest.json"))
    assert data["release"] == release and data["origin"] == origin
    assert data["documentRoot"] == str(root)
    paths = data["files"]
    assert "index.html" in paths and len(paths) > 400
    retired = data.get("retiredFiles", {})
    assert not paths.keys() & retired.keys()
    for name, info in paths.items():
        p = target(name)
        member = candidate.getmember("site/" + name)
        assert member.isfile() and (not p.exists() or p.is_file())
        assert digest(candidate.extractfile(member).read()) == info["sha256"]
    for name, expected in retired.items():
        p = target(name)
        assert p.is_file() and digest(p.read_bytes()) == expected

    backup = Path(tempfile.mkdtemp(prefix=".isfd-before-" + release + "-", dir=base))
    recovery = backup / "festival.tar.gz"
    managed = ("index.html", "sitemap.xml", "assets", "images", "it", "de", "en", "media",
               "v61-media", "director-media", "presentation-media", ".htaccess", "isfd-deploy-target.txt")
    with tarfile.open(recovery, "w:gz") as archive:
        for name in managed:
            p = root / name
            if p.exists():
                assert not p.is_symlink()
                archive.add(p, arcname=name)
    checkpoint = digest(recovery.read_bytes())
    with tarfile.open(recovery) as archive:
        assert digest(archive.extractfile("index.html").read()) == previous
        assert archive.extractfile(".htaccess").read() == access
    (backup / "festival.tar.gz.sha256").write_text(checkpoint + "  festival.tar.gz\n")
    (backup / "new-files.json").write_text(json.dumps([p for p in paths if not target(p).exists()]) + "\n")
    print("Recoverable pre-deployment backup", backup, flush=True)

    completed = []
    try:
        for name in sorted(paths, key=lambda p: (p == "index.html", p.endswith(".html"), p)):
            path = target(name)
            install(candidate.extractfile("site/" + name), path)
            completed.append(name)
        for name in retired:
            target(name).unlink()
            completed.append(name)
        for name, info in paths.items():
            assert digest(target(name).read_bytes()) == info["sha256"], name
        assert (root / ".htaccess").read_bytes() == access
    except Exception:
        with tarfile.open(recovery) as archive:
            members = set(archive.getnames())
            for name in reversed(completed):
                path = target(name)
                if name in members:
                    install(archive.extractfile(name), path)
                elif path.exists():
                    path.unlink()
        raise
    print("Installed and verified", len(paths), "files for", release)
