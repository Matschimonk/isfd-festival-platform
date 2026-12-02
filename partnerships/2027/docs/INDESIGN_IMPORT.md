# InDesign import procedure

The foundation provides editable copy, structured decks, linked original images and visual references. No local InDesign installation or ISFD native template was found. The JSX has not been executed in InDesign; no validated INDD or IDML is supplied.

1. Extract the complete designer package. Keep `assembly.jsx`, `content.jsxinc`, `decks.json`, `specifications.json` and `links/` together.
2. In InDesign, open Window → Utilities → Scripts, reveal the User scripts folder and copy `assembly.jsx` and `content.jsxinc` there together. Keep the `links/` folder beside them, or run the script directly from the extracted package using the Scripts panel. Choose a deck identifier when prompted.
3. Use Barlow Condensed ExtraBold and Inter Regular if available under their SIL Open Font Licences, or choose an approved local substitute. No font binaries are included. RAWDRIVERS DIN/Sans are future tokens; do not use experimental builds.
4. The script creates an editable 960 × 540 pt document, a parent spread, paragraph styles, character styles, object styles and RGB swatches. It places full-resolution linked originals. It is an assembly starting point: adjust headline positions, text frames, typography and crop composition against the visual reference PDF. Check every frame for overset text.
5. If scripting is unavailable, create a 16:9 document with 40 pt margins, twelve columns and 16 pt gutters. Place `editorial-copy.docx` with Show Import Options, mapping Heading 1, Heading 2 and Normal to your publication styles. Use `slide-copy.csv` or `decks.json` for the slide boundaries and `links/` for full-resolution media. Place the supplied vector logo PDFs or SVG derivatives when their permissions are confirmed.
6. Confirm all credits, image permissions, provisional dates, proposed terms and partner approvals. Existing V8 media clearance is scoped to the festival website and is not assumed to license partner campaigns.
7. Save your editable INDD. If needed, export IDML and reopen it in InDesign to verify text, links, styles and cropping. Export the final PDF only after designer and editorial review. Keep full-resolution linked assets in the packaged project; do not include font files without a suitable licence.

The slide PDFs are generated from the same curated HTML sources as the Studio. The masters, internal alternatives and negotiation notes do not appear in those outward-facing review selections. Their review status remains proposed and unapproved.
