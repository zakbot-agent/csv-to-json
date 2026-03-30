#!/usr/bin/env node

/**
 * csv-to-json CLI entry point.
 * Supports: CSV <-> JSON <-> YAML conversions.
 */

import * as fs from 'fs';
import * as path from 'path';
import { convert, parse, serialize, ConvertOptions } from './converter';
import { detectFormat, applyFilter, Format } from './formatter';
import { startServer } from './server';

interface CliArgs {
  inputFile?: string;
  outputFile?: string;
  toFormat?: Format;
  pretty: boolean;
  compact: boolean;
  delimiter?: string;
  noHeader: boolean;
  filter?: string;
  serve: boolean;
  port: number;
  help: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    pretty: true,
    compact: false,
    noHeader: false,
    serve: false,
    port: 3463,
    help: false,
  };

  let i = 0;
  while (i < argv.length) {
    const arg = argv[i];

    switch (arg) {
      case '-o':
      case '--output':
        args.outputFile = argv[++i];
        break;
      case '--to':
        args.toFormat = argv[++i] as Format;
        break;
      case '--pretty':
        args.pretty = true;
        args.compact = false;
        break;
      case '--compact':
        args.compact = true;
        args.pretty = false;
        break;
      case '--delimiter':
        args.delimiter = argv[++i];
        break;
      case '--no-header':
        args.noHeader = true;
        break;
      case '--filter':
        args.filter = argv[++i];
        break;
      case '--serve':
        args.serve = true;
        break;
      case '--port':
        args.port = parseInt(argv[++i], 10);
        break;
      case '-h':
      case '--help':
        args.help = true;
        break;
      default:
        if (!arg.startsWith('-') && !args.inputFile) {
          args.inputFile = arg;
        }
        break;
    }
    i++;
  }

  return args;
}

function printHelp(): void {
  console.log(`
csv-to-json v1.0.0 — Convert between CSV, JSON, and YAML

Usage:
  csv-to-json <input-file> [options]
  cat data.csv | csv-to-json [options]

Options:
  -o, --output <file>    Save output to file
  --to <format>          Output format: csv, json, yaml (default: json)
  --pretty               Pretty print JSON (default)
  --compact              Compact JSON output
  --delimiter <char>     Custom CSV delimiter (default: ,)
  --no-header            CSV has no header row
  --filter <expr>        Filter rows (e.g. "age>25", "city==Paris")
  --serve                Start web UI server
  --port <number>        Web server port (default: 3463)
  -h, --help             Show this help

Examples:
  csv-to-json data.csv
  csv-to-json data.csv -o output.json
  csv-to-json data.json --to csv
  csv-to-json data.csv --to yaml --filter "age>25"
  csv-to-json --serve
  cat data.csv | csv-to-json --to json
`);
}

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => data += chunk);
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);

    // Timeout for stdin — if no data after 100ms and stdin is a TTY, bail
    if (process.stdin.isTTY) {
      resolve('');
    }
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    process.exit(0);
  }

  if (args.serve) {
    startServer(args.port);
    return;
  }

  let input: string;
  let fromFormat: Format;

  if (args.inputFile) {
    const filePath = path.resolve(args.inputFile);
    if (!fs.existsSync(filePath)) {
      console.error(`Error: File not found: ${filePath}`);
      process.exit(1);
    }
    input = fs.readFileSync(filePath, 'utf8');
    fromFormat = detectFormat(args.inputFile);
  } else {
    // Read from stdin
    input = await readStdin();
    if (!input.trim()) {
      printHelp();
      process.exit(0);
    }
    fromFormat = 'csv'; // default for piped input
  }

  const toFormat: Format = args.toFormat || (args.outputFile ? detectFormat(args.outputFile) : 'json');

  const options: ConvertOptions = {
    delimiter: args.delimiter,
    noHeader: args.noHeader,
    pretty: !args.compact,
  };

  try {
    // Parse input
    let data = parse(input, fromFormat, options);

    // Apply filter if provided
    if (args.filter) {
      data = applyFilter(data, args.filter);
    }

    // Serialize output
    const output = serialize(data, toFormat, options);

    if (args.outputFile) {
      const outPath = path.resolve(args.outputFile);
      fs.writeFileSync(outPath, output, 'utf8');
      console.log(`Output written to ${outPath}`);
    } else {
      process.stdout.write(output + '\n');
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`Error: ${message}`);
    process.exit(1);
  }
}

main();
