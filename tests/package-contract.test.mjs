// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import { test } from "node:test";
import assert from "node:assert/strict";
import { distributionFiles, checkPackedDistribution } from "../constructor/package-contract.mjs";

function fixture() {
  const pkg = { name: "@jeancarloem/formulakit", version: "0.1.0" };
  const manifest = {
    schema: "formulakit-distribution/v1", package: pkg.name, version: pkg.version,
    artifacts: [
      { file: "dist/README.md", size: 1234, hash: "a".repeat(64) },
      { file: "dist/index.mjs", size: 5678, hash: "b".repeat(64) },
    ],
  };
  const packed = {
    ...pkg,
    files: [
      { path: "dist/index.mjs", size: 5678 },
      { path: "README.md", size: 100 },
      { path: "dist/manifest.json", size: 999 },
      { path: "dist/README.md", size: 1234 },
    ],
  };
  return { pkg, manifest, manifestSize: 999, packed };
}

function check({ pkg, manifest, manifestSize, packed }) {
  return checkPackedDistribution(pkg, manifest, manifestSize, packed);
}

test("o manifesto exclui a si mesmo e o pacote inclui o manifesto e o README externo", () => {
  const input = fixture();
  const before = structuredClone(input);
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(distributionFiles(input.pkg, input.manifest),
      new Map([["dist/README.md", 1234], ["dist/index.mjs", 5678]]));
    assert.deepEqual(check(input),
      new Set(["README.md", "dist/manifest.json", "dist/README.md", "dist/index.mjs"]));
    assert.deepEqual(input, before);
  }
});

// Cada teste começa pela mesma seleção válida e muda apenas uma condição.
function reject(label, message, change, checkManifest = false) {
  test(label, () => {
    const input = fixture();
    change(input);
    const before = structuredClone(input);
    if (checkManifest) assert.throws(() => distributionFiles(input.pkg, input.manifest), { message });
    assert.throws(() => check(input), { message });
    assert.deepEqual(input, before);
  });
}

for (const [key, value] of [["schema", "formulakit-distribution/v2"], ["package", "outro"], ["version", "0.1.1"]]) {
  reject("manifesto divergente em " + key, "DIST_IDENTITY_DIVERGENT", ({ manifest }) => { manifest[key] = value; }, true);
}
for (const key of ["name", "version"]) {
  reject("pacote divergente em " + key, "PACKAGE_IDENTITY_DIVERGENT", ({ packed }) => { packed[key] = "outro"; });
}
for (const value of [[], null, {}]) {
  const type = JSON.stringify(value);
  reject("artefatos inválidos " + type, "DIST_EMPTY", ({ manifest }) => { manifest.artifacts = value; }, true);
  reject("seleção inválida " + type, "PACKAGE_FILES_EMPTY", ({ packed }) => { packed.files = value; });
}

const invalidPaths = [
  "", null, 2, "/dist/README.md", "../README.md", "dist/../README.md", "dist/./README.md",
  "dist\\README.md", "dist//README.md", "dist/README//README.md", "dist/", "C:/dist/x",
  "dist/x:y", "dist/x\0y", "dist/x\ny",
];
for (const file of [...invalidPaths, "README.md", "dist/manifest.json"]) {
  reject("caminho recusado no manifesto " + JSON.stringify(file), "DIST_PATH_INVALID",
    ({ manifest }) => { manifest.artifacts[0].file = file; }, true);
}
for (const file of invalidPaths) {
  reject("caminho recusado no pacote " + JSON.stringify(file), "PACKAGE_PATH_INVALID",
    ({ packed }) => { packed.files[1].path = file; });
}
reject("artefato duplicado", "DIST_FILE_DUPLICATE:dist/README.md",
  ({ manifest }) => { manifest.artifacts.push({ ...manifest.artifacts[0] }); }, true);
reject("arquivo duplicado mesmo fora de dist", "PACKAGE_FILE_DUPLICATE:README.md",
  ({ packed }) => { packed.files.push({ ...packed.files[1] }); });
reject("arquivo duplicado em dist", "PACKAGE_FILE_DUPLICATE:dist/README.md",
  ({ packed }) => { packed.files.push({ ...packed.files[3] }); });

for (const hash of ["abc", "a".repeat(63), "a".repeat(65), "A".repeat(64), "z".repeat(64), null]) {
  reject("hash inválido " + hash, "DIST_METADATA_INVALID:dist/README.md",
    ({ manifest }) => { manifest.artifacts[0].hash = hash; }, true);
}
for (const size of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity, NaN, "1234", null]) {
  reject("tamanho de artefato inválido " + size, "DIST_METADATA_INVALID:dist/README.md",
    ({ manifest }) => { manifest.artifacts[0].size = size; }, true);
}
for (const size of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, "999", null]) {
  reject("tamanho de manifesto inválido " + size, "DIST_MANIFEST_SIZE_INVALID",
    (input) => { input.manifestSize = size; });
}
for (const [index, file] of [[0, "dist/index.mjs"], [2, "dist/manifest.json"], [3, "dist/README.md"]]) {
  reject("omissão de " + file, "PACKAGE_DIST_MISSING:" + file, ({ packed }) => { packed.files.splice(index, 1); });
  reject("tamanho divergente de " + file, "PACKAGE_DIST_SIZE:" + file, ({ packed }) => { packed.files[index].size = 0; });
}
reject("artefato excedente", "PACKAGE_DIST_UNEXPECTED:dist/extra.mjs",
  ({ packed }) => { packed.files.push({ path: "dist/extra.mjs", size: 200 }); });
