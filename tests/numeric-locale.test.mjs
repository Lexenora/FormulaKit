// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: ["src/numeric-locale.ts"], platform: "node", target: "node20",
  bundle: true, format: "cjs", write: false, logLevel: "silent",
});

function load(intl) {
  const module = { exports: {} };
  runInNewContext(bundle.outputFiles[0].text, { module, Intl: intl });
  return module.exports.resolveNumericGroup;
}

test("sem preferência explícita o resultado independe de Intl", () => {
  for (const intl of [undefined, {}, Intl]) {
    const resolve = load(intl);
    assert.equal(resolve(), undefined);
    assert.equal(resolve(Object.freeze({})), undefined);
    assert.equal(resolve({ locale: undefined }), undefined);
    if (intl !== Intl) assert.throws(() => resolve({ locale: "en-US" }));
  }
});

test("as partes do formato identificam convenções de milhar compatíveis", () => {
  const resolve = load(Intl);
  for (const [locale, group] of [["pt-BR", "."], ["en-US", ","], ["de-DE", "."], ["en-gb", ","]]) {
    assert.equal(resolve(Object.freeze({ locale })), group, locale);
  }
});

test("configurações inválidas ou incompatíveis não usam o locale do sistema", () => {
  const resolve = load(Intl);
  for (const options of [null, 1, "pt-BR", [], true, () => {}]) assert.throws(() => resolve(options));
  for (const locale of [null, 1, false, [], {}, ["pt-BR"], "", "pt_BR", "zz-ZZ", "fr-FR", "en-IN", "ar-EG-u-nu-arab"]) {
    assert.throws(() => resolve({ locale }), JSON.stringify(locale));
  }
});

test("formatToParts governa o resultado e a falta de suporte é diagnosticada", () => {
  let calls = 0;
  class Format {
    static supportedLocalesOf() { return ["en-US"]; }
    formatToParts(value) {
      calls++;
      return new Intl.NumberFormat("pt-BR", { useGrouping: true }).formatToParts(value);
    }
  }
  const resolve = load({ NumberFormat: Format });
  assert.equal(resolve({ locale: "en-US" }), ".");
  assert.equal(calls, 1);
  class Incomplete {
    static supportedLocalesOf() { return ["en-US"]; }
  }
  assert.throws(() => load({ NumberFormat: Incomplete })({ locale: "en-US" }));
});

test("a ausência de recursos de Intl gera diagnóstico explícito", () => {
  for (const intl of [undefined, null, {}, { NumberFormat: class {} }]) {
    const resolve = load(intl);
    assert.equal(resolve(), undefined);
    assert.throws(() => resolve({ locale: "pt-BR" }), /Intl\.NumberFormat/);
  }
  const resolve = load(Intl);
  assert.throws(() => resolve(null), { name: "TypeError" });
  assert.throws(() => resolve({ locale: 0 }), { name: "TypeError" });
  assert.throws(() => resolve({ locale: "zz-ZZ" }), { name: "RangeError" });
});

test("partes truncadas, duplicadas, trocadas ou não ASCII são recusadas", () => {
  for (const locale of ["en-US", "pt-BR"]) {
    const original = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(1234567.8);
    let parts = original;
    class Format {
      static supportedLocalesOf() { return [locale]; }
      formatToParts() { return parts; }
    }
    const resolve = load({ NumberFormat: Format });
    assert.equal(resolve({ locale }), original[1].value);
    for (const [index, part] of original.entries()) {
      for (const replacement of [
        [], [part, part], [{ ...part, type: "literal" }], [{ ...part, value: "１" }],
        [{ ...part, value: part.value === "." ? "," : "." }],
      ]) {
        parts = original.slice();
        parts.splice(index, 1, ...replacement);
        assert.throws(() => resolve({ locale }), { name: "RangeError" });
      }
    }
  }
});
