"""Extract candidate Tamil Nadu solar month starts from Archive.org OCR text.

All emitted records are marked ``confidence: "low"`` and
``verificationMethod: "ocr_pending_review"``. Review extracted dates against
the original scanned page before promoting them into ``validation/references.json``.

Examples:
    python3 scripts/extract-archive.py \\
        --item ijpk-rashtriya-panchang-saka-era-1914-1992-1993-ad-engl \\
        --source-id ia-rp-1992-93 \\
        --tamil-year 1992 \\
        --out 1992-93.json

    python3 scripts/extract-archive.py \\
        --file /path/to/ocr.txt \\
        --source-id ia-rp-1959 \\
        --tamil-year 1959
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

USER_AGENT = "tamil-calendar-validation/0.1 (+https://github.com/deadrat-in/tamil-calendar)"
SAFE_ID = re.compile(r"^[A-Za-z0-9._-]+$")
CANDIDATES_DIR = (Path(__file__).resolve().parents[1] / "validation" / "candidates").resolve()

# Common English/transliterated spellings seen in IMD Rashtriya Panchang OCR.
TAMIL_MONTH_PATTERNS: list[tuple[int, str, re.Pattern[str]]] = [
    (0, "Chithirai", re.compile(r"\b(?:chithirai|chittirai|chitrai|mesha)\b", re.I)),
    (1, "Vaikasi", re.compile(r"\b(?:vaikasi|vaigasi|vaikashi|vrisabha|vrishabha)\b", re.I)),
    (2, "Aani", re.compile(r"\b(?:aani|ani|mithuna)\b", re.I)),
    (3, "Aadi", re.compile(r"\b(?:aadi|adi|karkataka|kataka)\b", re.I)),
    (4, "Aavani", re.compile(r"\b(?:aavani|avani|simha)\b", re.I)),
    (5, "Purattasi", re.compile(r"\b(?:purattasi|puratasi|kanya)\b", re.I)),
    (6, "Aippasi", re.compile(r"\b(?:aippasi|aipassi|arpasi|tula)\b", re.I)),
    (7, "Karthigai", re.compile(r"\b(?:karthigai|kartigai|karthikai|vrishchika|vrischika)\b", re.I)),
    (8, "Margazhi", re.compile(r"\b(?:margazhi|margali|margasira|dhanus|dhanu)\b", re.I)),
    (9, "Thai", re.compile(r"\b(?:thai|tai|makara)\b", re.I)),
    (10, "Maasi", re.compile(r"\b(?:maasi|masi|kumbha)\b", re.I)),
    (11, "Panguni", re.compile(r"\b(?:panguni|mina|meena)\b", re.I)),
]

GREG_MONTHS = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

# Matches either "Apr 14" / "April 14" or "14 Apr" / "14 April".
DATE_PATTERN = re.compile(
    r"\b(?:"
    r"(?P<m1>Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"\.?\s+(?P<d1>[0-3]?\d)"
    r"|"
    r"(?P<d2>[0-3]?\d)\s+"
    r"(?P<m2>Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"\.?)\b",
    re.I,
)

SECTION_HINT = re.compile(r"tamil\s*nadu|madras|regional\s+calendar|solar\s+calendar", re.I)


def fetch_archive_ocr(identifier: str) -> tuple[str, str]:
    """Fetch the best available ``_djvu.txt`` OCR file for an Archive.org item."""
    if not SAFE_ID.match(identifier):
        raise ValueError(f"Invalid Archive.org identifier: {identifier!r}")
    meta_url = f"https://archive.org/metadata/{urllib.parse.quote(identifier, safe='')}"
    req = urllib.request.Request(meta_url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        metadata = json.loads(resp.read().decode("utf-8"))

    files = metadata.get("files", [])
    txt_files = [
        f["name"] for f in files if f.get("name", "").lower().endswith("_djvu.txt")
    ]
    if not txt_files:
        txt_files = [
            f["name"] for f in files if f.get("name", "").lower().endswith(".txt")
        ]
    if not txt_files:
        raise FileNotFoundError(
            f"No OCR text file found in Archive.org item '{identifier}'"
        )

    filename = txt_files[0]
    download_url = (
        f"https://archive.org/download/{urllib.parse.quote(identifier, safe='')}/"
        f"{urllib.parse.quote(filename)}"
    )
    req = urllib.request.Request(download_url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", errors="replace"), filename


def parse_candidates(text: str, source_id: str, tamil_year: int) -> list[dict]:
    """Scan OCR lines for Tamil month names paired with a Gregorian month/day."""
    lines = text.splitlines()
    found: dict[int, dict] = {}
    in_regional_section = False

    for line_no, raw_line in enumerate(lines, start=1):
        line = " ".join(raw_line.split())
        if not line:
            continue
        if SECTION_HINT.search(line):
            in_regional_section = True

        date_match = DATE_PATTERN.search(line)
        if not date_match:
            continue

        m_str = (date_match.group("m1") or date_match.group("m2")).lower().rstrip(".")
        d_str = date_match.group("d1") or date_match.group("d2")
        greg_month = GREG_MONTHS.get(m_str)
        if greg_month is None:
            continue
        try:
            day = int(d_str)
            greg_year = tamil_year + (1 if greg_month <= 3 else 0)
            iso_date = dt.date(greg_year, greg_month, day).isoformat()
        except ValueError:
            continue

        for idx, name, pattern in TAMIL_MONTH_PATTERNS:
            if idx in found:
                continue
            # Require the expected Gregorian month window (Chithirai≈Apr ... Panguni≈Mar)
            expected_greg_month = ((idx + 3) % 12) + 1
            if greg_month != expected_greg_month:
                continue
            if pattern.search(line):
                found[idx] = {
                    "id": f"{source_id}-{tamil_year}-{idx:02d}-ocr",
                    "kind": "month_start",
                    "sourceId": source_id,
                    "tamilYear": tamil_year,
                    "month": idx,
                    "expectedDate": iso_date,
                    "calculationMethod": "imd-rashtriya-panchang-ocr",
                    "confidence": "low",
                    "verificationMethod": "ocr_pending_review",
                    "notes": (
                        f"OCR line {line_no} ({name}, "
                        f"{'regional section' if in_regional_section else 'unscoped'}): "
                        f"{line[:140]}"
                    ),
                }
                break

    return [found[i] for i in sorted(found)]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Extract candidate Tamil month starts from Archive.org OCR text."
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--item", help="Archive.org item identifier")
    group.add_argument("--file", type=Path, help="Local OCR text file path")
    parser.add_argument("--source-id", required=True, help="Source ID from validation/sources.json")
    parser.add_argument("--tamil-year", type=int, required=True, help="Gregorian year of Chithirai")
    parser.add_argument(
        "--out",
        type=str,
        help="Output filename written under validation/candidates/ (defaults to stdout)",
    )
    args = parser.parse_args()

    if not SAFE_ID.match(args.source_id):
        raise ValueError(f"Invalid --source-id: {args.source_id!r}")

    if args.item:
        text, origin = fetch_archive_ocr(args.item)
    else:
        text = args.file.read_text(encoding="utf-8", errors="replace")
        origin = str(args.file)

    candidates = parse_candidates(text, args.source_id, args.tamil_year)
    payload = json.dumps(candidates, indent=2) + "\n"

    if args.out:
        if not SAFE_ID.match(args.out):
            raise ValueError(
                f"Invalid --out filename (expected simple filename under validation/candidates/): {args.out!r}"
            )
        out_path = (CANDIDATES_DIR / args.out).resolve()
        if out_path.parent != CANDIDATES_DIR:
            raise ValueError(f"Refusing to write outside {CANDIDATES_DIR}: {out_path}")
        CANDIDATES_DIR.mkdir(parents=True, exist_ok=True)
        out_path.write_text(payload, encoding="utf-8")
        print(
            f"Extracted {len(candidates)}/12 candidate month starts from {origin} -> {out_path} "
            "(all marked confidence=low, ocr_pending_review)."
        )
    else:
        print(payload, end="")


if __name__ == "__main__":
    main()
