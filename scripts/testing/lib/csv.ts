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
