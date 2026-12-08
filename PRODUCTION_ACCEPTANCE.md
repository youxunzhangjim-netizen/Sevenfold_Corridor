# Production acceptance — 2026-12-08

Implemented: Tab/touch previous-paper overlay with real prior doors and notes; fifth six-arrangement well/clock wing with two separately gated memory rooms; both letters required at the exit; clickable radio, boots, chime and curtain; local CC0 wooden footstep and bell samples; Blender inn props and normal passes; full-viewport drafting, route traces and expandable field notes. Blender color/normal layers receive a cached Canvas watercolor/ink treatment with original deterministic paper fibers; this is an equivalent compositor treatment, not a claim that the exports use Freestyle or Grease Pencil.

Evidence: 27 deterministic tests include inverse crossings, distinct order-dependent doors, save range validation and a complete movement-only fifth-wing route. scripts/fifth-route.json records that witness; scripts/browser-test.mjs traverses all five wings through real pointer/keyboard input and checks Tab, mobile, audio lifecycle, reload and offline.

All generated models are UV-unwrapped, beveled Principled materials, reproducible with Blender 5.3 --background --python-exit-code 1. Maximum generated mesh triangles: 680. Assets are embedded and no gameplay runtime network requests are required. Hashes, exact external licenses and modifications are in assets_manifest.json, the existing asset manifest and CREDITS.md.

Final visual follow-up: scripts/preview-check.mjs passes hover/focus expansion of the field-note frame, accessible year labels, desktop bilingual screens and the closer mobile camera with no overflow or runtime errors. Full five-wing campaign, offline fallback, typecheck, 27 tests and build passed; visual-only follow-up was checked separately after the full harness.

Run: npm run typecheck; npm test; npm run build; node scripts/verify_all.mjs. Generated images can be regenerated from scripts/blender, then losslessly optimized using scripts/optimize_sprites.py where present; update the recorded hashes after regeneration.

Limits: this is a playable prototype production pass, not a claim of Steam/IGF release certification, independent player testing, locked 60 FPS on all hardware or human editorial approval of new story/translation. Art is stylized procedural Blender construction; no scanned/commissioned hero models or voice-over were added. AI-assisted text/procedural asset provenance is recorded in design/ai-asset-log.md. No deployment performed.

Watercolor follow-up: strict typecheck/build, desktop/mobile bilingual preview, hover/focus note frame, source design/safety audit and all-generated-art-missing offline fallback passed. Original fiber texture and compositor source are registered in assets_manifest.json; no third-party texture attribution is implied.


## Replay records and optional play — 2026-12-08

Five journal records follow five distinct notes, all four distinct period objects, an unhinted wing clear, both fifth-wing letters and completed night rounds. The four objects unlock a separate route: boots in 1999, radio in 1989, chime in 1999, curtain in 1989, then the east exit in 1999. Overlay and extra hints are disabled, but the exact route remains inspectable in the journal. Campaign state and hint count are restored.

Progress uses a versioned, bounded Zod-validated local record (`sevenfold.progress.v1`). Repeated evidence is idempotent; malformed records are retained until explicit recovery. Existing campaign saves migrate without inventing skill achievements. No remote service or new permanent HUD button is introduced. Paired Traditional Chinese/English conditions state the exact predicates. Optional play reuses the existing inn rooms, paper map and period-object sounds.

Checks: deterministic achievement tests cover thresholds, repeats, malformed saves and locked invocation. `scripts/check-achievements.mjs` exercises earning, reload, actual optional controls and a mobile journal. The full verification harness includes this check alongside the existing campaign, assets, offline and safety checks.

Native install validation: `reports/native-clean-validation.json` records an actual npm 10.9.2 clean install with no original node_modules, strict typecheck, 32 tests and production build. Fresh lock generation adds 26 missing platform records; every existing package entry and version is unchanged. Generation-only overrides were removed before installation and are not shipped. The complete five-wing browser campaign passed; after adding an immediate campaign snapshot save at night-round entry, focused unlock/route/restore and fallback checks passed again.
