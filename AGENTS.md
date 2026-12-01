# ISFD public website

- The canonical repository is `Matschimonk/isfd-festival-platform`. Use a checkout of the verified current `main` when starting new website work. Local feature branches and earlier Codex workspaces are historical unless the release record identifies them.
- Follow [EDITORIAL_STYLE.md](EDITORIAL_STYLE.md) for all public-facing copy and display typography in Italian, German and English.
- Before modifying or deploying the site, read [RELEASE_STATE.md](RELEASE_STATE.md). Identify the live release, its source commit and its package digest. Confirm the live homepage matches the recorded manifest before choosing a baseline. If the records disagree, identify the deployed package before proceeding.
- Preserve the current live release and verify a restorable backup before publication. An earlier checkpoint may only replace a newer release under an explicitly authorized rollback.
- Use the full-media V8 build. Validate its manifest and publish only to the festival document root. Preserve the editorial publishing system, previous checkpoints and any other domains on the Hostinger account.
- Record the actual production commit, release identifier, published checksum, archive location and verification result after deployment. Keep GitHub, the local release checkout and Hostinger aligned.
