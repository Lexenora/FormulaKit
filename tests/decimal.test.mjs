// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

// Exercita o módulo interno sem publicá-lo como subpath nem gravar arquivos.
const bundle = await build({
  entryPoints: ["src/decimal.ts"], platform: "node", target: "node20",
  bundle: true, format: "esm", write: false, logLevel: "silent",
});
const { analyzeDecimal } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));

test("análise decimal preserva a presença de fração e o sinal do zero", () => {
  for (const [input, value, decimal] of [
    [0, 0, false], [-0, -0, false], [1.25, 1.25, true], [1e25, 1e25, false],
    [Number.MIN_VALUE, Number.MIN_VALUE, true], [Number.MAX_VALUE, Number.MAX_VALUE, false],
    [" -0 ", -0, false], ["-0,00", -0, true], [" +002.00 ", 2, true], ["0123", 123, false],
    ["1.234.567", 1234567, false], ["-1,234,567", -1234567, false],
    ["9007199254740991", Number.MAX_SAFE_INTEGER, false], ["-9007199254740991", Number.MIN_SAFE_INTEGER, false],
    ["0." + "0".repeat(323) + "5", Number.MIN_VALUE, true],
  ]) {
    assert.deepEqual(analyzeDecimal(input), { value, decimal });
  }
});

test("os perfis sem preferência, pt-BR e en-US só desambiguam grupos válidos", () => {
  for (const [input, padrao, pt, en, agrupamento] of [
    ["1.234", 1.234, 1234, 1.234, "."], ["1,234", 1.234, 1.234, 1234, ","],
    ["1.234,56", 1234.56, 1234.56, 1234.56], ["1,234.56", 1234.56, 1234.56, 1234.56],
    ["1234.567", 1234.567, 1234.567, 1234.567], ["12,34", 12.34, 12.34, 12.34],
    ["-12.345.678,90", -12345678.9, -12345678.9, -12345678.9],
  ]) {
    for (const [group, value] of [[undefined, padrao], [".", pt], [",", en]]) {
      assert.deepEqual(analyzeDecimal(input, group), { value, decimal: !agrupamento || group !== agrupamento }, input);
    }
  }
  assert.deepEqual(analyzeDecimal("1.000", "."), { value: 1000, decimal: false });
  assert.deepEqual(analyzeDecimal("1.000", ","), { value: 1, decimal: true });
});

test("valores inválidos não são convertidos nem aceitos parcialmente", () => {
  const falhar = () => assert.fail("conversor executado");
  for (const value of [
    NaN, Infinity, -Infinity, false, true, null, undefined, 1n, Symbol(), [1], Object(1), Object("1"),
    { valueOf: falhar, toString: falhar, [Symbol.toPrimitive]: falhar }, "", "  ", "+", "-", ".", ",",
    ".5", "1.", "1,", "1e2", "0x10", "0b1", "0o7", "Infinity", "NaN", "1 000", "1\u00a0000",
    "١٢", "２", "−1", "--1", "+-1", "12..234", "1,2,3", "1.23.456", "1234,567,890",
    "1.23,45", "1,23.45", "1.234,56.7", "1,234.56,7", "1,234.5.6", "1.2a", "1_000",
    "9007199254740992", "-9.007.199.254.740.992", "9007199254740992.00", "9".repeat(400),
    "-0." + "0".repeat(400) + "1",
  ]) {
    for (const group of [undefined, ".", ","]) assert.equal(analyzeDecimal(value, group), null);
  }
});

test("vetores gerados preservam valor e escala declarada nos dois sentidos de agrupamento", () => {
  for (const sinal of ["", "+", "-"]) {
    for (const inicial of ["1", "21", "312"]) {
      for (const grupo of ["000", "001", "999"]) {
        for (const fracao of ["0", "01", "123", "4321"]) {
          const value = Number(sinal + inicial + grupo + "." + fracao);
          for (const [milhar, decimal] of [[",", "."], [".", ","]]) {
            const entrada = sinal + inicial + milhar + grupo + decimal + fracao;
            for (const perfil of [undefined, ".", ","]) {
              assert.deepEqual(analyzeDecimal(entrada, perfil), { value, decimal: true }, entrada);
              const malformada = sinal + inicial + milhar + grupo.slice(1) + decimal + fracao;
              assert.equal(analyzeDecimal(malformada, perfil), null, malformada);
            }
          }
        }
      }
    }
  }
});

test("todas as sequências curtas de 0, 1, ponto e vírgula seguem a gramática", () => {
  // Oráculo declarativo independente da busca por posições usada no analisador.
  const dotGroup = /^[01]{1,3}(?:\.[01]{3})+$/;
  const commaGroup = /^[01]{1,3}(?:,[01]{3})+$/;
  const dotFraction = /^(?:[01]+|[01]{1,3}(?:,[01]{3})+)\.[01]+$/;
  const commaFraction = /^(?:[01]+|[01]{1,3}(?:\.[01]{3})+),[01]+$/;
  let checks = 0;
  function visit(input) {
    for (const group of [undefined, ".", ","]) {
      let expected = null;
      if (/^[01]+$/.test(input) || (group === "." && dotGroup.test(input)) || (group === "," && commaGroup.test(input))) {
        expected = { value: Number(input.replace(/[.,]/g, "")), decimal: false };
      } else if (dotFraction.test(input)) {
        expected = { value: Number(input.replaceAll(",", "")), decimal: true };
      } else if (commaFraction.test(input)) {
        expected = { value: Number(input.replaceAll(".", "").replace(",", ".")), decimal: true };
      } else if (dotGroup.test(input) || commaGroup.test(input)) {
        expected = { value: Number(input.replace(/[.,]/g, "")), decimal: false };
      }
      assert.deepEqual(analyzeDecimal(input, group), expected, JSON.stringify({ input, group }));
      checks++;
    }
    if (input.length < 7) for (const character of "01.,") visit(input + character);
  }
  visit("");
  assert.equal(checks, 65535);
});
