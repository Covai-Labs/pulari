# Open Validation Issues

Items we have identified but cannot resolve automatically yet. Track progress here before promoting any candidate dates into [references.json](references.json).

## 1. Unresolved Official Source Conflict

- **`gazette-2026-08-19` (2026 Aavani):**
  - The [19 August 2026 Tamil Nadu Gazette](https://www.stationeryprinting.tn.gov.in/gazette/2026/33_II_2_2026.pdf) prints **Aavani 2** (implying an 18 August start).
  - The [IMD 2026–27 regional calendar](https://packolkata.imd.gov.in/panchang/en/regional-calendars) and solar ingress (~07:59 IST on 17 August, well before sunset) give **Aavani 3**.
  - **Needed:** Confirm whether the Gazette date was a printing/editorial convention difference or a typesetting error. No override is applied in `packages/core/data/months.json`.

## 2. Near-Sunset Boundaries to Verify (±300s, 1900–2100)

These 13 boundaries are sensitive to small differences in ayanamsa, ephemeris, refraction, or elevation. Full timestamps are in [REPORT.md](REPORT.md).

### Post-1957 (Rashtriya Panchang era — 4 boundaries)
- [ ] **1967 Thai** (`1968-01-15`) — margin **+1s** (highest priority). Check Saka 1889 (1967–68) Rashtriya Panchang / TN Gazette + DE441 ephemeris.
- [ ] **2000 Maasi** (`2001-02-13`) — margin **+6s** (highest priority). Check Saka 1922 (2000–01) Rashtriya Panchang / TN Gazette + DE441 ephemeris.
- [ ] **1957 Margazhi** (`1957-12-16`) — margin **+80s**. Check Saka 1879 (1957–58) Rashtriya Panchang.
- [ ] **1996 Margazhi** (`1996-12-16`) — margin **+83s**. Check Saka 1918 (1996–97) Rashtriya Panchang.

### Pre-1957 (no Rashtriya Panchang — 3 boundaries)
- [ ] **1918 Margazhi** (`1918-12-16`) — margin **+27s**. Needs Madras Almanac / older Tamil panchangam or Gazette scan.
- [ ] **1928 Thai** (`1929-01-13`) — margin **−111s**. Needs pre-1957 source.
- [ ] **1945 Aani** (`1945-06-15`) — margin **+148s**. Needs pre-1957 source.

### Future (no published calendars yet — 6 boundaries)
- [ ] **2033 Aadi** (+245s), **2039 Maasi** (−171s), **2055 Aavani** (−160s), **2072 Aadi** (−264s), **2078 Maasi** (−77s), **2094 Purattasi** (+195s).
- **Needed:** Cross-check against Swiss Ephemeris DE441 / JPL Horizons (current generator uses Moshier `FLG_MOSEPH`) and re-validate as IMD publishes future editions.

## 3. Pending Archival Sources

Queued in [sources.json](sources.json) with `status: "pending_extraction"`:

- [ ] `imd-rp-tamil-2023-27` — cross-check Tamil-language IMD editions against the English tables.
- [ ] `ia-rp-collection` (2018–2020) — run `scripts/extract-archive.py` and visually verify scanned pages.
- [x] `ia-rp-1992-93` — visually verified from scan page xi (`page/n11/mode/2up`). All **12/12** Tamil Nadu solar month starts match and are now in [references.json](references.json).
- [x] `ia-rp-1959` — extracted all 12 `Saura *adi` solar ingress timestamps via local English Tesseract OCR from the 5.3 MB PDF (no Regional Calendars summary table exists in the 1959 edition). **11/12** match; **Aadi 1959** flips (`1959-07-16` vs `1959-07-17`) due to the ~57–73 min shift between the 1959 ayanamsa (`23°17'19"`) and modern Lahiri. Recorded as `ia-1959-03` (`confidence: "medium"`).
- [ ] `wayback-imd-2021` — locate and extract 2020–21 and 2021–22 IMD PDFs from the archived portal snapshot.
