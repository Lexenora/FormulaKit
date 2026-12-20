// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import { finite } from "../internal.js";
import { average, max, min, sum } from "../math/basic.js";
export { average as mean, max, min, sum };
export type { NumericOptions } from "../math/basic.js";

/**
 * Calcula mediana sem mutar a entrada.
 *
 * @param values - Valores de entrada, preservados na ordem fornecida.
 * @returns Resultado correspondente à finalidade documentada: calcula mediana sem mutar a entrada.
 * @throws Quando a entrada viola o contrato da operação (`RangeError`).
 */
export function median(values: readonly number[]): number { if (!values.length) throw new RangeError("values must not be empty"); const sorted = [...values].sort((a, b) => a - b); const middle = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2; }
/**
 * Retorna todas as modas em ordem crescente.
 *
 * @param values - Valores de entrada, preservados na ordem fornecida.
 * @returns Todas as modas em ordem crescente.
 */
export function modes(values: readonly number[]): number[] { if (!values.length) return []; const counts = new Map<number, number>(); for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1); const peak = Math.max(...counts.values()); return [...counts].filter(([, count]) => count === peak).map(([value]) => value).sort((a, b) => a - b); }
/**
 * Calcula a amplitude de números finitos em uma passagem, sem normalizar textos.
 *
 * @param values - Vetor numérico preservado na ordem original.
 * @returns Diferença IEEE 754 entre o maior e o menor número.
 * @throws RangeError se o vetor estiver vazio.
 * @throws TypeError para lacunas ou elementos que não sejam números finitos.
 * @example
 * `range([3, -1, 9]); // 10`
 */
export const range = (values: readonly number[]): number => {
  if (!Array.isArray(values) && !(ArrayBuffer.isView(values) && "length" in values)) {
    throw new TypeError("values must be a numeric array");
  }
  const length = values.length;
  if (length === 0) throw new RangeError("values must not be empty");
  // min e max públicos aceitam textos decimais. A amplitude mantém o domínio numérico.
  let low = Infinity;
  let high = -Infinity;
  for (let i = 0; i < length; i++) {
    if (!Object.hasOwn(values, i)) throw new TypeError("values must not contain holes");
    const value = finite(values[i]!);
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return high - low;
};
