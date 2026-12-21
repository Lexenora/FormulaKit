// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import { checkPackedDistribution } from "./package-contract.mjs";
import childProcess from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageData = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const manifestPath = path.join(root, "dist", "manifest.json");
const beforeStat = await stat(manifestPath, { bigint: true });
const before = await readFile(manifestPath);
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("PACKAGE_NPM_CLI_UNAVAILABLE");
const packed = childProcess.spawnSync(process.execPath, [npmCli, "--ignore-scripts", "pack", "--dry-run", "--json"], {
  cwd: root,
  encoding: "utf8",
  env: { ...process.env, npm_config_cache: path.join(root, ".npm-cache"), npm_config_ignore_scripts: "true" },
  shell: false,
});
if (packed.error || packed.status !== 0) throw new Error(`PACKAGE_DRY_RUN_FAILED:${packed.error?.message || packed.stderr || packed.stdout}`);
const packages = JSON.parse(packed.stdout);
if (!Array.isArray(packages) || packages.length !== 1) throw new Error("PACKAGE_DRY_RUN_COUNT");
const [result] = packages;
const afterStat = await stat(manifestPath, { bigint: true });
if (beforeStat.ino !== afterStat.ino || beforeStat.mtimeNs !== afterStat.mtimeNs ||
    !before.equals(await readFile(manifestPath))) throw new Error("PACKAGE_MANIFEST_CHANGED");
const files = checkPackedDistribution(packageData, JSON.parse(before.toString("utf8")), before.length, result);
const prohibited = [".github/", ".ia.rules/", "constructor/", "src/", "tests/"];
const leaked = result.files.map((entry) => String(entry.path || "")).filter((file) => prohibited.some((prefix) => file === prefix.slice(0, -1) || file.startsWith(prefix)));
if (leaked.length) throw new Error(`PACKAGE_INTERNAL_FILE:${leaked.join(",")}`);
for (const file of ["provenance/keys/v1.json", "dist/provenance/index.mjs", "dist/provenance/index.d.ts"]) if (!files.has(file)) throw new Error(`PACKAGE_PROVENANCE_MISSING:${file}`);
for (const file of ["docs/API.md", "docs/formatacao.md"]) {
  if (!files.has(file)) throw new Error(`PACKAGE_DOCUMENTATION_MISSING:${file}`);
}
for (const file of ["dist/dslens/index.mjs", "dist/dslens/index.cjs", "dist/browser/dslens/index.mjs",
  "dist/dslens/index.d.ts", "dist/types/dslens.d.ts", "dist/source/dslens.ts"]) {
  if (!files.has(file)) throw new Error(`PACKAGE_DSLENS_MISSING:${file}`);
}
if ([...files].some((file) => file.startsWith("node_modules/"))) throw new Error("PACKAGE_BUNDLED_DEPENDENCY");
console.log(JSON.stringify({ code: "FORMULAKIT_PACKAGE_OK", files: result.files.length, name: result.name, version: result.version }));
