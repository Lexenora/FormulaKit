// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

function validPath(file) {
  return typeof file === "string" && file.split("/").every((part) =>
    part && part !== "." && part !== ".." && !/[\\:\x00-\x1f]/u.test(part));
}

/** Confere a identidade e os caminhos do manifesto antes de acessar qualquer artefato. */
export function distributionFiles(pkg, manifest) {
  if (manifest?.schema !== "formulakit-distribution/v1" ||
      manifest.package !== pkg.name || manifest.version !== pkg.version) {
    throw new Error("DIST_IDENTITY_DIVERGENT");
  }
  if (!Array.isArray(manifest.artifacts) || !manifest.artifacts.length) throw new Error("DIST_EMPTY");
  const expected = new Map();
  for (const artifact of manifest.artifacts) {
    const { file, size, hash } = artifact ?? {};
    if (!validPath(file) || !file.startsWith("dist/") || file === "dist/manifest.json") {
      throw new Error("DIST_PATH_INVALID");
    }
    if (expected.has(file)) throw new Error(`DIST_FILE_DUPLICATE:${file}`);
    if (!Number.isSafeInteger(size) || size < 0 || typeof hash !== "string" || !/^[a-f0-9]{64}$/u.test(hash)) {
      throw new Error(`DIST_METADATA_INVALID:${file}`);
    }
    expected.set(file, size);
  }
  return expected;
}

/** Exige a correspondência exata de caminhos e tamanhos de dist com a seleção do npm. */
export function checkPackedDistribution(pkg, manifest, manifestSize, packed) {
  const expected = distributionFiles(pkg, manifest);
  if (!Number.isSafeInteger(manifestSize) || manifestSize <= 0) throw new Error("DIST_MANIFEST_SIZE_INVALID");
  expected.set("dist/manifest.json", manifestSize);
  if (packed?.name !== pkg.name || packed.version !== pkg.version) throw new Error("PACKAGE_IDENTITY_DIVERGENT");
  if (!Array.isArray(packed.files) || !packed.files.length) throw new Error("PACKAGE_FILES_EMPTY");
  const files = new Set();
  for (const entry of packed.files) {
    const file = entry?.path;
    if (!validPath(file)) {
      throw new Error("PACKAGE_PATH_INVALID");
    }
    if (files.has(file)) throw new Error(`PACKAGE_FILE_DUPLICATE:${file}`);
    files.add(file);
    if (!file.startsWith("dist/")) continue;
    if (!expected.has(file)) throw new Error(`PACKAGE_DIST_UNEXPECTED:${file}`);
    if (entry.size !== expected.get(file)) throw new Error(`PACKAGE_DIST_SIZE:${file}`);
    expected.delete(file);
  }
  if (expected.size) throw new Error(`PACKAGE_DIST_MISSING:${expected.keys().next().value}`);
  return files;
}
