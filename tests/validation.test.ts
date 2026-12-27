import test from "node:test";
import assert from "node:assert/strict";
import {
  formatReport,
  runValidation,
  type ReferenceRecord,
  type SourceRecord,
} from "../scripts/validate-history";

test("historical validation pipeline matches committed references and records discrepancies", () => {
  const report = runValidation();
  assert.equal(report.summary.totalReferences, 86);
  assert.equal(report.summary.matched, 84);
  assert.equal(report.summary.discrepancies, 2);

  const byId = new Map(report.discrepancies.map((d) => [d.id, d]));

  const aadi1959 = byId.get("ia-1959-03")!;
  assert.equal(aadi1959.sourceId, "ia-rp-1959");
  assert.equal(aadi1959.tamilYear, 1959);
  assert.equal(aadi1959.monthName, "Aadi");
  assert.equal(aadi1959.expected, "1959-07-16");
  assert.equal(aadi1959.calculated, "1959-07-17");
  assert.equal(aadi1959.deltaDays, -1);
  assert.equal(aadi1959.confidence, "medium");
  assert.equal(aadi1959.classification, "unresolved");

  const d = byId.get("gazette-2026-08-19")!;
  assert.equal(d.sourceId, "tn-gazette-2026-08-19");
  assert.equal(d.tamilYear, 2026);
  assert.equal(d.monthName, "Aavani");
  assert.equal(d.expected, "Aavani 2");
  assert.equal(d.calculated, "Aavani 3");
  assert.equal(d.deltaDays, -1);
  assert.equal(d.confidence, "high");
  assert.equal(d.classification, "source_conflict");
  assert.equal(d.nearSunset, false);
  assert.ok(d.sourceUrl.includes("stationeryprinting.tn.gov.in"));

  assert.equal(report.summary.nearSunsetBoundariesTotal, 13);
});

test("validation classifies ocr_suspect and unresolved discrepancies accurately", () => {
  const sources: SourceRecord[] = [
    {
      id: "src-low",
      title: "Low confidence OCR scan",
      publisher: "Archive",
      url: "https://example.org/scan",
      era: "1959",
      sourceType: "archive_scan",
      status: "ingested",
      confidence: "low",
    },
    {
      id: "src-high",
      title: "High confidence table",
      publisher: "Archive",
      url: "https://example.org/table",
      era: "1960",
      sourceType: "official_government_pdf",
      status: "ingested",
      confidence: "high",
    },
  ];
  const refs: ReferenceRecord[] = [
    {
      id: "ocr-err",
      kind: "month_start",
      sourceId: "src-low",
      tamilYear: 1959,
      month: 0,
      expectedDate: "1959-04-10",
      calculationMethod: "ocr",
      confidence: "low",
      verificationMethod: "ocr_pending_review",
    },
    {
      id: "unresolved-err",
      kind: "month_start",
      sourceId: "src-high",
      tamilYear: 1960,
      month: 0,
      expectedDate: "1960-04-10",
      calculationMethod: "imd-drik-lahiri",
      confidence: "high",
      verificationMethod: "official_table",
    },
  ];
  const report = runValidation(sources, refs);
  assert.equal(report.discrepancies.length, 2);
  assert.equal(report.discrepancies[0].classification, "ocr_suspect");
  assert.equal(report.discrepancies[1].classification, "unresolved");

  const md = formatReport(report, sources);
  assert.ok(md.includes("`ocr-err`"));
  assert.ok(md.includes("`unresolved-err`"));
});

test("validation rejects unknown sourceId", () => {
  assert.throws(
    () =>
      runValidation([], [
        {
          id: "bad-ref",
          kind: "month_start",
          sourceId: "missing",
          tamilYear: 2026,
          month: 0,
          expectedDate: "2026-04-14",
          calculationMethod: "unknown",
          confidence: "low",
          verificationMethod: "ocr_pending_review",
        },
      ]),
    /Unknown sourceId/,
  );
});
