# ISFD Partnership Studio

A private production extension of the existing ISFD project. This module has no imports into the public festival application and never invokes its build or publisher. It reuses the established ISFD typography and the existing RAW DRIVERS owner session.

The repository is public. Keep canonical partnership copy, negotiations, original presentations, photographs and generated outputs outside Git. Code and workflow documentation live here; the private registry and release payload live in the protected workspace archive. Do not copy private source into `public/`, `src/`, `dist/` or a GitHub artifact.

## Canonical sources

The private directory contains `studio.json`, `festival.json`, `sources.json`, seven `partners/*.json`, `locales/peugeot-it.json`, `media.json`, unchanged `originals/`, extracted V5 appendices and optimised `media/`. Shared festival modules are referenced by ID. Both review formats, curated exports and the designer copy resolve those references at build time.

The original V0.1 is immutable. New versions use a different filename. The V5 presentations are retained, never overwritten. The media register deduplicates exact file hashes, records aliases and preserves original dimensions, credit evidence, permission status and OOXML crop metadata. A missing credit or original is unknown, not invented.

## Build

Run the Python scripts with the bundled runtime resolved by Codex workspace dependencies. Pillow is required for recovery and python-docx for the handoff; the main builder uses only the standard library.

```sh
python scripts/recover_media.py --source-root /path/to/original/archive --private-dir /private/studio-source
python scripts/build.py --data /private/studio-source/studio.json --output /private/studio-release
python scripts/handoff.py --data /private/studio-source/studio.json --output /private/studio-release
```

Run `tests/browser.mjs <release> <qa>` with `ISFD_PLAYWRIGHT_MODULE` pointing to the bundled Playwright module. It checks offline operation, all masters, navigation, bilingual Peugeot, media search, review-note export, mobile overflow and separation of internal information. It generates the eight visual reference PDFs and all slide screenshots. Render and inspect the DOCX with the bundled documents renderer. Read `docs/INDESIGN_IMPORT.md` for the designer-side workflow.

Run `scripts/finalize.py` after visual QA to create the font-free designer ZIP, source archive, manifest and deployment archive. The generated self-contained Studio is private: downloading it transfers the internal working content to a local file.

## Incremental editorial updates

ChatGPT can supply one complete changed JSON document instead of rebuilding the project. An update file has `sourceVersion`, `newVersion`, `summary` and `documents`, each containing `file`, `expectedSha256` and `content`. `apply_update.py --data <studio.json> --update <update.json>` checks the version and hashes, validates a staged registry, saves private before-copies and then replaces only those documents. Originals and media are outside the update allowlist. Editorial updates cannot change partner identity or approval status.

Review notes downloaded from the UI are proposals for reconciliation. They do not update a server, approve a concept or create shared team feedback. The feedback schema reserves author, partner, slide, version and resolution fields for a later collaboration workflow.

## Hosting and access

Only `hosting/index.php` and `hosting/.htaccess` belong in `workspace.rawdrivers.org/public_html/isfd/2027/partnerships/`. The gateway accepts the existing workspace owner session with its current eight-hour idle window. It does not accept shared-project access. All source, images, HTML, PDFs, original files and ZIPs remain under a sibling private `isfd-partnership-studio/` directory, outside the document root. Every download passes the same authentication and a manifest allowlist. Private responses are not cached or indexed.

The scoped installer verifies the recorded full-media V8.4 release without writing to it, checks the workspace root, rehearses restoration of its backup, validates every payload hash and switches the private pointer atomically. It preserves the editorial publishing system, all checkpoints, workspace project data and sibling domains. Its rollback instructions restore only the Studio gateway and private pointer; they never replace the festival release.

## Approval and rights

The foundation is a private review draft. Current facts, historical facts, plans, team reports and creative proposals are labelled separately. The date qualifier stays beside 15–19 June 2027. Curated exports use an explicit field allowlist and exclude internal negotiations and contribution alternatives. Creative approval, commercial approval and external image clearance remain distinct. No external publication or agreement is implied by a rendered deck.

The local RAW Type Foundry contains DIN and Sans review builds. They are reserved integration tokens until approved release and licence evidence exist. The established Barlow Condensed and Inter review fonts have SIL OFL notices; the designer package contains no font binaries. No native INDD or IDML success is claimed without opening and validating it in InDesign.
