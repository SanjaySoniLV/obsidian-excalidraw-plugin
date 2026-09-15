// Copies a local build of the zsviczian/excalidraw fork over the npm copy that
// rollup.config.mjs embeds, so `npm run build` produces a plugin carrying local
// Excalidraw changes. rollup reads fixed node_modules paths, so replacing the
// four dist/obsidian files is the smallest change that keeps its config intact.
//
// Usage: node scripts/use-local-excalidraw.mjs [path-to-excalidraw-repo]
// Default repo path: ../excalidraw (a sibling checkout).
import fs from "fs";
import path from "path";
import crypto from "crypto";

const repo = path.resolve(process.argv[2] ?? "../excalidraw");
const source = path.join(repo, "packages/excalidraw/dist/obsidian");
const target = path.resolve("node_modules/@zsviczian/excalidraw/dist/obsidian");
const files = [
  "excalidraw.production.min.js",
  "excalidraw.production.min.css",
  "excalidraw.development.js",
  "excalidraw.development.css",
];

if (!fs.existsSync(target)) {
  throw new Error(`missing ${target}; run npm ci first`);
}
for (const file of files) {
  const from = path.join(source, file);
  if (!fs.existsSync(from)) {
    throw new Error(`missing ${from}; run node scripts/buildObsidianPackage.js in the excalidraw repo`);
  }
  fs.copyFileSync(from, path.join(target, file));
  const hash = crypto.createHash("sha256").update(fs.readFileSync(from)).digest("hex");
  console.log(`${file}  ${hash}`);
}
