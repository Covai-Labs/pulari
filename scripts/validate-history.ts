import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { dayMs, indexOfMonth, last, months, tamilDay } from "../packages/core/calendar";

export const ENGINE_METHOD = "swisseph-2.10.03-moshier-lahiri-chennai-sunset";
export const NEAR_SUNSET_SECONDS = 300;
export const MONTH_NAMES = [
  "Chithirai",
  "Vaikasi",
  "Aani",
  "Aadi",
  "Aavani",
  "Purattasi",
  "Aippasi",
  "Karthigai",
  "Margazhi",
  "Thai",
  "Maasi",
  "Panguni",
] as const;

export type Confidence = "high" | "medium" | "low";
export type Classification =
  | "boundary_sensitive"
  | "source_conflict"
  | "ocr_suspect"
  | "unresolved";

export interface SourceRecord {
  id: string;
  title: string;
  publisher: string;
  url: string;
  era: string;
  sourceType:
    | "official_government_pdf"
    | "official_gazette_pdf"
    | "archive_scan"
    | "wayback_snapshot";
  status: "ingested" | "pending_extraction";
  confidence: Confidence;
  notes?: string;
}

export interface MonthStartReference {
  id: string;
  kind: "month_start";
  sourceId: string;
  tamilYear: number;
  month: number;
  expectedDate: string;
  calculationMethod: string;
  confidence: Confidence;
  verificationMethod: string;
  notes?: string;
}

export interface SpotDayReference {
  id: string;
  kind: "spot_day";
  sourceId: string;
  tamilYear: number;
  month: number;
  gregorianDate: string;
  expectedDay: number;
  calculationMethod: string;
  confidence: Confidence;
  verificationMethod: string;
  notes?: string;
}

export type ReferenceRecord = MonthStartReference | SpotDayReference;

export interface DiscrepancyRecord {
  id: string;
  kind: ReferenceRecord["kind"];
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  tamilYear: number;
  month: number;
  monthName: string;
  gregorianDate?: string;
  expected: string | number;
  calculated: string | number;
  deltaDays: number;
  engineMethod: string;
  sourceMethod: string;
  crossing: string;
  sunset: string;
  sunsetMarginSeconds: number;
  nearSunset: boolean;
  confidence: Confidence;
  classification: Classification;
  notes: string;
}

export interface NearSunsetBoundary {
  tamilYear: number;
  month: number;
  monthName: string;
  startDate: string;
  crossing: string;
  sunset: string;
  sunsetMarginSeconds: number;
}

export interface ValidationReport {
  engineMethod: string;
  nearSunsetThresholdSeconds: number;
  summary: {
    totalReferences: number;
    matched: number;
    discrepancies: number;
    ingestedSources: number;
    pendingSources: number;
    nearSunsetBoundariesTotal: number;
  };
  discrepancies: DiscrepancyRecord[];
  nearSunsetBoundaries: NearSunsetBoundary[];
}

const root = resolve(import.meta.dirname, "..");
const readJson = <T>(relPath: string): T =>
  JSON.parse(readFileSync(resolve(root, relPath), "utf8")) as T;

export function runValidation(
  sources: SourceRecord[] = readJson<SourceRecord[]>("validation/sources.json"),
  references: ReferenceRecord[] = readJson<ReferenceRecord[]>(
    "validation/references.json",
  ),
): ValidationReport {
  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const matchingMonthKeys = new Set<string>();
  const rawDiscrepancies: Array<Omit<DiscrepancyRecord, "classification">> = [];
  let matched = 0;

  for (const ref of references) {
    const source = sourceById.get(ref.sourceId);
    if (!source) {
      throw new Error(`Unknown sourceId "${ref.sourceId}" in reference "${ref.id}"`);
    }
    const idx = (ref.tamilYear - 1900) * 12 + ref.month;
    if (idx < 0 || idx > last) {
      throw new Error(`Reference "${ref.id}" is outside calculated range 1900–2100`);
    }
    const [calcStart, crossing, sunset] = months[idx];
    const sunsetMarginSeconds = Math.round(
      (Date.parse(crossing) - Date.parse(sunset)) / 1000,
    );
    const nearSunset = Math.abs(sunsetMarginSeconds) <= NEAR_SUNSET_SECONDS;
    const monthKey = `${ref.tamilYear}-${ref.month}`;

    if (ref.kind === "month_start") {
      if (calcStart === ref.expectedDate) {
        matched++;
        matchingMonthKeys.add(monthKey);
      } else {
        const deltaDays = Math.round(
          (Date.parse(ref.expectedDate) - Date.parse(calcStart)) / dayMs,
        );
        rawDiscrepancies.push({
          id: ref.id,
          kind: ref.kind,
          sourceId: source.id,
          sourceTitle: source.title,
          sourceUrl: source.url,
          tamilYear: ref.tamilYear,
          month: ref.month,
          monthName: MONTH_NAMES[ref.month],
          expected: ref.expectedDate,
          calculated: calcStart,
          deltaDays,
          engineMethod: ENGINE_METHOD,
          sourceMethod: ref.calculationMethod,
          crossing,
          sunset,
          sunsetMarginSeconds,
          nearSunset,
          confidence: ref.confidence,
          notes: ref.notes ?? "",
        });
      }
    } else {
      const calcIdx = indexOfMonth(ref.gregorianDate);
      const calcDay = tamilDay(ref.gregorianDate);
      if (calcIdx === idx && calcDay === ref.expectedDay) {
        matched++;
        matchingMonthKeys.add(monthKey);
      } else {
        const deltaDays =
          calcIdx === idx
            ? ref.expectedDay - calcDay
            : Math.round(
                (Date.parse(ref.gregorianDate) - Date.parse(calcStart)) / dayMs,
              );
        rawDiscrepancies.push({
          id: ref.id,
          kind: ref.kind,
          sourceId: source.id,
          sourceTitle: source.title,
          sourceUrl: source.url,
          tamilYear: ref.tamilYear,
          month: ref.month,
          monthName: MONTH_NAMES[ref.month],
          gregorianDate: ref.gregorianDate,
          expected: `${MONTH_NAMES[ref.month]} ${ref.expectedDay}`,
          calculated: `${MONTH_NAMES[calcIdx % 12]} ${calcDay}`,
          deltaDays,
          engineMethod: ENGINE_METHOD,
          sourceMethod: ref.calculationMethod,
          crossing,
          sunset,
          sunsetMarginSeconds,
          nearSunset,
          confidence: ref.confidence,
          notes: ref.notes ?? "",
        });
      }
    }
  }

  const discrepancies: DiscrepancyRecord[] = rawDiscrepancies.map((d) => {
    const monthKey = `${d.tamilYear}-${d.month}`;
    let classification: Classification = "unresolved";
    if (d.nearSunset) classification = "boundary_sensitive";
    else if (d.confidence === "low") classification = "ocr_suspect";
    else if (matchingMonthKeys.has(monthKey)) classification = "source_conflict";
    return { ...d, classification };
  });

  const nearSunsetBoundaries: NearSunsetBoundary[] = [];
  for (let i = 0; i <= last; i++) {
    const [startDate, crossing, sunset] = months[i];
    const sunsetMarginSeconds = Math.round(
      (Date.parse(crossing) - Date.parse(sunset)) / 1000,
    );
    if (Math.abs(sunsetMarginSeconds) <= NEAR_SUNSET_SECONDS) {
      nearSunsetBoundaries.push({
        tamilYear: 1900 + Math.floor(i / 12),
        month: i % 12,
        monthName: MONTH_NAMES[i % 12],
        startDate,
        crossing,
        sunset,
        sunsetMarginSeconds,
      });
    }
  }

  return {
    engineMethod: ENGINE_METHOD,
    nearSunsetThresholdSeconds: NEAR_SUNSET_SECONDS,
    summary: {
      totalReferences: references.length,
      matched,
      discrepancies: discrepancies.length,
      ingestedSources: sources.filter((s) => s.status === "ingested").length,
      pendingSources: sources.filter((s) => s.status === "pending_extraction")
        .length,
      nearSunsetBoundariesTotal: nearSunsetBoundaries.length,
    },
    discrepancies,
    nearSunsetBoundaries,
  };
}

export function formatReport(
  report: ValidationReport,
  sources: SourceRecord[] = readJson<SourceRecord[]>("validation/sources.json"),
): string {
  const s = report.summary;
  const lines = [
    "# Historical Validation Report",
    "",
    `Engine method: \`${report.engineMethod}\``,
    "",
    "## Summary",
    "",
    "| Metric | Value |",
    "|---|---:|",
    `| Total reference assertions | ${s.totalReferences} |`,
    `| Matched | ${s.matched} |`,
    `| Discrepancies | ${s.discrepancies} |`,
    `| Ingested sources | ${s.ingestedSources} |`,
    `| Pending archival sources | ${s.pendingSources} |`,
    `| Near-sunset boundaries (±${report.nearSunsetThresholdSeconds}s, 1900–2100) | ${s.nearSunsetBoundariesTotal} |`,
    "",
    "## Discrepancies",
    "",
  ];

  if (report.discrepancies.length === 0) {
    lines.push("No discrepancies recorded.");
  } else {
    lines.push(
      "| ID | Source | Year / Month | Expected | Calculated | Δ Days | Engine / Source Method | Sunset Margin | Confidence | Classification |",
      "|---|---|---|---|---|---:|---|---:|---|---|",
    );
    for (const d of report.discrepancies) {
      lines.push(
        `| \`${d.id}\` | [${d.sourceId}](${d.sourceUrl}) | ${d.tamilYear} ${d.monthName} | ${d.expected} | ${d.calculated} | ${d.deltaDays} | \`${d.engineMethod}\` / \`${d.sourceMethod}\` | ${d.sunsetMarginSeconds}s | ${d.confidence} | \`${d.classification}\` |`,
      );
    }
    lines.push("");
    for (const d of report.discrepancies) {
      if (d.notes) lines.push(`- **\`${d.id}\`**: ${d.notes}`);
    }
  }

  lines.push(
    "",
    `## Near-Sunset Boundaries (±${report.nearSunsetThresholdSeconds}s, 1900–2100)`,
    "",
    "| Year / Month | Start Date | Solar Crossing | Chennai Sunset | Margin (s) |",
    "|---|---|---|---|---:|",
  );
  for (const b of report.nearSunsetBoundaries) {
    lines.push(
      `| ${b.tamilYear} ${b.monthName} | ${b.startDate} | ${b.crossing} | ${b.sunset} | ${b.sunsetMarginSeconds} |`,
    );
  }

  const pending = sources.filter((src) => src.status === "pending_extraction");
  lines.push("", "## Pending Archival Sources", "");
  if (pending.length === 0) {
    lines.push("None.");
  } else {
    lines.push("| ID | Era | Type | Confidence | Notes |");
    lines.push("|---|---|---|---|---|");
    for (const p of pending) {
      lines.push(
        `| [${p.id}](${p.url}) | ${p.era} | \`${p.sourceType}\` | ${p.confidence} | ${p.notes ?? ""} |`,
      );
    }
  }

  lines.push("");
  return lines.join("\n");
}

function main() {
  const args = new Set(process.argv.slice(2));
  const sources = readJson<SourceRecord[]>("validation/sources.json");
  const report = runValidation(sources);
  const jsonOut = JSON.stringify(report, null, 2) + "\n";
  const mdOut = formatReport(report, sources);

  const jsonPath = resolve(root, "validation/discrepancies.json");
  const mdPath = resolve(root, "validation/REPORT.md");

  if (args.has("--write")) {
    writeFileSync(jsonPath, jsonOut);
    writeFileSync(mdPath, mdOut);
    console.log(
      `Wrote validation/discrepancies.json and validation/REPORT.md (${report.summary.matched}/${report.summary.totalReferences} matched, ${report.summary.discrepancies} discrepancy, ${report.summary.nearSunsetBoundariesTotal} near-sunset boundaries).`,
    );
    return;
  }

  if (args.has("--check")) {
    const existingJson = readFileSync(jsonPath, "utf8");
    const existingMd = readFileSync(mdPath, "utf8");
    if (existingJson !== jsonOut || existingMd !== mdOut) {
      console.error(
        "Validation report is out of date. Run: npm run validate:write",
      );
      process.exit(1);
    }
    console.log(
      `Validation report up to date (${report.summary.matched}/${report.summary.totalReferences} matched, ${report.summary.discrepancies} discrepancy).`,
    );
    return;
  }

  console.log(
    `${report.summary.matched}/${report.summary.totalReferences} matched, ${report.summary.discrepancies} discrepancies, ${report.summary.nearSunsetBoundariesTotal} near-sunset boundaries.`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(import.meta.filename)
) {
  main();
}
