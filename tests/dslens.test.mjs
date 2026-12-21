// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/implementacoes.md

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const json = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const peer = "@jeancarloem/dslens";
const root = "@jeancarloem/formulakit";

test("DSLens fica restrito ao adaptador e à versão oficial homologada", () => {
  const pkg = json("../package.json");
  const lock = json("../package-lock.json").packages["node_modules/" + peer];
  const origin = "https://github.com/Lexenora/DSLens/releases/download/v0.1.0/jeancarloem-dslens-0.1.0.tgz";
  assert.equal(pkg.peerDependencies[peer], "0.1.0");
  assert.equal(pkg.peerDependenciesMeta[peer].optional, true);
  assert.equal(pkg.dependencies?.[peer], undefined);
  assert.equal(pkg.optionalDependencies?.[peer], undefined);
  assert.equal(pkg.devDependencies[peer], origin);
  assert.equal(lock.resolved, origin);
  assert.equal(lock.version, "0.1.0");
  assert.equal(lock.license, "MPL-2.0");
  assert.equal(lock.integrity, "sha512-bALiqL7e15XNAMddzENFiIHhTGxuj87t/Untm/prYGVd+05yiegxiYH1UKjXD0dDSD86OVHYKDsM80AIpnaZHw==");
  const adapters = [];
  for (const { file } of json("../dist/manifest.json").artifacts) {
    if (!/\.(?:mjs|js|cjs)$/u.test(file)) continue;
    const code = readFileSync(new URL("../" + file, import.meta.url), "utf8");
    if (code.includes(peer)) adapters.push(file);
  }
  assert.deepEqual(adapters.sort(), [
    "dist/browser/dslens/index.js", "dist/browser/dslens/index.mjs",
    "dist/dslens/index.cjs", "dist/dslens/index.js", "dist/dslens/index.mjs",
  ]);
});

// Vetores de contrato independentes do resultado usado na comparação diferencial.
const fixed = [
  ['${"https://api.example.com/data"}.items[0].download.url',
    { url: "https://api.example.com/data", path: ".items[0].download.url", request: null }],
  ['${"https://example.org/dados.json"}.cidade',
    { url: "https://example.org/dados.json", path: ".cidade", request: null }],
  ['${"https://example.org"; request={"method":"POST","body":{"encoding":"json","value":{"id":1}}}}.result',
    { url: "https://example.org", path: ".result", request: {
      method: "POST", query: Object.create(null), headers: Object.create(null), body: { encoding: "json", value: { id: 1 } },
    } }],
  ["", null],
  ["texto comum", null],
  ['${"https://example.org"}', null],
];
const variants = new Set([
  '${"https://exämple.org/dados.json"}.cidadë',
  '${"https://example.org/数据.json"}.数据',
  '${"https://example.org/emoji.json"}.🎉',
  '${"https://example.org/dados.json"}.cafe\u0301',
  '\0', " ".repeat(4096),
]);
// Um prefixo pode ser outra expressão válida. O parser oficial decide cada caso.
for (const [source, expected] of fixed) {
  if (expected === null) continue;
  for (let end = 0; end < source.length; end++) variants.add(source.slice(0, end));
}

test("imports e análise DSLens não fazem requisições", async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "fetch");
  let attempts = 0;
  try {
    Object.defineProperty(globalThis, "fetch", { configurable: true, value() {
      attempts++;
      throw new Error("A análise não pode chamar fetch");
    } });
    await t.test("a raiz não exporta o parser em ESM nem em CommonJS", async () => {
      for (const api of [await import(root), require(root)]) {
        assert.equal("parseDslExpression" in api, false);
        assert.equal(api.math.clamp(15, 0, 10), 10);
      }
    });
    const official = (await import(peer)).parseDslExpression;
    const adapters = [
      ["ESM", await import(root + "/dslens")],
      ["CommonJS", require(root + "/dslens")],
      ["entrada de navegador em Node", await import(root + "/browser/dslens")],
    ];
    for (const [name, api] of adapters) {
      await t.test(name + " preserva o contrato e os casos inválidos", () => {
        assert.deepEqual(Object.keys(api), ["parseDslExpression"]);
        for (const [source, expected] of fixed) {
          const result = api.parseDslExpression(source);
          assert.deepEqual(result, expected, source);
          assert.deepEqual(result, official(source), source);
        }
      });
      await t.test(name + " acompanha a fonte em Unicode e em cada truncamento", () => {
        for (const source of variants) {
          assert.deepEqual(api.parseDslExpression(source), official(source), JSON.stringify(source));
        }
      });
    }
    assert.equal(attempts, 0);
  } finally {
    if (previous) Object.defineProperty(globalThis, "fetch", previous);
    else delete globalThis.fetch;
  }
});
