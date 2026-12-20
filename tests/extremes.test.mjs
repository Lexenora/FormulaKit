// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { createRequire } from "node:module";

const source = process.argv[2] === "--source";
const require = createRequire(import.meta.url);

/** Exercita o código em edição sem escrever em dist ou carregar uma compilação antiga. */
async function carregarFonte(arquivo = "src/math/basic.ts") {
  const result = await build({
    entryPoints: [arquivo], platform: "node", target: "node20",
    bundle: true, format: "esm", write: false, logLevel: "silent",
  });
  return import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].text + "\n//# sourceURL=" + arquivo + ".mjs").toString("base64"));
}

const math = source ? await carregarFonte() : await import("@jeancarloem/formulakit/math/basic");

/** Compara os contratos de valor e de sinal em cada superfície pública. */
function conferirExtremos({ min, max }) {
  const pt = Object.freeze({ locale: "pt-BR" });
  const en = Object.freeze({ locale: "en-US" });
  for (const [texto, simples, brasil, eua] of [
    ["1.234", 1.234, 1234, 1.234], ["1,234", 1.234, 1.234, 1234],
    ["1.234,56", 1234.56, 1234.56, 1234.56], ["1,234.56", 1234.56, 1234.56, 1234.56],
  ]) {
    const lista = Object.freeze([texto]);
    for (const fn of [min, max]) {
      assert.equal(fn(texto), simples);
      assert.equal(fn(lista), simples);
      assert.equal(fn(lista, pt), brasil);
      assert.equal(fn(lista, en), eua);
    }
  }
  assert.equal(min(["1.234", 10], pt), 10);
  assert.equal(max(["1,234", 10], en), 1234);
  for (const [valores, menor, maior] of [
    [[3, -1, 9], -1, 9], [["-2,5", 0, "3.5"], -2.5, 3.5],
    [[0, "-0"], -0, 0], [["-0,00", 0], -0, 0], [[-0], -0, -0],
    [[Number.MAX_VALUE, Number.MIN_VALUE], Number.MIN_VALUE, Number.MAX_VALUE],
  ]) {
    Object.freeze(valores);
    assert.equal(min(valores), menor);
    assert.equal(max(valores), maior);
    assert.equal(min(...valores), menor);
    assert.equal(max(...valores), maior);
  }
}

test("min e max aceitam vetor readonly ou escalares e preservam o sinal de zero", () => {
  conferirExtremos(math);
});

test("nenhum argumento, valor ou buraco inválido é descartado ou convertido", () => {
  const falhar = () => assert.fail("conversão indevida");
  const herdado = Object.setPrototypeOf([1, , 3], { 1: 2 });
  for (const fn of [math.min, math.max]) {
    assert.throws(() => fn(), RangeError);
    assert.throws(() => fn([]), RangeError);
    for (const valor of [
      undefined, null, true, false, 1n, Symbol(), {}, Object(1), { [Symbol.toPrimitive]: falhar },
      NaN, Infinity, -Infinity, " ", "0x10", "1e3", "1.2,3", "9007199254740992", ["2"],
    ]) {
      assert.throws(() => fn([0, valor, 1]), TypeError);
      assert.throws(() => fn(0, valor, 1), TypeError);
    }
    assert.throws(() => fn([1, , 3]), TypeError);
    assert.throws(() => fn(herdado), TypeError);
    assert.throws(() => fn([1], [2]), TypeError);
    assert.throws(() => fn([1], {}, 2), TypeError);
    assert.throws(() => fn(1, { locale: "pt-BR" }), TypeError);
    assert.throws(() => fn([1], { locale: "fr-FR" }), RangeError);
  }
});

test("a coleção é percorrida uma vez e o locale é resolvido uma vez por chamada", () => {
  for (const fn of [math.min, math.max]) {
    const leituras = [0, 0, 0];
    const lista = ["1.234", "-2", 3];
    const vetor = new Array(lista.length);
    lista.forEach((x, i) => Object.defineProperty(vetor, i, { get() { leituras[i]++; return x; } }));
    let consultas = 0;
    const resultado = fn(Object.freeze(vetor), { get locale() { consultas++; return "pt-BR"; } });
    assert.equal(resultado, fn === math.min ? -2 : 1234);
    assert.deepEqual(leituras, [1, 1, 1]);
    assert.equal(consultas, 1);
  }
  const grande = Array(300_000).fill(1);
  grande[0] = -1;
  grande[grande.length - 1] = 2;
  assert.equal(math.min(grande), -1);
  assert.equal(math.max(grande), 2);
});

test("combinações determinísticas coincidem com Math.min e Math.max após normalização", () => {
  const casos = [
    ["-3,5", -3.5], [-1, -1], ["-0", -0], [0, 0], ["+0.000", 0],
    ["1.234", 1.234], ["2,00", 2], ["1,234.56", 1234.56], ["9.876,54", 9876.54],
  ];
  for (const [a, x] of casos) for (const [b, y] of casos) for (const [c, z] of casos) {
    const valores = Object.freeze([a, b, c]);
    for (const nome of ["min", "max"]) {
      const esperado = Math[nome](x, y, z);
      assert.equal(math[nome](valores), esperado);
      assert.equal(math[nome](a, b, c), esperado);
    }
  }
});

test("a amplitude mantém o contrato numérico mesmo quando os extremos aceitam texto", async () => {
  const { range } = source
    ? await carregarFonte("src/statistics/basic.ts")
    : await import("@jeancarloem/formulakit/statistics/basic");
  assert.equal(range(Object.freeze([3, -1, 9])), 10);
  assert.equal(range(new Float64Array([-2, 7])), 9);
  assert.throws(() => range([]), RangeError);
  for (const entrada of [[1, "2"], [Infinity], [NaN], [1, , 3], [false], [null], [[1]], 1, "1"]) {
    assert.throws(() => range(entrada), TypeError);
  }
  let leituras = 0;
  const vetor = [1, 2, 3];
  Object.defineProperty(vetor, 1, { get() { leituras++; return -2; } });
  assert.equal(range(vetor), 5);
  assert.equal(leituras, 1);
});

test("conversões explícitas e operações de domínio estrito preservam os contratos anteriores", async () => {
  const { toInteger, toNumber } = source
    ? await carregarFonte("src/conversion/basic.ts")
    : await import("@jeancarloem/formulakit/conversion/basic");
  assert.equal(toNumber("1e3"), 1000);
  assert.equal(toInteger("0x10"), 16);
  assert.equal(toNumber("9007199254740992"), 9007199254740992);
  for (const valor of ["1,25", " ", "NaN", "Infinity"]) {
    assert.throws(() => toNumber(valor), TypeError);
    assert.throws(() => toInteger(valor), TypeError);
  }
  assert.throws(() => toInteger("9007199254740992"), TypeError);
  assert.throws(() => toInteger(0.5), TypeError);
  assert.throws(() => math.add(1, "2"), TypeError);
  assert.throws(() => math.sum([1, "2"]), TypeError);
  assert.throws(() => math.average(["2"]), TypeError);
  assert.throws(() => math.round("1", 0), TypeError);
});

if (!source) {
  test("matemática e estatística expõem extremos equivalentes nos pacotes", async () => {
    for (const escopo of ["math", "statistics"]) {
      for (const nivel of ["/basic", "/advanced", ""]) {
        const pacote = "@jeancarloem/formulakit";
        const caminho = "/" + escopo + nivel;
        for (const api of [await import(pacote + caminho), require(pacote + caminho), await import(pacote + "/browser" + caminho)]) {
          conferirExtremos(api);
          if (escopo === "statistics") {
            assert.equal(api.range([3, -1, 9]), 10);
            assert.throws(() => api.range([]), RangeError);
            assert.throws(() => api.range([1, "2"]), TypeError);
            assert.throws(() => api.range([Infinity]), TypeError);
          }
        }
      }
    }
  });
}
