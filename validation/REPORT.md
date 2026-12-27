# Historical Validation Report

Engine method: `swisseph-2.10.03-moshier-lahiri-chennai-sunset`

## Summary

| Metric | Value |
|---|---:|
| Total reference assertions | 86 |
| Matched | 84 |
| Discrepancies | 2 |
| Ingested sources | 6 |
| Pending archival sources | 3 |
| Near-sunset boundaries (±300s, 1900–2100) | 13 |

## Discrepancies

| ID | Source | Year / Month | Expected | Calculated | Δ Days | Engine / Source Method | Sunset Margin | Confidence | Classification |
|---|---|---|---|---|---:|---|---:|---|---|
| `ia-1959-03` | [ia-rp-1959](https://archive.org/details/jXQw_rashtriya-panchang-1959-the-director-general-of-observatories) | 1959 Aadi | 1959-07-16 | 1959-07-17 | -1 | `swisseph-2.10.03-moshier-lahiri-chennai-sunset` / `imd-rp-1959-saura-ingress` | 3131s | medium | `unresolved` |
| `gazette-2026-08-19` | [tn-gazette-2026-08-19](https://www.stationeryprinting.tn.gov.in/gazette/2026/33_II_2_2026.pdf) | 2026 Aavani | Aavani 2 | Aavani 3 | -1 | `swisseph-2.10.03-moshier-lahiri-chennai-sunset` / `unknown` | -37821s | high | `source_conflict` |

- **`ia-1959-03`**: Saura Sravanadi h. 18-28 (1959-07-16 18:28 IST) is 11m before Chennai sunset (18:39 IST), implying 1959-07-16. Modern Lahiri crossing is 19:31 IST (52m after sunset), giving 1959-07-17. ~64m shift reflects the earlier 1959 ayanamsa (printed 23°17'19").
- **`gazette-2026-08-19`**: Gazette prints Aavani 2 for 19 August 2026 (implies 18 August start). IMD and solar ingress at ~07:59 IST on 17 August imply Aavani 3. Cause unresolved.

## Near-Sunset Boundaries (±300s, 1900–2100)

| Year / Month | Start Date | Solar Crossing | Chennai Sunset | Margin (s) |
|---|---|---|---|---:|
| 1918 Margazhi | 1918-12-16 | 1918-12-15T17:45:08+05:30 | 1918-12-15T17:44:41+05:30 | 27 |
| 1928 Thai | 1929-01-13 | 1929-01-13T17:58:28+05:30 | 1929-01-13T18:00:19+05:30 | -111 |
| 1945 Aani | 1945-06-15 | 1945-06-14T18:38:05+05:30 | 1945-06-14T18:35:37+05:30 | 148 |
| 1957 Margazhi | 1957-12-16 | 1957-12-15T17:46:10+05:30 | 1957-12-15T17:44:50+05:30 | 80 |
| 1967 Thai | 1968-01-15 | 1968-01-14T18:00:33+05:30 | 1968-01-14T18:00:32+05:30 | 1 |
| 1996 Margazhi | 1996-12-16 | 1996-12-15T17:46:23+05:30 | 1996-12-15T17:45:00+05:30 | 83 |
| 2000 Maasi | 2001-02-13 | 2001-02-12T18:13:53+05:30 | 2001-02-12T18:13:47+05:30 | 6 |
| 2033 Aadi | 2033-07-17 | 2033-07-16T18:43:33+05:30 | 2033-07-16T18:39:28+05:30 | 245 |
| 2039 Maasi | 2040-02-13 | 2040-02-13T18:11:03+05:30 | 2040-02-13T18:13:54+05:30 | -171 |
| 2055 Aavani | 2055-08-17 | 2055-08-17T18:26:29+05:30 | 2055-08-17T18:29:09+05:30 | -160 |
| 2072 Aadi | 2072-07-16 | 2072-07-16T18:35:06+05:30 | 2072-07-16T18:39:30+05:30 | -264 |
| 2078 Maasi | 2079-02-13 | 2079-02-13T18:12:42+05:30 | 2079-02-13T18:13:59+05:30 | -77 |
| 2094 Purattasi | 2094-09-18 | 2094-09-17T18:11:42+05:30 | 2094-09-17T18:08:27+05:30 | 195 |

## Pending Archival Sources

| ID | Era | Type | Confidence | Notes |
|---|---|---|---|---|
| [imd-rp-tamil-2023-27](https://packolkata.imd.gov.in/rashtriya-panchang-others.php) | 2023-2027 | `official_government_pdf` | high | Tamil-language editions for cross-checking against the English tables. |
| [ia-rp-collection](https://archive.org/details/rashtriya-panchang) | 2018-2020 | `archive_scan` | medium | OCR/scanned PDFs; extracted dates must be visually spot-checked before promoting to high confidence. |
| [wayback-imd-2021](https://web.archive.org/web/20210419022805/http://packolkata.gov.in/rashtriya-panchang-english.php) | 2020-2022 | `wayback_snapshot` | medium | Archived government portal snapshot for locating 2020-21 and 2021-22 PDFs. |
