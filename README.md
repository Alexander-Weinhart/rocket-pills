# Pill Counter (GTK4 + JavaScript)

A local GTK4 desktop app for tracking medication inventory, dosing schedules, refill timing, reminder workflows, and pill appearance.

## License

This project is licensed under `PolyForm-Noncommercial-1.0.0`. People may use, modify, and redistribute it for noncommercial purposes, but commercial use, commercial redistribution, and commercial modification are not allowed under this license. See [LICENSE](/home/citadel/rocket-pills/LICENSE).

## Features

- Guided setup flow:
  - Define shared dose times
  - Add pharmacies
  - Assign medications to times and pharmacies
  - Review or customize pill avatars
  - Enter starting pill counts
  - Configure per-medication reminder timing
- Medication records:
  - Name, dosage, form, modifier, and Schedule II flag
  - PRN or scheduled usage
  - Every-day or every-N-days cadence
  - Multiple doses per day with pills-per-dose values
  - On-hand quantity and computed days of supply
  - Per-medication pharmacy assignment
- Pharmacy management:
  - Multiple pharmacies
  - Delivery vs pickup mode
  - Default lead times for standard medications
  - Separate default lead times for Schedule II medications
- Inventory and runout tracking:
  - Running pill totals
  - Days-until-runout estimates
  - Supply tracking modes for medications with count-based or unit-style inventory
  - Manual pill-count adjustments
  - Refill receive/unpack flows that can apply inventory changes
  - Automatic dose-progression support persisted with each medication
- Reminder system:
  - Upcoming reminder list on the dashboard
  - Reminder stages for count verification, prescription readiness, refill ordering, pickup or delivery tracking, and unpack/count confirmation
  - Per-medication reminder timing controls in days before runout
  - Delivery-aware reminder wording
  - Dismissed reminder persistence
  - Reminder history with undo for checked-off items
- Dashboard and navigation:
  - Dedicated setup, dashboard, medications, change-pill-totals, and history screens
  - Summary cards for total pills on hand, earliest runout, and upcoming reminder count
  - Risk list highlighting medications that need attention soon
- Medication lookup:
  - Local text prediction from a SQLite-backed medication-name dictionary
  - Search against RxNorm and openFDA
  - Apply lookup results into medication records
  - Schedule II detection and enrichment from API results
- Pill avatar system:
  - Manual avatar customization for shape, colors, cutting lines, imprint text, and front/back variants where relevant
  - API-assisted avatar candidate matching using RxNorm and DailyMed
  - Cached avatar candidates stored with medications for later reuse
  - Editable SVG source assets in `assets/pills/svg-editable/`
- Security and privacy:
  - Fully local data model
  - Optional password protection for startup access
  - Encrypted persisted app state when password protection is enabled
  - Auth secrets stored in the desktop keyring when available
- Desktop integration:
  - GTK4 desktop UI
  - Optional tray helper for reopening or quitting the app from the system tray
  - Local bundled font configuration for consistent rendering

## Build (Meson)

```bash
meson setup builddir
ninja -C builddir
```

Optional checks:

```bash
ninja -C builddir check
```

## Build (make)

```bash
make build
make check
```

Run:

```bash
gjs app.js
```

If you are in a headless session, GTK needs a display server. On a Linux desktop, run it normally from your session. In headless CI or SSH, use a virtual display:

```bash
xvfb-run -a gjs app.js
```

Install with Meson:

```bash
meson setup builddir
meson install -C builddir
```

Install with make:

```bash
make install
```

## Storage

The app prefers SQLite-backed local storage in the working directory:

- `rocket-pills.sqlite3`: primary current app database
- `harpoon-pills.sqlite3`: legacy database fallback read path
- `medications.json`: legacy non-SQLite fallback if `sqlite3` is unavailable

Password configuration metadata lives under the user config directory, and password-related secrets are stored in the desktop keyring when available.

## Linux Dependencies

Required to run locally:

- `gjs`
- GTK 4 with GObject Introspection
- `libsoup-3.0` introspection bindings
- `sqlite3`

Helpful for development:

- `meson`
- `ninja`
- `node` for `node --check`
- `glib-compile-resources`

## Local Medication Name Dictionary (for text prediction)

Autocomplete/prediction uses a local `medication_names.txt` file in the project root.

Build it from the live openFDA NDC bulk API (brand + generic names):

```bash
./scripts/build-medication-names.sh
```

Optional custom output path:

```bash
./scripts/build-medication-names.sh /path/to/medication_names.txt
```

The script prints:
- API export date
- API-reported total NDC records
- per-partition download/extract progress
- final unique medication-name count

## Pill Markings API Research

For pill-avatar generation, the current free markings source should be DailyMed, not the retired RxImage service.

- DailyMed `v1 /ndc/{ndc}/imprintdata.json` returns imprint, color, shape, size, score, and coating metadata for a specific NDC.
- DailyMed `v1 /drugname/{name}/human/rxonly/spls.json` can be used to find SPL set IDs for a drug name.
- DailyMed `v2 /spls/{SETID}/ndcs.json` can then expand a set ID into NDCs.

The helper script below normalizes that chain into one JSON output:

```bash
./scripts/fetch-pill-markings.sh --drug-name "adderall xr"
```

Direct NDC lookup is also supported:

```bash
./scripts/fetch-pill-markings.sh --ndc 50580-519-08
```

Editable pill SVG templates live in `assets/pills/svg-editable/`.
