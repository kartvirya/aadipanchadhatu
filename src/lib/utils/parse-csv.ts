/**
 * Minimal RFC 4180–style CSV parser (quoted fields, escaped quotes).
 * Rows are separated by newline; fields may contain commas inside quotes.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const s = text.replace(/^\uFEFF/, "");

  const flushField = () => {
    row.push(field);
    field = "";
  };

  const flushRow = () => {
    if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
      rows.push(row);
    }
    row = [];
  };

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      flushField();
    } else if (c === "\r") {
      if (s[i + 1] === "\n") i++;
      flushField();
      flushRow();
    } else if (c === "\n") {
      flushField();
      flushRow();
    } else {
      field += c;
    }
  }
  flushField();
  if (row.length > 0 && row.some((cell) => cell.trim() !== "")) {
    rows.push(row);
  }
  return rows;
}
