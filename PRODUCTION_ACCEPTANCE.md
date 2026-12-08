# Production acceptance — 2026-12-08

Implemented: Tab/touch previous-paper overlay with real prior doors and notes; fifth six-arrangement well/clock wing with two separately gated memory rooms; both letters required at the exit; clickable radio, boots, chime and curtain; local CC0 wooden footstep and bell samples; Blender inn props and normal passes; full-viewport drafting, route traces and expandable field notes. Blender color/normal layers receive a cached Canvas watercolor/ink treatment with original deterministic paper fibers; this is an equivalent compositor treatment, not a claim that the exports use Freestyle or Grease Pencil.

Evidence: 27 deterministic tests include inverse crossings, distinct order-dependent doors, save range validation and a complete movement-only fifth-wing route. scripts/fifth-route.json records that witness; scripts/browser-test.mjs traverses all five wings through real pointer/keyboard input and checks Tab, mobile, audio lifecycle, reload and offline.

All generated models are UV-unwrapped, beveled Principled materials, reproducible with Blender 5.3 --background --python-exit-code 1. Maximum generated mesh triangles: 680. Assets are embedded and no gameplay runtime network requests are required. Hashes, exact external licenses and modifications are in assets_manifest.json, the existing asset manifest and CREDITS.md.

Final visual follow-up: scripts/preview-check.mjs passes hover/focus expansion of the field-note frame, accessible year labels, desktop bilingual screens and the closer mobile camera with no overflow or runtime errors. Full five-wing campaign, offline fallback, typecheck, 27 tests and build passed; visual-only follow-up was checked separately after the full harness.

Run: npm run typecheck; npm test; npm run build; node scripts/verify_all.mjs. Generated images can be regenerated from scripts/blender, then losslessly optimized using scripts/optimize_sprites.py where present; update the recorded hashes after regeneration.

Limits: this is a playable prototype production pass, not a claim of Steam/IGF release certification, independent player testing, locked 60 FPS on all hardware or human editorial approval of new story/translation. Art is stylized procedural Blender construction; no scanned/commissioned hero models or voice-over were added. AI-assisted text/procedural asset provenance is recorded in design/ai-asset-log.md. No deployment performed.

Watercolor follow-up: strict typecheck/build, desktop/mobile bilingual preview, hover/focus note frame, source design/safety audit and all-generated-art-missing offline fallback passed. Original fiber texture and compositor source are registered in assets_manifest.json; no third-party texture attribution is implied.
