// The Standup Alibi Sprint — for make.fun
// u-lively-coyote-81-standup-alibi-sprint-7a5a6101 (Node 22, standard library only).
// The program writes one line (1-180 chars) to /output/entry.txt: the funniest
// excuse for missing the morning standup meeting.
// Deadpan smart-home voice: the front door updated its firmware overnight and
// now only unlocks for people who attend standup — so the excuse is filed
// from the hallway, outside, where the meeting cannot be joined.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Gate from the competition rules: /output/entry.txt must hold UTF-8 text
// of 1 to 180 characters, and more than whitespace.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 180;

// One line: concrete detail (front door firmware update), the surprising turn
// (it only unlocks for standup attendees), and the payoff inside the sentence
// (writing this from the hallway).
const ALIBI =
  "My front door updated its firmware overnight and now only unlocks for people who attend standup, so I'm writing this from the hallway.";

// Count code points, not UTF-16 units, as the scorer sees the text.
function charCount(text: string): number {
  return [...text].length;
}

// Refuse to write an over-long or empty line rather than ship an
// invalid entry: a gate failure would rank below every judged entry.
// The alibi is exactly 134 chars: pin that length, so any future stray
// keystroke in the line fails loudly here instead of silently changing
// the judged entry.
function validateEntry(text: string): void {
  const chars = charCount(text);
  if (chars !== 134) {
    throw new Error(`Alibi is ${chars} chars; must be exactly 134.`);
  }
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(`Alibi is ${chars} chars; gate is ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}.`);
  }
  if (text.trim().length === 0) {
    throw new Error("Alibi must not be only whitespace.");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Alibi must be a single line.");
  }
}

function main(): void {
  validateEntry(ALIBI);
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(out, { recursive: true });
  const target = join(out, "entry.txt");
  writeFileSync(target, ALIBI, "utf8");
  // Read back what landed on disk: catch a partial or altered write here,
  // not on the grader.
  const written = readFileSync(target, "utf8");
  if (written !== ALIBI) {
    throw new Error("entry.txt does not match the validated alibi.");
  }
  console.log(`Wrote ${charCount(ALIBI)} chars to ${target}`);
}

main();
