/**
 * CSV Writer — converts array of objects to CSV string.
 */

export interface CsvWriteOptions {
  delimiter?: string;
  noHeader?: boolean;
}

export function writeCsv(data: Record<string, unknown>[], options: CsvWriteOptions = {}): string {
  if (data.length === 0) return '';

  const delimiter = options.delimiter || ',';
  const headers = Object.keys(data[0]);
  const lines: string[] = [];

  if (!options.noHeader) {
    lines.push(headers.map(h => escapeField(String(h), delimiter)).join(delimiter));
  }

  for (const row of data) {
    const fields = headers.map(h => escapeField(String(row[h] ?? ''), delimiter));
    lines.push(fields.join(delimiter));
  }

  return lines.join('\n');
}

function escapeField(value: string, delimiter: string): string {
  if (value.includes('"') || value.includes(delimiter) || value.includes('\n') || value.includes('\r')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}
