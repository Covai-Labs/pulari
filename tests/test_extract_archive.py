import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "extract-archive.py"
spec = importlib.util.spec_from_file_location("extract_archive", SCRIPT)
assert spec and spec.loader
extract_archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(extract_archive)


class ExtractArchiveTest(unittest.TestCase):
    def test_parses_tamil_months_with_low_confidence(self) -> None:
        sample = """
        REGIONAL CALENDAR - TAMIL NADU (Solar)
        Chithirai 1 ... Apr 14
        Vaikasi 1 ..... 15 May
        Aani 1 ........ June 15
        Thai 1 ........ Jan 14
        Panguni 1 ..... 14 Mar
        Noise line: Chithirai 99 Jan 01
        """
        rows = extract_archive.parse_candidates(sample, "ia-test", 1992)
        self.assertEqual(
            [(r["month"], r["expectedDate"], r["confidence"], r["verificationMethod"]) for r in rows],
            [
                (0, "1992-04-14", "low", "ocr_pending_review"),
                (1, "1992-05-15", "low", "ocr_pending_review"),
                (2, "1992-06-15", "low", "ocr_pending_review"),
                (9, "1993-01-14", "low", "ocr_pending_review"),
                (11, "1993-03-14", "low", "ocr_pending_review"),
            ],
        )

    def test_ignores_out_of_window_month_pairs(self) -> None:
        rows = extract_archive.parse_candidates("Chithirai began on Nov 12", "ia-test", 1959)
        self.assertEqual(rows, [])


if __name__ == "__main__":
    unittest.main()
