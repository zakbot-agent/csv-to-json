/**
 * Simple YAML handler — supports objects, arrays, nested structures.
 * No external dependencies.
 */

export function parseYaml(input: string): Record<string, unknown>[] {
  const lines = input.split('\n');
  const result: Record<string, unknown>[] = [];
  let current: Record<string, unknown> | null = null;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines and comments
    if (trimmed === '' || trimmed.startsWith('#')) {
      i++;
      continue;
    }

    // Top-level array item: "- key: value" or just "- value"
    if (trimmed.startsWith('- ')) {
      if (current !== null) {
        result.push(current);
      }
      current = {};
      const rest = trimmed.slice(2).trim();

      if (rest.includes(':')) {
        const [key, ...valParts] = rest.split(':');
        const val = valParts.join(':').trim();
        current[key.trim()] = parseYamlValue(val);

        // Read indented continuation lines for this object
        i++;
        while (i < lines.length) {
          const nextLine = lines[i];
          const nextTrimmed = nextLine.trim();
          if (nextTrimmed === '' || nextTrimmed.startsWith('- ') || getIndent(nextLine) === 0) {
            break;
          }
          if (nextTrimmed.includes(':')) {
            const [k, ...vParts] = nextTrimmed.split(':');
            const v = vParts.join(':').trim();
            current![k.trim()] = parseYamlValue(v);
          }
          i++;
        }
      } else {
        current['value'] = parseYamlValue(rest);
        i++;
      }
    } else if (trimmed.includes(':')) {
      // Standalone key: value (treat as single-object document)
      if (current === null) current = {};
      const [key, ...valParts] = trimmed.split(':');
      const val = valParts.join(':').trim();
      current[key.trim()] = parseYamlValue(val);
      i++;
    } else {
      i++;
    }
  }

  if (current !== null) {
    result.push(current);
  }

  return result;
}

function getIndent(line: string): number {
  let count = 0;
  for (const ch of line) {
    if (ch === ' ') count++;
    else if (ch === '\t') count += 2;
    else break;
  }
  return count;
}

function parseYamlValue(val: string): unknown {
  if (val === '' || val === '~' || val === 'null') return null;
  if (val === 'true') return true;
  if (val === 'false') return false;

  // Remove surrounding quotes
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1);
  }

  // Number
  const num = Number(val);
  if (!isNaN(num) && val !== '') return num;

  return val;
}

export function writeYaml(data: Record<string, unknown>[]): string {
  const lines: string[] = [];

  for (const item of data) {
    const keys = Object.keys(item);
    for (let k = 0; k < keys.length; k++) {
      const prefix = k === 0 ? '- ' : '  ';
      const value = item[keys[k]];
      lines.push(`${prefix}${keys[k]}: ${formatYamlValue(value)}`);
    }
  }

  return lines.join('\n');
}

function formatYamlValue(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return String(value);
  const str = String(value);
  // Quote if contains special chars
  if (str.includes(':') || str.includes('#') || str.includes(',') || str.includes('\n') ||
      str.includes("'") || str.includes('"') || str.trim() !== str || str === '') {
    return `"${str.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return str;
}
