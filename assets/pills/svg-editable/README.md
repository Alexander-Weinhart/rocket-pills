Color-editable SVG pill templates live here.

Goals:
- Keep shapes simple, clean, and easy to recolor from code.
- Replace medication-specific solid-dose art with a neutral FDA-style shape catalog.
- Keep the solids free of text and imprint so the program can overlay identification later.
- Preserve non-solid dosage-form assets separately for bottles, tubes, patches, and devices.

Conventions:
- `--pill-base` controls the main body color.
- `--pill-accent` controls the secondary face, seam, or bevel.
- `--pill-edge` controls thin outline/shadow strokes.
- `--label-base` controls package or bottle labels.
- `--liquid-fill` controls liquid medicines.
- `--device-base` controls injection-device bodies.
- `--foil-base` controls blister foil or sachet surfaces.

Recommended flow:
1. Use RxNorm/openFDA to normalize the medication name.
2. Resolve one or more candidate NDCs.
3. Query DailyMed imprint data for shape, color, size, score, and imprint.
4. Map DailyMed shape/color into one of these templates and overlay the imprint text.

Current free data source for pill markings:
- DailyMed `v1 /ndc/{ndc}/imprintdata.json`
- Helper script: `scripts/fetch-pill-markings.sh`

Notes:
- The old NIH RxImage API was shut down on December 31, 2021, so this project should not depend on it for fresh integrations.
- These files are intentionally hand-editable and ASCII-only so they are comfortable to tweak during the GUI redesign.
- The solid-dose shape library is aligned to FDA SPL shape terminology and FDA SPL color terminology. See `research-notes.md`.

FDA SPL shape assets:
- `BULLET`: `shape-bullet.svg`
- `CAPSULE`: `shape-capsule.svg`
- `CLOVER`: `shape-clover.svg`
- `DIAMOND`: `shape-diamond.svg`
- `DOUBLE CIRCLE`: `shape-double-circle.svg`
- `FREEFORM`: `shape-freeform.svg`
- `GEAR`: `shape-gear.svg`
- `HEPTAGON`: `shape-heptagon.svg`
- `HEXAGON`: `shape-hexagon.svg`
- `OCTAGON`: `shape-octagon.svg`
- `OVAL`: `shape-oval.svg`
- `PENTAGON`: `shape-pentagon.svg`
- `RECTANGLE`: `shape-rectangle.svg`
- `ROUND`: `shape-round.svg`
- `SEMI-CIRCLE` (`Halved Round`): `shape-semicircle.svg`
- `SQUARE`: `shape-square.svg`
- `TEAR`: `shape-tear.svg`
- `TRAPEZOID`: `shape-trapezoid.svg`
- `TRIANGLE`: `shape-triangle.svg`

FDA SPL acceptable pill colors:
- `BLACK`, `BLUE`, `BROWN`, `GRAY`, `GREEN`, `ORANGE`, `PINK`, `PURPLE`, `RED`, `TURQUOISE`, `WHITE`, `YELLOW`

Non-solid form assets still available:
- `oral-film.svg`
- `solution-bottle.svg`
- `suspension-bottle.svg`
- `syrup-bottle.svg`
- `drops-bottle.svg`
- `powder-pile.svg`
- `ointment-tube.svg`
- `cream-tube.svg`
- `gel-tube.svg`
- `patch-rounded.svg`
- `injection-autoinjector.svg`
- `injection-prefilled-syringe.svg`
- `injection-vial.svg`
- `pen-injector.svg`
- `spray-bottle.svg`
- `generic-medication.svg`
