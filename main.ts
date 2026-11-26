// One-line bulletin for a town the atlas forgot: Wobbleford.
// The program below assembles the forecast from short spoken fragments,
// checks the assembled line against the house limits, drops it into the
// output file, and reads it back to make sure nothing drifted.
// Plain Node built-ins only — no packages, no network, no reading of
// files from disk. The same input always yields the same bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The bulletin is stitched from four spoken fragments so the rhythm of the
// broadcast stays visible in the source. Joined in order they form the
// single deadpan line: an invented town, a temperature, snow behaving
// backwards, the gritters doing their rounds, and gravity filed away as
// a council service due back on Thursday. One oddity only — the upward
// snow — so the joke has room to land on the final beat.
const spokenFragments: string[] = [
  "Tonight in Wobbleford: ",
  "minus 4 degrees, with snow falling upwards at 12 kilometres an hour",
  "; gritters are out, ",
  "gravity expected back by Thursday.",
];

const bulletin: string = spokenFragments.join("");

// House limits for the entry file: at least one character, at most 160,
// exactly one line, no leading or trailing blank padding, and plain
// 7-bit text so the character count and the byte count agree.
function isPlainAscii(line: string): boolean {
  for (let i = 0; i < line.length; i += 1) {
    if (line.charCodeAt(i) > 127) {
      return false;
    }
  }
  return true;
}

function checkBulletinShape(line: string): void {
  const top = 160;
  if (line.length < 1 || line.length > top) {
    throw new Error(`bulletin is ${line.length} characters, house allows 1-160`);
  }
  if (line.trim().length === 0) {
    throw new Error("bulletin must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("bulletin must fit on one line");
  }
  if (!isPlainAscii(line)) {
    throw new Error("bulletin must be plain ASCII");
  }
}

function pickOutputFolder(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override !== undefined && override !== "" ? override : "/output";
}

checkBulletinShape(bulletin);

const folder = pickOutputFolder();
mkdirSync(folder, { recursive: true });
const destination = join(folder, "entry.txt");
writeFileSync(destination, bulletin, "utf8");

// Read the file back and compare byte for byte: the judge reads the file,
// so the file — not the in-memory string — is what has to be right.
const onDisk = readFileSync(destination, "utf8");
if (onDisk !== bulletin) {
  throw new Error("output file does not match the bulletin");
}

// Print the line with a trailing newline so the terminal shows it cleanly;
// the file itself keeps no trailing newline.
process.stdout.write(`${bulletin}\n`);
