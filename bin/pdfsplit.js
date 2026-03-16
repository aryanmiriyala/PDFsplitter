#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { PDFDocument } = require("pdf-lib");

function printUsage() {
  console.error("Usage: pdfsplit <pdf-file> <split-page>");
  console.error("Example: pdfsplit report.pdf 3");
}

function buildOutputName(inputPath, startPage, endPage) {
  const parsed = path.parse(inputPath);
  return path.join(parsed.dir, `${parsed.name}-${startPage}-${endPage}${parsed.ext}`);
}

async function writeSplit(sourceDoc, pageIndices, outputPath) {
  const outputDoc = await PDFDocument.create();
  const copiedPages = await outputDoc.copyPages(sourceDoc, pageIndices);

  for (const page of copiedPages) {
    outputDoc.addPage(page);
  }

  const bytes = await outputDoc.save();
  fs.writeFileSync(outputPath, bytes);
}

async function main() {
  const [, , inputFile, splitPageRaw] = process.argv;

  if (!inputFile || !splitPageRaw) {
    printUsage();
    process.exit(1);
  }

  const splitPage = Number.parseInt(splitPageRaw, 10);

  if (!Number.isInteger(splitPage) || splitPage < 1) {
    console.error("Split page must be a positive integer.");
    process.exit(1);
  }

  if (!fs.existsSync(inputFile)) {
    console.error(`File not found: ${inputFile}`);
    process.exit(1);
  }

  if (path.extname(inputFile).toLowerCase() !== ".pdf") {
    console.error("Input file must be a PDF.");
    process.exit(1);
  }

  const inputBytes = fs.readFileSync(inputFile);
  const sourceDoc = await PDFDocument.load(inputBytes);
  const pageCount = sourceDoc.getPageCount();

  if (splitPage >= pageCount) {
    console.error(`Split page must be less than the total page count (${pageCount}).`);
    process.exit(1);
  }

  const firstPartIndices = Array.from({ length: splitPage }, (_, index) => index);
  const secondPartIndices = Array.from(
    { length: pageCount - splitPage },
    (_, index) => splitPage + index,
  );

  const firstOutput = buildOutputName(inputFile, 1, splitPage);
  const secondOutput = buildOutputName(inputFile, splitPage + 1, pageCount);

  await writeSplit(sourceDoc, firstPartIndices, firstOutput);
  await writeSplit(sourceDoc, secondPartIndices, secondOutput);

  console.log(`Created ${firstOutput}`);
  console.log(`Created ${secondOutput}`);
}

main().catch((error) => {
  console.error("Failed to split PDF.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
