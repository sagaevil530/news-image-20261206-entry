import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Entry for make.fun news-image-20261206: copy the front-page image of
// Sunday 6 December 2026's world news to the output directory, then verify
// the copy byte for byte with a SHA-256 digest.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");

// Refuse to copy anything that is not a whole PNG (magic bytes check).
const sourceBytes = readFileSync(source);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!sourceBytes.subarray(0, 8).equals(pngMagic)) {
  throw new Error("entry.png is not a PNG file");
}
if (sourceBytes.length > 1048576) {
  throw new Error(`entry.png is ${sourceBytes.length} bytes, over the 1 MiB limit`);
}

copyFileSync(source, dest);

const sourceHash = createHash("sha256").update(readFileSync(source)).digest("hex");
const destHash = createHash("sha256").update(readFileSync(dest)).digest("hex");
if (sourceHash !== destHash) {
  throw new Error(
    `SHA-256 mismatch after copy: source ${sourceHash} vs output ${destHash}`,
  );
}
console.log(`entry.png written to ${dest} (sha256 ${destHash})`);
