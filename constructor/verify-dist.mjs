// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import crypto from "node:crypto";
import { distributionFiles } from "./package-contract.mjs";
import { readFile, lstat, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const dist = path.join(root, "dist");
if (!(await lstat(dist)).isDirectory()) throw new Error("DIST_DIRECTORY_INVALID");
const pending = ["dist"];
const inventory = new Set();
while (pending.length) {
  const directory = pending.pop();
  for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) {
    const file = directory + "/" + entry.name;
    if (entry.isDirectory()) pending.push(file);
    else if (entry.isFile()) inventory.add(file);
    else throw new Error(`DIST_ENTRY_INVALID:${file}`);
  }
}
const manifest = JSON.parse(await readFile(path.join(root, "dist", "manifest.json"), "utf8"));
const declared = distributionFiles(pkg, manifest);
inventory.delete("dist/manifest.json");
for (const file of declared.keys()) {
  if (!inventory.delete(file)) throw new Error(`DIST_FILE_MISSING:${file}`);
}
if (inventory.size) throw new Error(`DIST_FILE_UNEXPECTED:${inventory.values().next().value}`);
const ids = new Set();
for (const artifact of manifest.artifacts) {
  const file = path.resolve(root, artifact.file); if (!file.startsWith(path.join(root, "dist") + path.sep)) throw new Error(`DIST_PATH_INVALID:${artifact.file}`);
  const bytes = await readFile(file); const hash = crypto.createHash("sha256").update(bytes).digest("hex"); if (hash !== artifact.hash || bytes.length !== artifact.size) throw new Error(`DIST_INTEGRITY_INVALID:${artifact.file}`);
  const text = bytes.toString("utf8"); const match = /\/\*# FormulaKitSignature\/v1\n([^\n]+)\n#\*\//u.exec(text); const signature = match ? JSON.parse(match[1]) : artifact.format === "sourcemap" || artifact.file.endsWith(".json") ? JSON.parse(text).x_formulakit_signature : undefined; if (!signature) throw new Error(`DIST_SIGNATURE_MISSING:${artifact.file}`); if (JSON.stringify(signature) !== JSON.stringify(artifact.signature)) throw new Error(`DIST_SIGNATURE_DIVERGENT:${artifact.file}`);
  const { h, ...unsigned } = signature; const expected = crypto.createHash("sha256").update(JSON.stringify(unsigned)).digest("hex"); if (h !== expected) throw new Error(`DIST_SIGNATURE_HASH_INVALID:${artifact.file}`); if (ids.has(signature.id)) throw new Error(`DIST_ID_DUPLICATE:${signature.id}`); ids.add(signature.id);
}
// Pré-empacotamento deve preservar a saída JSON e o nome do tarball do npm.
if (process.env.npm_lifecycle_event !== "prepare") console.log(JSON.stringify({ code: "FORMULAKIT_DIST_OK", artifacts: manifest.artifacts.length }));
