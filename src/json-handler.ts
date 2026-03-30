/**
 * JSON Handler — parse and serialize JSON.
 */

export function parseJson(input: string): Record<string, unknown>[] {
  const parsed = JSON.parse(input);
  if (Array.isArray(parsed)) return parsed;
  return [parsed];
}

export function writeJson(data: Record<string, unknown>[], pretty: boolean = true): string {
  if (pretty) {
    return JSON.stringify(data, null, 2);
  }
  return JSON.stringify(data);
}
