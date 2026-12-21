// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { transform } from "esbuild";
import { marked } from "marked";
import { isEmpty, isNum } from "@jeancarloem/formulakit/validation/basic";
import { toNumber } from "@jeancarloem/formulakit/conversion/basic";
import { applyMask, compileMask } from "@jeancarloem/formulakit/text";

const guia = readFileSync("docs/formatacao.md", "utf8");
const blocos = marked.lexer(guia).filter(({ type, lang }) => type === "code" && lang === "js");
const codigo = blocos.map(({ text }) => text).join("\n");

/** Normaliza somente a largura do espaço monetário, variável entre versões de ICU. */
function espacos(texto) {
  return texto.replace(/[\u00a0\u202f]/gu, " ");
}

test("o guia contém JavaScript válido e usa opções e imports públicos explícitos", async () => {
  assert.ok(blocos.length > 0, "Inclua exemplos em blocos js");
  // Conferir sintaxe sem executar código extraído do Markdown.
  for (const bloco of blocos) await transform(bloco.text, { loader: "js", target: "es2024" });
  for (const termo of [
    "Intl.NumberFormat", "useGrouping", "minimumFractionDigits", "maximumFractionDigits",
    "roundingMode", "halfExpand", "pt-BR", "en-US", "BRL", "percent", "currency",
    "isEmpty", "isNum", "toNumber", "applyMask", "compileMask",
    "@jeancarloem/formulakit/validation/basic", "@jeancarloem/formulakit/conversion/basic",
    "@jeancarloem/formulakit/text",
  ]) assert.ok(codigo.includes(termo), termo);
});

test("cada bloco revisado do guia executa isoladamente com as saídas documentadas", () => {
  assert.deepEqual(blocos.map(({ text }) => text.match(/\/\/ → /gu)?.length), [6, 9, 10]);
  for (const [indice, bloco] of blocos.entries()) {
    const esperado = [...bloco.text.matchAll(/\/\/ → (.+)$/gmu)].map(([, valor]) => valor.trimEnd());
    // Um processo por exemplo impede que imports e variáveis de outro bloco ocultem erros.
    const saida = execFileSync(process.execPath, ["--input-type=module"], {
      input: bloco.text, encoding: "utf8", windowsHide: true, timeout: 15_000,
    });
    assert.deepEqual(espacos(saida).trimEnd().split(/\r?\n/u), esperado, "bloco " + (indice + 1));
  }
});

test("o dígito é obrigatório e o preenchimento tem comprimento fixo", () => {
  assert.equal(compileMask("#").validate(""), false);
  assert.equal(compileMask("#?").validate(""), true);
  const plano = compileMask("~0{2}##");
  assert.equal(plano.validate("1"), false);
  assert.equal(plano.validate("123"), false);
  assert.deepEqual(plano.format("12"), { ok: true, value: "0012", consumed: 2 });
  assert.equal(toNumber("1e3"), 1000);
});

test("os resultados do guia correspondem à apresentação numérica com Intl", () => {
  for (const [locale, entrada, min, max, opcoes, prefixo, sufixo, esperado] of [
    ["pt-BR", 1234567, 0, 0, {}, "", "", "1.234.567"],
    ["en-US", 1234.5, 2, 2, {}, "", "", "1,234.50"],
    ["pt-BR", -1234.567, 2, 2, { style: "currency", currency: "BRL" }, "", "", "-R$ 1.234,57"],
    ["en-US", 0.125, 1, 1, { style: "percent" }, "", "", "12.5%"],
    ["pt-BR", -2.5, 0, 0, {}, "", "", "-3"],
    ["pt-BR", 12.5, 0, 3, {}, "Peso: ", " kg", "Peso: 12,5 kg"],
  ]) {
    const formato = new Intl.NumberFormat(locale, {
      useGrouping: true, minimumFractionDigits: min, maximumFractionDigits: max,
      roundingMode: "halfExpand", ...opcoes,
    });
    const saida = espacos(prefixo + formato.format(entrada) + sufixo);
    assert.equal(saida, esperado);
    assert.ok(espacos(guia).includes(saida), saida);
  }
});

test("a decisão de ausência e a conversão explícita precedem a apresentação", () => {
  for (const valor of [null, undefined, "", "   "]) assert.equal(isEmpty(valor), true);
  assert.equal(isEmpty(0), false);
  assert.equal(isNum("1234.50"), true);
  assert.equal(toNumber("1234.50"), 1234.5);
  assert.equal(isNum("1e3"), false);
  assert.equal(isNum("1.234,56"), true);
  assert.throws(() => toNumber("1.234,56"), TypeError);
});

test("o plano reutilizável e a chamada direta conferem com as máscaras do guia", () => {
  for (const [entrada, mascara, esperado] of [
    ["12345678901", "###.###.###-##", "123.456.789-01"],
    ["ab12", ">(AA)-##", "AB-12"],
    ["12", "~0{2}##", "0012"],
    ["1234", "(##-##|###)", "12-34"],
    ["12", "\\###", "#12"],
  ]) {
    const plano = compileMask(mascara);
    assert.equal(plano.validate(entrada), true);
    for (const resultado of [plano.format(entrada), applyMask(entrada, mascara)]) {
      assert.equal(resultado.ok, true);
      assert.equal(resultado.value, esperado);
    }
    assert.ok(codigo.includes(JSON.stringify(mascara).slice(1, -1)), mascara);
    assert.ok(guia.includes(esperado), esperado);
  }
  assert.equal(applyMask("xy", "##").error.code, "MASK_INPUT");
  assert.equal(applyMask("12", "##", { maxOutputLength: 1 }).error.code, "MASK_LIMIT");
});
