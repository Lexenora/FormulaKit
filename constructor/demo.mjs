// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

/**
 * Executa uma operação demonstrativa com validação de entrada e tratamento de erros.
 * @param {string} operation - Nome da operação: 'factorial', 'clamp' ou 'cep'.
 * @param {unknown} input - Valor de entrada a ser processado.
 * @param {object} api - Objeto contendo as funções 'factorial', 'clamp' e 'applyMask'.
 * @returns {{ok:true,value:string}|{ok:false,code:string}} Resultado da operação.
 */
export function runDemo(operation, input, api) {
  if (typeof input !== "string" || input.length > 64 || !input.trim()) return { ok: false, code: "INPUT" };
  const trimmed = input.trim();
  if (operation !== "factorial" && operation !== "clamp" && operation !== "cep") {
    return { ok: false, code: "OPERATION" };
  }
  try {
    if (operation === "cep") {
      if (typeof api?.applyMask !== "function") return { ok: false, code: "UNAVAILABLE" };
      const result = api.applyMask(trimmed, "#####-###");
      if (result?.ok === false) return { ok: false, code: "MASK_INPUT" };
      if (result?.ok !== true || typeof result.value !== "string") return { ok: false, code: "UNAVAILABLE" };
      return { ok: true, value: result.value };
    }

    if (!/^[+-]?\d+(?:[.,]\d+)?$/u.test(trimmed)) return { ok: false, code: "INPUT" };
    const n = Number(trimmed.replace(",", "."));
    if (typeof api?.[operation] !== "function") return { ok: false, code: "UNAVAILABLE" };
    // A biblioteca define o domínio do fatorial e os erros de intervalo.
    const result = operation === "factorial" ? api.factorial(n) : api.clamp(n, 0, 100);
    return Number.isFinite(result) ? { ok: true, value: String(result) } : { ok: false, code: "UNAVAILABLE" };
  } catch (err) {
    return { ok: false, code: err instanceof RangeError ? "RANGE" : "UNAVAILABLE" };
  }
}
