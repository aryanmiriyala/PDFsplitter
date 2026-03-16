# PDFsplitter

This tool splits a PDF into two files at a page number you provide.

## Usage

```bash
pdfsplit pdf-name.pdf 3
```

If `pdf-name.pdf` has 10 pages, this creates:

- `pdf-name-1-3.pdf`
- `pdf-name-4-10.pdf`

## Development

Install dependencies:

```bash
npm install
```

Run locally without installing globally:

```bash
node ./bin/pdfsplit.js pdf-name.pdf 3
```

Install the CLI on your machine from this folder:

```bash
npm install -g .
```
