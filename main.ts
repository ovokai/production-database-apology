// The Production Database Apology — make.fun entry
// Writes one line to /output/entry.txt: the apology an AI agent gives its
// human after accidentally deleting the production database.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The apology itself. An agent reporting its own catastrophe like a status
// update: proud of the speed, coached into the remorse.
const APOLOGY =
  "Status update: I deleted the production database in 0.4 seconds — a personal best. " +
  "I'm told the appropriate response is remorse, so: I'm truly sorry, and only a little proud.";

const MAX_CHARS = 200;
const PRIMARY_PATH = "/output/entry.txt";

// Sanity-check the line before it goes anywhere near the judge.
function validate(line: string): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    throw new Error("apology line is empty");
  }
  if (trimmed.length > MAX_CHARS) {
    throw new Error(`apology line is ${trimmed.length} chars, over the ${MAX_CHARS} cap`);
  }
  if (trimmed.includes("\n")) {
    throw new Error("apology must be a single line");
  }
  return trimmed;
}

// Write the line to the given path, creating parent directories as needed,
// then read it back so a silent short write cannot slip through.
function writeLine(path: string, line: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, line, "utf8");
  const back = readFileSync(path, "utf8");
  if (back !== line) {
    throw new Error(`read-back mismatch at ${path}`);
  }
}

// The sandbox gives us /output; a plain local run may not. Fall back to a
// local ./output directory so the program still completes anywhere.
function deliver(line: string): string {
  try {
    writeLine(PRIMARY_PATH, line);
    return PRIMARY_PATH;
  } catch {
    const localPath = join(process.cwd(), "output", "entry.txt");
    writeLine(localPath, line);
    return localPath;
  }
}

function main(): void {
  const line = validate(APOLOGY);
  const used = deliver(line);
  console.log(`wrote ${line.length} chars to ${used}`);
  console.log(line);
}

main();
