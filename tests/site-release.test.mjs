// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { browserModules, selectRelease } from "../constructor/site-release.mjs";

const bytes = Buffer.from("pacote de teste");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const integrity = "sha512-" + createHash("sha512").update(bytes).digest("base64");

/** Cria um inventário independente a cada chamada. Tag e registro podem ter revisões distintas. */
function inventory() {
  const latest = "a".repeat(64);
  const history = { latest, releases: [{ label: "v1.2.3", product: "b".repeat(40), digest: latest }] };
  const asset = { name: "jeancarloem-formulakit-1.2.3.tgz", size: bytes.length, digest: "sha256:" + sha256(bytes) };
  const release = { tagName: "v1.2.3", isDraft: false, isPrerelease: false, assets: [asset] };
  const registry = { name: "@jeancarloem/formulakit", version: "1.2.3", gitHead: "c".repeat(40), "dist.integrity": integrity };
  return { history, release, registry };
}

test("a revisão da tag identifica o produto mesmo quando o npm informa outro commit", () => {
  const { history, release, registry } = inventory();
  const selected = selectRelease(history, release, registry);
  assert.equal(selected.commit, history.releases[0].product);
  assert.equal(selected.npmRevision, registry.gitHead);
  assert.equal(selected.documentation, history.latest);
  assert.equal(selected.name, release.assets[0].name);
  delete registry.gitHead;
  assert.equal(selectRelease(history, release, registry).npmRevision, null);
});

const math = "dist/browser/math/advanced/index.mjs";
const text = "dist/browser/text/index.mjs";

/** Simula a extração sem disco. O manifesto fixa os hashes antes de qualquer adulteração. */
function archive() {
  const { history, release, registry } = inventory();
  const selected = selectRelease(history, release, registry);
  const pkg = { name: registry.name, version: registry.version, license: "MPL-2.0" };
  const files = new Map([[math, Buffer.from("export const a = 1;")], [text, Buffer.from("export const b = 2;")]]);
  const artifacts = Array.from(files, ([file, data]) => ({
    file, format: "browser-esm", size: data.length, hash: sha256(data),
  }));
  const manifest = { schema: "formulakit-distribution/v1", package: pkg.name, version: pkg.version, artifacts };
  const calls = [];
  function extract(file) {
    calls.push(file);
    if (file === "package.json") return Buffer.from(JSON.stringify(pkg));
    if (file === "dist/manifest.json") return Buffer.from(JSON.stringify(manifest));
    assert.ok(files.has(file), file);
    return files.get(file);
  }
  return { selected, pkg, files, manifest, calls, extract };
}

test("a demo extrai só as duas entradas de navegador declaradas e seus metadados", () => {
  const { selected, files, calls, extract } = archive();
  const result = browserModules(selected, bytes, extract);
  assert.deepEqual(calls.sort(), ["package.json", "dist/manifest.json", math, text].sort());
  assert.deepEqual(Object.keys(result).sort(), ["math", "text"]);
  for (const [key, file] of [["math", math], ["text", text]]) {
    assert.deepEqual(result[key], { file, source: files.get(file), sha256: sha256(files.get(file)) });
  }
});

test("tamanho, SHA-256 e integridade do npm são verificados antes da primeira extração", () => {
  const { selected, calls, extract } = archive();
  const other = Buffer.alloc(bytes.length);
  for (const patch of [
    { size: bytes.length + 1 }, { sha256: sha256(other) },
    { integrity: "sha512-" + createHash("sha512").update(other).digest("base64") },
  ]) {
    assert.throws(() => browserModules({ ...selected, ...patch }, bytes, extract), { message: "SITE_PACKAGE_INTEGRITY" });
  }
  assert.deepEqual(calls, []);
});

test("identidade ou licença incompatível interrompe a extração antes do manifesto", () => {
  for (const patch of [{ name: "outro" }, { version: "1.2.4" }, { license: "MIT" }]) {
    const { selected, calls, pkg, extract } = archive();
    Object.assign(pkg, patch);
    assert.throws(() => browserModules(selected, bytes, extract), { message: "SITE_PACKAGE_INVALID" });
    assert.deepEqual(calls, ["package.json"]);
  }
});

test("detecta troca de bytes com tamanho preservado e formato errado em cada módulo", () => {
  for (const [key, file] of [["math", math], ["text", text]]) {
    for (const change of ["bytes", "formato"]) {
      const { selected, files, manifest, extract } = archive();
      if (change === "bytes") files.get(file)[0] ^= 1;
      else manifest.artifacts.find((item) => item.file === file).format = "cjs";
      assert.throws(() => browserModules(selected, bytes, extract), { message: "SITE_MODULE_INTEGRITY:" + key });
    }
  }
});
