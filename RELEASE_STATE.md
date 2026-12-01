# ISFD release state

| Field | Current value |
|---|---|
| Repository | [Matschimonk/isfd-festival-platform](https://github.com/Matschimonk/isfd-festival-platform) |
| Live target | [Festival development website](https://italyshortfilmdays2027.rawdrivers.org/) |
| Production version | V8.3.0 |
| Deployed | 1 December 2026 |
| Source commit | `5838ca56fa567fe9caa1a1b4e680fa53574b3076` |
| Release identifier | `ISFD-V83-20261201-5838ca56fa56` |
| Release ref | `codex/isfd-v8.3-release`, with the exact source commit also on `main` |
| Deployment package SHA-256 | `b5d28e04ee689d0059fdc4a181d095e22385f4f0bce92ecfff780fa4ab085b2f` |
| Source directory | Canonical GitHub checkout. The local deployment checkout is `work/releases/isfd-v8-recovery/checkout` under the ISFD workspace. |
| Manifest and package | Local sibling directory `ISFD-V83-20261201-5838ca56fa56/`. Hostinger private staging directory `.isfd-v83-20261201-5838ca56fa56/`. |

Hostinger verified all 448 installed files. The live homepage, Programme, My Festival, Partners, exhibition, Afterparty, hero video and entry bundles matched the manifest over HTTPS. The retired English brunch aliases and standalone press page no longer serve the old content. The five festival dates remain provisional pending cinema confirmation.

## Build and deployment

1. Use a clean checkout of the intended source commit and run `npm ci`. Verify the SHA-256 of the frozen V8.1 candidate in the Phase 3 workspace. Use its `site/v61-media/` files to populate `.release-media/`. The build verifies those files against the pinned media inventory.
2. Run `VITE_ISFD_V8_MEDIA_REVIEW=1 VITE_ISFD_V8_PHOTO_REVIEW=1 npm run build` on Node.js 22 or newer. Keep the development site on preview indexing. Run `python3 scripts/package-v83.py --baseline <v81-release-directory> --output <new-release-directory> --release <release-id>`. Keep the resulting candidate, checksum and manifest together.
3. On the verified festival SSH account, stage the candidate in a private `.isfd-…` directory alongside `public_html`. Run `python3 - <private-stage-name> <package-sha256> <current-homepage-sha256> <release-id> < scripts/install-hostinger-release.py` over SSH with the existing pinned host key and deployment identity. The installer checks the destination, saves a backup, installs the manifest paths and verifies the installed hashes.
4. Compare the public homepage, a localized programme page and the hero media with the release manifest. Record the effective source commit and backup location in this file. Keep the package and its manifest outside the web root.

## Recovery

The verified V8.1 source is on `codex/isfd-v8.1-verified` at `b6c3e2a2b52e5892bace822f9dba2def1269e542`. The frozen package stays in the Phase 3 Codex workspace under `work/v81-release/` and in the private Hostinger checkpoint `.isfd-v81-20261124-68e4ff61048e`. Its SHA-256 is `f47938e3e8c0fe25fe2ad22c816ac0546639030fee2bd2e7c12ea3eff095af8d`.

The verified backup taken immediately before V8.3 is `.isfd-before-ISFD-V83-20261201-5838ca56fa56-2spyvfl8` on Hostinger. For an authorized rollback, validate the chosen package checksum, verify the current homepage hash and use the same scoped installer. Keep the installer’s private previous-release archive, checksum and `new-files.json` for recovering the exact prior file set. Quarantine only known release-added paths after comparing them with the current release manifest. Preserve the festival access configuration and other sites.
