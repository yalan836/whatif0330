import fs from "fs";

function escapeCsv(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (text.includes(",") || text.includes("\n") || text.includes('"')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function writeCsv(filePath: string, headers: string[], rows: Array<Record<string, unknown>>) {
  const headerLine = headers.join(",");
  const lines = rows.map((row) => headers.map((header) => escapeCsv(row[header] as any)).join(","));
  fs.writeFileSync(filePath, `${headerLine}\n${lines.join("\n")}\n`, "utf8");
}

function splitCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current);
  return cells;
}

export function readCsv(filePath: string) {
  if (!fs.existsSync(filePath)) return [] as Array<Record<string, string>>;
  const text = fs.readFileSync(filePath, "utf8").trim();
  if (!text) return [] as Array<Record<string, string>>;
  const [headerLine, ...lines] = text.split(/\r?\n/);
  const headers = splitCsvLine(headerLine);
  return lines
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const values = splitCsvLine(line);
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index] ?? "";
      });
      return row;
    });
}
