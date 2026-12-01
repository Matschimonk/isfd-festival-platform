# ISFD release state

| Field | Current value |
|---|---|
| Repository | [Matschimonk/isfd-festival-platform](https://github.com/Matschimonk/isfd-festival-platform) |
| Live target | [Festival development website](https://italyshortfilmdays2027.rawdrivers.org/) |
| Production version | V8.4.0 |
| Deployed | 1 December 2026 |
| Source commit | `b0ee3207b6ffdd0c0229e1392d20024662fff5d5` on `main` |
| Release identifier | `ISFD-V84-20261201-b0ee3207b6ff` |
| Deployment package SHA-256 | `04cdf4d04d6d7c2c19c984641b24b76b251278baa5f6ad41fc3f0cb4b91b4a44` |
| Live homepage SHA-256 | `e1a6ac2847353ce90134d67e710d5d27b47440069abc502fa0e6503d35f79457` |
| Source directory | Canonical GitHub checkout. The local deployment checkout is `work/releases/isfd-v8-recovery/checkout` under the ISFD workspace. |
| Manifest and package | Local sibling directory `ISFD-V84-20261201-b0ee3207b6ff/`. Hostinger private staging directory `.isfd-v84-20261201-b0ee3207b6ff/`. |

Hostinger verified all 448 installed files. The live English and German homepages, RIVISTA, Italian Programme, My Festival, TaxiDrivers Exhibition, Afterparty, hero video and client assets matched the manifest over HTTPS.

V8.4 includes the compact mobile Silver Glass menu, touch previews, native swipe rails, Back restoration for film and event links, and the editorial typography update in all three languages. Desktop and mobile Chromium checks covered the two-line hero, provisional date treatment and RIVISTA masthead. The five festival dates remain provisional pending cinema confirmation.

## Build and deployment

1. Use a clean checkout of the intended source commit and run `npm ci` on Node.js 22 or newer. Populate `.release-media/` from the verified release's `site/v61-media/` files. The build compares these files with the pinned media inventory.
2. Run `VITE_ISFD_V8_MEDIA_REVIEW=1 VITE_ISFD_V8_PHOTO_REVIEW=1 npm run build` with preview indexing. For V8.4.0, use `python3 scripts/package-v83.py --version 8.4.0 --baseline <v83-release-directory> --output <new-release-directory> --release <release-id>`. Keep the candidate, checksum and manifest together.
3. On the verified festival SSH account, stage the package in a private `.isfd-…` directory alongside `public_html`. Run `python3 - <private-stage-name> <package-sha256> <current-homepage-sha256> <release-id> < scripts/install-hostinger-release.py` over SSH with the pinned host key and deployment identity. The installer checks the destination, saves a backup, installs the manifest paths and verifies the installed hashes.
4. Compare the public homepage, a localized programme page and the hero media with the release manifest. Record the effective source commit and backup location in this file. Keep the package and its manifest outside the web root.

## Recovery

- **V8.3.0** remains on `codex/isfd-v8.3-release` at `5838ca56fa567fe9caa1a1b4e680fa53574b3076`. The candidate is in the local sibling directory `ISFD-V83-20261201-5838ca56fa56/` and in Hostinger's private `.isfd-v83-20261201-5838ca56fa56/`. Its verified SHA-256 is `b5d28e04ee689d0059fdc4a181d095e22385f4f0bce92ecfff780fa4ab085b2f`.
- **Pre-V8.4 Hostinger backup** is `.isfd-before-ISFD-V84-20261201-b0ee3207b6ff-4uvd4vmu/`. The installer verified its V8.3 homepage and access configuration. The archive passed its SHA-256 check after deployment.
- **V8.1.0** remains on `codex/isfd-v8.1-verified` at `b6c3e2a2b52e5892bace822f9dba2def1269e542`. The frozen package stays in the Phase 3 Codex workspace under `work/v81-release/` and in Hostinger's private `.isfd-v81-20261124-68e4ff61048e`. Its SHA-256 is `f47938e3e8c0fe25fe2ad22c816ac0546639030fee2bd2e7c12ea3eff095af8d`. The verified pre-V8.3 Hostinger backup is `.isfd-before-ISFD-V83-20261201-5838ca56fa56-2spyvfl8`.

For an authorized rollback, validate the chosen package checksum, verify the current homepage hash and use the same scoped installer. Keep the previous-release archive, checksum and `new-files.json` for recovering the exact prior file set. Quarantine only known release-added paths after comparing them with the current release manifest. Preserve the festival access configuration and other sites.
