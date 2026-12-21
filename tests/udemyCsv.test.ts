import { describe, expect, it } from "vitest";
import {
  escapeCsvField,
  exportTrackToUdemyCsv,
  formatUdemyCorrectResponse,
  mapQuestionTypeToUdemy,
  sanitizeCsvCell,
  UDEMY_CSV_HEADERS,
} from "../src/shared/udemyCsv.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i += 1) {
    const char = csv[i];
    const next = csv[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char ?? "";
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char === "\r") {
      continue;
    } else {
      cell += char ?? "";
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

describe("Udemy Practice Tests CSV exporter & CWE-1236 defense", () => {
  it("maps internal question types to Udemy bulk-upload types", () => {
    expect(mapQuestionTypeToUdemy("single-choice")).toBe("multiple-choice");
    expect(mapQuestionTypeToUdemy("true-false")).toBe("multiple-choice");
    expect(mapQuestionTypeToUdemy("multiple-select")).toBe("multi-select");
  });

  it("neutralizes CWE-1236 formula injection payloads including leading whitespace/control chars", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell("@IMPORTXML()")).toBe("'@IMPORTXML()");
    expect(sanitizeCsvCell("   =1+1")).toBe("'   =1+1");
    expect(sanitizeCsvCell("\t=1+1")).toBe("'\t=1+1");
    expect(sanitizeCsvCell("\r=1+1")).toBe("'\r=1+1");
    expect(sanitizeCsvCell("Normal safe text")).toBe("Normal safe text");

    expect(escapeCsvField('=HYPERLINK("https://evil.test","click")')).toBe(
      `"'=HYPERLINK(""https://evil.test"",""click"")"`,
    );
  });

  it("exports all 60 terraform-004 Exam 1 questions in EN and ES matching Udemy's 17-column template", () => {
    for (const locale of ["en", "es"] as const) {
      const csv = exportTrackToUdemyCsv(terraform004Track, locale, 1);
      const rows = parseCsvRows(csv);

      expect(terraform004Track.questions).toHaveLength(60);
      expect(rows).toHaveLength(61);
      expect(rows[0]).toEqual([...UDEMY_CSV_HEADERS]);

      for (let index = 0; index < terraform004Track.questions.length; index += 1) {
        const question = terraform004Track.questions[index];
        const row = rows[index + 1];
        expect(question).toBeDefined();
        expect(row).toBeDefined();
        if (!question || !row) {
          continue;
        }

        expect(row).toHaveLength(17);
        expect(row[1]).toBe(mapQuestionTypeToUdemy(question.type));
        expect(row[14]).toBe(formatUdemyCorrectResponse(question));
        expect(row[15]).toContain(question.officialDocUrl);
        expect(row[16]?.length).toBeGreaterThan(0);
      }
    }

    // Filtering by an empty exam set returns only the header row
    const emptyExam2Csv = exportTrackToUdemyCsv(terraform004Track, "en", 2);
    const emptyRows = parseCsvRows(emptyExam2Csv);
    expect(emptyRows).toHaveLength(1);
    expect(emptyRows[0]).toEqual([...UDEMY_CSV_HEADERS]);
  });
});
