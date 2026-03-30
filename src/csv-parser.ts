/**
 * CSV Parser — handles quoted fields, commas inside quotes,
 * newlines inside quotes, escaped quotes (doubled "").
 */

export interface CsvParseOptions {
  delimiter?: string;
  noHeader?: boolean;
}

export function parseCsv(input: string, options: CsvParseOptions = {}): Record<string, string>[] {
  const delimiter = options.delimiter || ',';
  const rows = parseRows(input, delimiter);

  if (rows.length === 0) return [];

  let headers: string[];
  let dataStart: number;

  if (options.noHeader) {
    const colCount = rows[0].length;
    headers = Array.from({ length: colCount }, (_, i) => `col${i + 1}`);
    dataStart = 0;
  } else {
    headers = rows[0];
    dataStart = 1;
  }

  const result: Record<string, string>[] = [];
  for (let i = dataStart; i < rows.length; i++) {
    const row = rows[i];
    if (row.length === 1 && row[0] === '') continue; // skip empty lines
    const obj: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j] !== undefined ? row[j] : '';
    }
    result.push(obj);
  }

  return result;
}

function parseRows(input: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < input.length && input[i + 1] === '"') {
          // Escaped quote
          field += '"';
          i += 2;
        } else {
          // End of quoted field
          inQuotes = false;
          i++;
        }
      } else {
        field += ch;
        i++;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
        i++;
      } else if (ch === delimiter) {
        current.push(field);
        field = '';
        i++;
      } else if (ch === '\r') {
        // Handle \r\n or lone \r
        current.push(field);
        field = '';
        rows.push(current);
        current = [];
        i++;
        if (i < input.length && input[i] === '\n') i++;
      } else if (ch === '\n') {
        current.push(field);
        field = '';
        rows.push(current);
        current = [];
        i++;
      } else {
        field += ch;
        i++;
      }
    }
  }

  // Push last field/row
  if (field !== '' || current.length > 0) {
    current.push(field);
    rows.push(current);
  }

  return rows;
}
