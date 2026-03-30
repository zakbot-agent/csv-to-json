/**
 * Formatter — detect formats and apply filters.
 */

export type Format = 'csv' | 'json' | 'yaml';

export function detectFormat(filename: string): Format {
  const ext = filename.toLowerCase().split('.').pop();
  switch (ext) {
    case 'csv': return 'csv';
    case 'json': return 'json';
    case 'yaml':
    case 'yml': return 'yaml';
    default: return 'csv'; // default fallback
  }
}

export function applyFilter(data: Record<string, unknown>[], filter: string): Record<string, unknown>[] {
  // Support: field>value, field<value, field>=value, field<=value, field==value, field!=value
  const match = filter.match(/^(\w+)\s*(>=|<=|!=|==|>|<|=)\s*(.+)$/);
  if (!match) {
    throw new Error(`Invalid filter expression: "${filter}". Use format: field>value, field==value, etc.`);
  }

  const [, field, op, rawValue] = match;
  const compareValue = parseFilterValue(rawValue);

  return data.filter(row => {
    const rowVal = parseFilterValue(String(row[field] ?? ''));
    switch (op) {
      case '>': return rowVal > compareValue;
      case '<': return rowVal < compareValue;
      case '>=': return rowVal >= compareValue;
      case '<=': return rowVal <= compareValue;
      case '==':
      case '=': return rowVal === compareValue;
      case '!=': return rowVal !== compareValue;
      default: return true;
    }
  });
}

function parseFilterValue(val: string): number | string {
  const num = Number(val);
  return isNaN(num) ? val : num;
}
