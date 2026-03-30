# csv-to-json

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg)

> Convert between CSV, JSON, and YAML formats. CLI + Web UI.

## Features

- CLI tool
- TypeScript support

## Tech Stack

**Runtime:**
- TypeScript v6.0.2

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn

## Installation

```bash
cd csv-to-json
npm install
```

Or install globally:

```bash
npm install -g csv-to-json
```

## Usage

### CLI

```bash
csv-to-json
```

### Available Scripts

| Script | Command |
|--------|---------|
| `npm run build` | `tsc` |
| `npm run start` | `node dist/index.js` |

## Project Structure

```
├── public
│   └── index.html
├── src
│   ├── converter.ts
│   ├── csv-parser.ts
│   ├── csv-writer.ts
│   ├── formatter.ts
│   ├── index.ts
│   ├── json-handler.ts
│   ├── server.ts
│   └── yaml-handler.ts
├── package.json
├── README.md
└── tsconfig.json
```

## License

This project is licensed under the **MIT** license.

## Author

**Zakaria Kone**
