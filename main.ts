/**
 * Last Words at 1 Percent — make.fun entry.
 *
 * A phone's final words as its battery touches 1%: one line, under
 * 200 characters. The program validates the line against the bounty
 * gate (1-200 chars, single line, non-blank, no surrounding
 * whitespace, terminal punctuation, no control characters), writes it to
 * /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt), then reads
 * the file back and verifies the round-trip byte for byte.
 *
 * Run: node main.ts
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry. Drafted against the judge brief: the phone's own voice,
// a specific true detail (the 2 a.m. screen-time report), a setup and
// a punchline, no charger-begging, no recycled joke.
const LAST_WORDS =
  "Your 2 a.m. screen-time report dies with me tonight. Some secrets are worth the dark.";

const MAX_CHARS = 200;
const OUTPUT_FILE = "entry.txt";

function validateLine(line: string): void {
  if (line.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only whitespace");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `entry line is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  if (!/[.!?…]$/.test(line)) {
    throw new Error("entry line must end with terminal punctuation");
  }
  // No control characters: the gate reads the file as plain UTF-8 text.
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      throw new Error("entry line must not contain control characters");
    }
  }
}

function main(): void {
  validateLine(LAST_WORDS);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, OUTPUT_FILE);

  writeFileSync(outPath, LAST_WORDS, "utf8");

  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== LAST_WORDS) {
    throw new Error(`read-back mismatch in ${outPath}`);
  }

  console.log(`Wrote ${LAST_WORDS.length} characters to ${outPath}`);
  console.log(LAST_WORDS);
}

main();
