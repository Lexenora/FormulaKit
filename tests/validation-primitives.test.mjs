// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import test from "node:test";

// A suíte regular usa o pacote reconstruído. O verificador local de edição
// usa a fonte explicitamente para não validar uma distribuição desatualizada.
async function loadSource() {
  const { build } = await import("esbuild");
  const bundle = await build({
    entryPoints: ["src/validation/basic.ts"], platform: "node", target: "node20",
    bundle: true, format: "esm", write: false, logLevel: "silent",
  });
  return import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
}

const validation = process.argv[2] === "--source"
  ? await loadSource()
  : await import("../dist/validation/index.mjs");

const conversor = () => assert.fail("O predicado tentou converter um objeto");
const entradas = [
  { valores: [true], isBool: true, isTrue: true, isStr: false },
  { valores: [false], isBool: true, isTrue: false, isStr: false },
  { valores: [1], isBool: false, isTrue: true, isStr: false },
  { valores: ["", " ", "0", "1", "true", "false", "Sim", "😀"], isBool: false, isTrue: false, isStr: true },
  {
    valores: [
      0, -0, -1, 2, 1 + Number.EPSILON, NaN, Infinity, -Infinity, 0n, 1n, null, undefined,
      Symbol("1"), [], [1], {}, Object.create(null), Object(true), Object(false), Object(1),
      Object(""), Object("true"), conversor, { valueOf: conversor, toString: conversor },
      { [Symbol.toPrimitive]: conversor },
    ],
    isBool: false, isTrue: false, isStr: false,
  },
];

for (const nome of ["isBool", "isTrue", "isStr"]) {
  test(`${nome} distingue primitivos de representações e objetos sem coerção`, () => {
    assert.equal(typeof validation[nome], "function", `Exportação ausente: ${nome}`);
    let caso = 0;
    for (const grupo of entradas) {
      for (const valor of grupo.valores) {
        caso += 1;
        assert.equal(validation[nome](valor), grupo[nome], `${nome}, caso ${caso}`);
      }
    }
  });
}

test("isEmpty distingue strings em branco e não converte outros valores", () => {
  for (const valor of ["", " ", "\t\n", "\u00A0", "\uFEFF", " \u2003 "]) {
    assert.equal(validation.isEmpty(valor), true);
  }
  for (const valor of ["0", "false", "\u200B", " a ", true, false, 0, -0, NaN, 0n, Symbol(), [], {}, Object(""), Object(false), conversor, { [Symbol.toPrimitive]: conversor }]) {
    assert.equal(validation.isEmpty(valor), false);
  }
});

test("isEmpty combina as opções independentes para null e undefined", () => {
  assert.equal(validation.isEmpty(null), true);
  assert.equal(validation.isEmpty(undefined), true);
  for (const nulo of [undefined, false, true]) {
    for (const ausente of [undefined, false, true]) {
      const opcoes = {};
      if (nulo !== undefined) opcoes.nullIsEmpty = nulo;
      if (ausente !== undefined) opcoes.undefinedIsEmpty = ausente;
      Object.freeze(opcoes);
      assert.equal(validation.isEmpty(null, opcoes), nulo !== false);
      assert.equal(validation.isEmpty(undefined, opcoes), ausente !== false);
      assert.equal(validation.isEmpty("  ", opcoes), true);
      assert.equal(validation.isEmpty(false, opcoes), false);
    }
  }
});

test("isEmpty rejeita configuração inválida antes de classificar o valor", () => {
  assert.equal(typeof validation.isEmpty, "function");
  const invalidas = [null, [], 1, "true", false, conversor];
  for (const nome of ["nullIsEmpty", "undefinedIsEmpty"]) {
    for (const valor of [null, 0, 1, "false", Object(false), [], {}]) invalidas.push({ [nome]: valor });
  }
  for (const opcoes of invalidas) {
    for (const entrada of [null, undefined, " ", 0]) {
      assert.throws(() => validation.isEmpty(entrada, opcoes), TypeError);
    }
  }
});

function verificarNumericos(api) {
  const pt = Object.freeze({ locale: "pt-BR" });
  const en = Object.freeze({ locale: "en-US" });
  for (const [valor, inteiro, decimal, opcoes] of [
    [0, true, false], [-0, true, false], [2.5, false, true], [1e25, true, false],
    [" -002 ", true, false], ["2,00", true, true], ["+2.00", true, true],
    ["1.234", false, true], ["1,234", false, true], ["1.234", true, false, pt],
    ["1.234", false, true, en], ["1,234", true, false, en], ["1,234", false, true, pt],
    ["1.234.567", true, false], ["-1,234,567", true, false, pt],
    ...[undefined, pt, en].flatMap((perfil) => [
      ["1.234,56", false, true, perfil], ["1,234.56", false, true, perfil],
      ["-2.000,00", true, true, perfil], ["-0.03", false, true, perfil],
    ]),
  ]) {
    assert.equal(api.isNum(valor, opcoes), true);
    assert.equal(api.isInt(valor, opcoes), inteiro);
    assert.equal(api.isFloat(valor, opcoes), decimal);
  }

  for (const nome of ["isNum", "isInt", "isFloat"]) {
    const fn = api[nome];
    for (const valor of [
      "", " ", null, undefined, true, false, NaN, Infinity, -Infinity, 1n, Symbol(), [1],
      Object(1), { [Symbol.toPrimitive]: conversor }, "1e3", "0xff", "12.3.4", "9007199254740992",
    ]) {
      assert.equal(fn(valor), false, nome);
    }
    for (const opcoes of [null, [], false, { locale: "pt_BR" }, { locale: "fr-FR" }]) {
      for (const valor of [0, null, "1,234"]) assert.throws(() => fn(valor, opcoes), nome);
    }
    let leituras = 0;
    assert.equal(fn("2,00", { get locale() { leituras++; return "pt-BR"; } }), true);
    assert.equal(leituras, 1, nome);
  }
}

test("isNum, isInt e isFloat preservam valor integral e fração explícita", () => {
  verificarNumericos(validation);
});

if (process.argv[2] !== "--source") {
  test("predicados preservam as regras em todos os níveis ESM, CommonJS e navegador", async () => {
    const { createRequire } = await import("node:module");
    const require = createRequire(import.meta.url);
    for (const nivel of ["/basic", "/advanced", ""]) {
      const pacote = "@jeancarloem/formulakit";
      const caminho = "/validation" + nivel;
      const modulos = [await import(pacote + caminho), require(pacote + caminho), await import(pacote + "/browser" + caminho)];
      for (const api of modulos) {
        verificarNumericos(api);
        for (const grupo of entradas) {
          for (const valor of grupo.valores) {
            for (const nome of ["isBool", "isTrue", "isStr"]) assert.equal(api[nome](valor), grupo[nome]);
          }
        }
        assert.equal(api.isEmpty("  "), true);
        assert.equal(api.isEmpty(null, { nullIsEmpty: false }), false);
        assert.equal(api.isEmpty(undefined, { undefinedIsEmpty: false }), false);
        assert.equal(api.isEmpty(0), false);
      }
    }
  });
}
