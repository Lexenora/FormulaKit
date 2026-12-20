// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md e ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import test from "node:test";
import { applyMask, clearMaskCache, compileMask } from "../dist/text/index.mjs";

test("máscaras respeitam os limites de saída em 400 combinações de sintaxe e tamanho", () => {
  // A entrada conta pontos de código. O orçamento de saída conta unidades UTF-16.
  const divergencias = [];
  let excessos = 0;
  let validos = 0;
  for (let n = 1; n <= 8; n += 1) {
    const digitos = "1".repeat(n);
    const emoji = "😀".repeat(n);
    const sufixo = "a".repeat(n);
    const vetores = [
      [`#{${n}}`, digitos, digitos],
      [`#'${sufixo}'`, "1", "1" + sufixo],
      [`#~_{${n}}`, "1", "1" + "_".repeat(n)],
      [`@{${n}}`, emoji, emoji],
      [`>A{${n}}`, "ß".repeat(n), "SS".repeat(n)],
      ["#".repeat(n), digitos, digitos],
    ];
    for (const [mascara, entrada, esperado] of vetores) {
      for (let limite = 0; limite <= esperado.length + 1; limite += 1) {
        const plano = compileMask(mascara, { maxOutputLength: limite });
        const resultado = plano.format(entrada);
        const valida = plano.validate(entrada);
        if (esperado.length > limite) {
          excessos += 1;
          if (resultado.ok || resultado.error?.code !== "MASK_LIMIT" || valida !== false || resultado.value.length > limite) {
            divergencias.push({ mascara, limite, resultado, valida });
          }
        } else {
          validos += 1;
          if (!resultado.ok || resultado.value !== esperado || resultado.consumed !== [...entrada].length || valida !== true) {
            divergencias.push({ mascara, limite, esperado, resultado, valida });
          }
        }
      }
    }
  }
  assert.deepEqual({ excessos, validos }, { excessos: 304, validos: 96 });
  assert.equal(divergencias.length, 0, `Primeira divergência: ${JSON.stringify(divergencias[0])}`);
});

test("profundidade inclui transformações, grupos e combinações no limite e acima dele", () => {
  for (const maxDepth of [0, 1, 2, 3, 4, 5, 6, 7, 32]) {
    for (const formar of [
      (n) => ">".repeat(n) + "A",
      (n) => "<".repeat(n) + "A",
      (n) => "(".repeat(n) + "A" + ")".repeat(n),
      (n) => n === 0 ? "A" : "(" + ">".repeat(n - 1) + "A)",
    ]) {
      assert.equal(compileMask(formar(maxDepth), { maxDepth }).validate("a"), true);
      assert.throws(() => compileMask(formar(maxDepth + 1), { maxDepth }), /MASK_LIMIT/u, formar(maxDepth + 1));
    }
  }
  assert.throws(() => compileMask(">".repeat(4095) + "A"), /MASK_LIMIT/u);
});

test("reutilizar ou limpar o cache mantém cada limite e o plano imutável", () => {
  clearMaskCache();
  const curto = compileMask("##", { maxOutputLength: 1 });
  const exato = compileMask("##", { maxOutputLength: 2 });
  assert.ok(Object.isFrozen(curto));
  assert.notEqual(curto, exato);
  assert.equal(compileMask("##", { maxOutputLength: 1 }), curto);
  for (const plano of [curto, exato, curto, exato]) {
    assert.equal(plano.validate("12"), plano === exato);
  }
  clearMaskCache();
  assert.notEqual(compileMask("##", { maxOutputLength: 1 }), curto);
  assert.equal(applyMask("12", "##", { maxOutputLength: 1 }).error?.code, "MASK_LIMIT");
  assert.deepEqual(applyMask("12", exato), { ok: true, value: "12", consumed: 2 });
  assert.equal(curto.validate("12"), false);
});

test("erros de sintaxe e entrada continuam distintos do excesso de saída", () => {
  for (const invalida of ["(", ">", "'", "~_", "#{x}", "\\"]) {
    assert.throws(() => compileMask(invalida), /MASK_SYNTAX/u);
  }
  for (const entrada of ["", "a", "1", "1a", "123"]) {
    assert.equal(applyMask(entrada, "##").error?.code, "MASK_INPUT");
  }
  assert.equal(applyMask("1", "#\\#", { maxOutputLength: 1 }).error?.code, "MASK_LIMIT");
  assert.equal(applyMask("1", "#\\#", { maxOutputLength: 2 }).value, "1#");
  assert.equal(applyMask("", "~_{0}", { maxOutputLength: 0 }).value, "");
  assert.equal(applyMask("", "~_{4096}", { maxOutputLength: 4095 }).error?.code, "MASK_LIMIT");
  assert.equal(applyMask("12", "('+'##|'00'##)", { maxOutputLength: 4 }).value, "+12");
});

test("uma opção longa não elimina alternativas ou repetições válidas", () => {
  for (const mascara of ["('+'##|'00'##)", "('00'##|'+'##)"]) {
    const plano = compileMask(mascara, { maxOutputLength: 3 });
    assert.deepEqual(plano.format("12"), { ok: true, value: "+12", consumed: 2 });
    assert.equal(plano.validate("12"), true);
    assert.equal(applyMask("12", mascara, { maxOutputLength: 2 }).error?.code, "MASK_LIMIT");
  }
  for (const mascara of ["##'x'?", "##'x'{0,3}"]) {
    assert.deepEqual(applyMask("12", mascara, { maxOutputLength: 2 }), { ok: true, value: "12", consumed: 2 });
    assert.equal(applyMask("12", mascara, { maxOutputLength: 3 }).value, "12x");
  }
  const plano = compileMask(">A", { maxOutputLength: 1 });
  assert.equal(plano.format("ß").error?.code, "MASK_LIMIT");
  assert.equal(plano.format("1").error?.code, "MASK_INPUT");
  assert.equal(plano.format("a").value, "A");
});

test("configuração inválida não desativa os limites de máscara", () => {
  for (const chave of ["maxOutputLength", "maxDepth"]) {
    for (const valor of [NaN, Infinity, -1, 1.5, null, "2"]) {
      assert.throws(() => compileMask("A", { [chave]: valor }), /MASK_LIMIT/u);
    }
  }
});

test("literais finais, escapes e preenchimento respeitam o espaço restante em UTF-16", () => {
  for (let n = 0; n < 128; n += 1) {
    const prefixo = "x".repeat(n);
    for (const [trecho, valor] of [["'😀'", "😀"], ["~_{3}", "___"], ["\\#", "#"]]) {
      const esperado = prefixo + valor;
      for (const margem of [-1, 0, 1]) {
        const plano = compileMask(prefixo + trecho, { maxOutputLength: esperado.length + margem });
        assert.equal(plano.validate(""), margem >= 0);
        const resultado = plano.format("");
        if (margem < 0) assert.equal(resultado.error?.code, "MASK_LIMIT");
        else assert.equal(resultado.value, esperado);
      }
    }
  }
});
