// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import test from "node:test";
import assert from "node:assert/strict";
import { factorial, clamp } from "@jeancarloem/formulakit/browser/math/advanced";
import { applyMask } from "@jeancarloem/formulakit/browser/text";
import { runDemo } from "../constructor/demo.mjs";

const api = Object.freeze({ factorial, clamp, applyMask });
const success = (value) => ({ ok: true, value });
const failure = (code) => ({ ok: false, code });

test("o fatorial recebe um inteiro e respeita os limites da função distribuída", () => {
  for (const [input, output] of [["0", "1"], [" 6 ", "720"], ["18", "6402373705728000"]]) {
    assert.deepEqual(runDemo("factorial", input, api), success(output));
  }
  for (const input of ["-1", "19", "2.5"]) {
    assert.deepEqual(runDemo("factorial", input, api), failure("RANGE"));
  }
});

test("o limite usa o intervalo de 0 a 100 e aceita uma vírgula ou um ponto decimal", () => {
  for (const [input, output] of [["-2", "0"], ["0", "0"], ["7,25", "7.25"], ["+12.5", "12.5"], ["125", "100"]]) {
    assert.deepEqual(runDemo("clamp", input, api), success(output));
  }
});

test("a máscara de CEP não perde zeros e não apresenta saída parcial em caso de falha", () => {
  assert.deepEqual(runDemo("cep", " 01234567 ", api), success("01234-567"));
  for (const input of ["1234567", "123456789", "12345-678", "x2345678"]) {
    assert.deepEqual(runDemo("cep", input, api), failure("MASK_INPUT"));
  }
});

test("recusa texto vazio, acima de 64 caracteres, objetos e sintaxe numérica ambígua", () => {
  for (const op of ["factorial", "clamp", "cep"]) {
    for (const value of [null, 0, {}, " ", "0".repeat(65)]) {
      assert.deepEqual(runDemo(op, value, api), failure("INPUT"));
    }
  }
  for (const value of ["1e2", "0x10", "12,3.4", "1 2", "Infinity", ".5", "2.", "<script>"]) {
    assert.deepEqual(runDemo("clamp", value, api), failure("INPUT"));
  }
});

test("só chama a função selecionada, uma vez, com argumentos tipados", () => {
  const calls = [];
  const record = (name, result) => (...args) => { calls.push([name, ...args]); return result; };
  const spies = Object.freeze({
    factorial: record("factorial", 42),
    clamp: record("clamp", 14),
    applyMask: record("applyMask", { ok: true, value: "teste" }),
  });
  assert.deepEqual(runDemo("factorial", "3", spies), success("42"));
  assert.deepEqual(runDemo("clamp", "33,5", spies), success("14"));
  assert.deepEqual(runDemo("cep", "01234567", spies), success("teste"));
  assert.deepEqual(calls, [["factorial", 3], ["clamp", 33.5, 0, 100], ["applyMask", "01234567", "#####-###"]]);
});

test("uma falha opcional é isolada e não impede a tentativa seguinte", () => {
  for (const op of ["toString", "__proto__", "constructor", "outra"]) {
    assert.deepEqual(runDemo(op, "6", api), failure("OPERATION"));
  }
  assert.deepEqual(runDemo("clamp", "6", null), failure("UNAVAILABLE"));
  assert.deepEqual(runDemo("cep", "12345678", {}), failure("UNAVAILABLE"));
  assert.deepEqual(runDemo("factorial", "4", { factorial() { throw new Error("interno"); } }), failure("UNAVAILABLE"));
  assert.deepEqual(runDemo("factorial", "4", api), success("24"));
});

test("a biblioteca recebe as entradas de domínio inválido e decide o diagnóstico", () => {
  const args = [];
  const partial = {
    factorial(value) { args.push(value); throw new RangeError(); },
    applyMask(value) { args.push(value); return { ok: false, value: "parcial" }; },
  };
  assert.deepEqual(runDemo("factorial", "2,5", partial), failure("RANGE"));
  assert.deepEqual(runDemo("cep", "012-3", partial), failure("MASK_INPUT"));
  assert.deepEqual(args, [2.5, "012-3"]);
});

test("o limite vale antes de trim e o adaptador não exibe resultados ausentes", () => {
  assert.deepEqual(runDemo("clamp", " ".repeat(63) + "5", api), success("5"));
  assert.deepEqual(runDemo("clamp", " ".repeat(64) + "5", api), failure("INPUT"));
  for (const invalid of [null, undefined, {}, { ok: true }, NaN, Infinity]) {
    assert.deepEqual(runDemo("cep", "12345678", { applyMask: () => invalid }), failure("UNAVAILABLE"));
    assert.deepEqual(runDemo("clamp", "1", { clamp: () => invalid }), failure("UNAVAILABLE"));
  }
});
