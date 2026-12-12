# FBC 9th Edition — Wind Load Conformance & Confirmations

_Written for: the WindLoad Solutions team and future sessions verifying FBC conformance._

**Last verified:** 2026-12-12
**Code edition:** 2026 Florida Building Code, **Building, Ninth Edition (FLBC)** — ICC Digital Codes, Version Jul 2026.
**Scope of this document:** the HVHZ county wind speeds that the FBC pins (Miami-Dade, Broward), how our engines use them, and what has / has not been verified against the code text.

---

## 1. The governing section — FBC §1620.2

Chapter 16 (Structural Design) → **Section 1620 — High-Velocity Hurricane Zones — Wind Loads.**

- **§1620.1** — Buildings and structures shall be designed to meet ASCE 7 Chapters 26–31.
- **§1620.2** — "Wind velocity (3-second gust) used in structural calculations shall be as follows:"
- **§1620.3** — All buildings/structures are Exposure Category C unless Exposure D applies (ASCE 7 §26.7).
- **§1620.4** — Roof live loads are not taken simultaneously with wind.

The HVHZ is **Miami-Dade and Broward counties only.** FBC assigns a single wind speed per risk category (it does not interpolate ASCE contours inside the HVHZ).

### §1620.2 wind speeds (3-second gust, mph)

| Risk Category | Miami-Dade | Broward |
|---|---|---|
| I   | 165 | 156 |
| II  | 175 | 170 |
| III | 186 | 180 |
| IV  | 195 | 185 |

Source of record: ICC Digital Codes, 2026 FLBC Building Ninth Edition, Chapter 16, §1620.2.
Corroboration for Cat II: Miami-Dade County Building Official memo (Jan 26, 2024) — "Based on ASCE 7-22… 175 mph (3-second gust)."

> Note: the Miami-Dade Cat III value is **186** per §1620.2. The older 2012 FBC wind flyer showed 185 — that is stale. **Do not "correct" 186 down to 185.**

---

## 2. How our platform conforms

### Paid calculator engine — CONFORMS (verified by running it)
- `webapp/velocity_finder_core.py` and `backend/velocity_finder_core.py` (in sync) hold a
  `FBC_WIND_SPEEDS` table that is a **Tier 1 "legal requirement" override** — it beats the
  ASCE/CSV contour lookup for Miami-Dade and Broward.
- Ran the live engine on 2026-12-12 for Miami-Dade ZIPs (33130, 33176, 33139) and Broward ZIPs
  (33301, 33060, 33311), risk categories I–IV. **Every value matched §1620.2 exactly**, data
  source `fbc_county_requirements`.
- `webapp/usps_zip_codes.csv` carries the same 8 numbers for those county ZIPs, so ZIP lookups agree.
- Results are labeled "Florida Building Code, 9th Edition (Legal Requirement)."

### Free JS calculator — FIXED 2026-12-12
- `js/velocity-finder/curated-locations.js` (single value per location, Risk Cat II) had two errors:
  - **Broward `local: 156`** — that is the Cat I number; corrected to **170** (§1620.2 Cat II).
  - **Palm Beach labeled HVHZ** — Palm Beach is **not** an HVHZ county; relabeled as a
    wind-borne debris region (impact-resistant openings still required).
- Shipped live: `windloadsolutions001` repo, `main`, commit `f6375fd` (pushed 2026-12-12).
- Root monorepo copy synced: commit `9e09a95` on branch `deploy/pod-footer`.

---

## 3. Scope boundaries — what §1620 does and does NOT cover

- §1620 covers **Miami-Dade and Broward only.** These are the two HVHZ counties.
- **Collier County** (engine uses 151/170/180/190) is a **separate basis**, not §1620. Not yet
  verified to its own source (Collier local wind-speed maps / local amendment).
- **Monroe / the Keys** rides the ASCE-derived CSV (170/180/200/200), not §1620.
- So only the Miami-Dade + Broward numbers are source-verified to the FBC text today.

---

## 4. Open follow-ups (not yet verified)

- [ ] **§1620.3 Exposure C** — confirm the engine defaults HVHZ projects to Exposure C (unless D),
  and that the UI/report reflect it.
- [ ] **Wind-borne debris / impact trigger** — confirm our impact-glazing logic matches the FBC
  trigger (within 1 mi of coast where Vult ≥ 130/140 mph, etc.).
- [ ] **FBC Residential (FBCR) R301** — if we serve 1–2 family dwellings, confirm the residential
  HVHZ wind speeds match these values.
- [ ] **Collier + Monroe** — verify to their own sources, or document the basis.
- [ ] **Risk Cat III vs IV** — confirm the distinct 186 vs 195 (and 180 vs 185) flow all the way
  into the generated report, not collapsed to one value.

---

## 5. Reference material on disk

- `ASCE 7-22/` (top-level folder) — ASCE 7-22 maps (Figure 26.5-1A–D), chapter scans, worksheets.
- `ASCE 7-22/ASCE-7-22_Wind_Loads_Fact_Sheet.pdf` and `ASCE 7-22/FBC 2010 flyer_wind_january2012.pdf`.
- ICC Digital Codes (live): 2026 FLBC Building Ninth Edition, Chapter 16, §1609 (maps) and §1620 (HVHZ).
