/**
 * Converter — orchestrates parsing and writing between formats.
 * Single Responsibility: format routing.
 */

import { parseCsv, CsvParseOptions } from './csv-parser';
import { writeCsv, CsvWriteOptions } from './csv-writer';
import { parseJson, writeJson } from './json-handler';
import { parseYaml, writeYaml } from './yaml-handler';
import { Format } from './formatter';

export interface ConvertOptions {
  delimiter?: string;
  noHeader?: boolean;
  pretty?: boolean;
}

export function parse(input: string, format: Format, options: ConvertOptions = {}): Record<string, unknown>[] {
  switch (format) {
    case 'csv':
      return parseCsv(input, { delimiter: options.delimiter, noHeader: options.noHeader });
    case 'json':
      return parseJson(input);
    case 'yaml':
      return parseYaml(input);
    default:
      throw new Error(`Unsupported input format: ${format}`);
  }
}

export function serialize(data: Record<string, unknown>[], format: Format, options: ConvertOptions = {}): string {
  switch (format) {
    case 'csv':
      return writeCsv(data, { delimiter: options.delimiter, noHeader: options.noHeader });
    case 'json':
      return writeJson(data, options.pretty !== false);
    case 'yaml':
      return writeYaml(data);
    default:
      throw new Error(`Unsupported output format: ${format}`);
  }
}

export function convert(input: string, from: Format, to: Format, options: ConvertOptions = {}): string {
  const data = parse(input, from, options);
  return serialize(data, to, options);
}
