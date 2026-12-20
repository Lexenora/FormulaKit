// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import { finite, integer } from "../internal.js";
import { analyzeDecimal } from "../decimal.js";
import { resolveNumericGroup, type NumericOptions } from "../numeric-locale.js";
export type { NumericOptions } from "../numeric-locale.js";

/**
 * Soma dois números finitos.
 *
 * @param left - Operando ou coleção à esquerda.
 * @param right - Operando ou coleção à direita.
 * @returns Resultado correspondente à finalidade documentada: soma dois números finitos.
 */
export const add = (left: number, right: number): number => finite(left, "left") + finite(right, "right");
/**
 * Subtrai o segundo número finito do primeiro.
 *
 * @param left - Operando ou coleção à esquerda.
 * @param right - Operando ou coleção à direita.
 * @returns Resultado correspondente à finalidade documentada: subtrai o segundo número finito do primeiro.
 */
export const subtract = (left: number, right: number): number => finite(left, "left") - finite(right, "right");
/**
 * Multiplica dois números finitos.
 *
 * @param left - Operando ou coleção à esquerda.
 * @param right - Operando ou coleção à direita.
 * @returns Resultado correspondente à finalidade documentada: multiplica dois números finitos.
 */
export const multiply = (left: number, right: number): number => finite(left, "left") * finite(right, "right");
/**
 * Divide números finitos e rejeita divisor zero.
 *
 * @param dividend - Número que será dividido.
 * @param divisor - Divisor finito da operação.
 * @returns Resultado correspondente à finalidade documentada: divide números finitos e rejeita divisor zero.
 * @throws Quando a entrada viola o contrato da operação (`RangeError`).
 */
export function divide(dividend: number, divisor: number): number {
  finite(dividend, "dividend"); finite(divisor, "divisor");
  if (divisor === 0) throw new RangeError("divisor must not be zero");
  return dividend / divisor;
}
/**
 * Soma uma coleção sem coerção.
 *
 * @param values - Valores de entrada, preservados na ordem fornecida.
 * @returns Resultado correspondente à finalidade documentada: soma uma coleção sem coerção.
 */
export const sum = (values: readonly number[]): number => values.reduce((total, value) => total + finite(value), 0);
/**
 * Calcula média aritmética e rejeita coleção vazia.
 *
 * @param values - Valores de entrada, preservados na ordem fornecida.
 * @returns Resultado correspondente à finalidade documentada: calcula média aritmética e rejeita coleção vazia.
 * @throws Quando a entrada viola o contrato da operação (`RangeError`).
 */
export function average(values: readonly number[]): number {
  if (values.length === 0) throw new RangeError("values must not be empty");
  return sum(values) / values.length;
}

/**
 * Percorre os argumentos uma vez sem transformar o vetor em uma lista de chamadas.
 * Valida o locale antes de ler os elementos e rejeita posições ausentes, inclusive herdadas.
 */
function extreme(args: readonly unknown[], select: (a: number, b: number) => number): number {
  const first = args[0];
  const vector = Array.isArray(first);
  if (vector && args.length > 2) throw new TypeError("expected a vector and optional options");
  const values: readonly unknown[] = vector ? first : args;
  const length = values.length;
  if (length === 0) throw new RangeError("values must not be empty");
  const group = vector ? resolveNumericGroup(args[1] as NumericOptions | undefined) : undefined;

  // Comparações por pares mantêm a preferência de Math.min e Math.max entre +0 e -0.
  let result = 0;
  for (let i = 0; i < length; i++) {
    if (!Object.hasOwn(values, i)) throw new TypeError("values must not contain holes");
    const parsed = analyzeDecimal(values[i], group);
    if (parsed === null) throw new TypeError("invalid numeric value at index " + i);
    result = i === 0 ? parsed.value : select(result, parsed.value);
  }
  return result;
}

/**
 * Seleciona o menor valor numérico em uma passagem, sem modificar a entrada.
 *
 * @param values - Vetor de números e textos decimais com opções de locale ou escalares sem opções.
 * @returns O menor valor após conversão IEEE 754. Em empate entre zeros, prefere o negativo.
 * @throws RangeError para entrada vazia ou locale incompatível.
 * @throws TypeError para valor inválido, lacuna, vetor aninhado ou opções inválidas.
 * @throws Error se a preferência explícita exigir recursos de Intl indisponíveis.
 * @example
 * `min("-2,5", 0, "3.5"); // -2.5`
 * `min(["1.234", 10], { locale: "pt-BR" }); // 10`
 */
export function min(...values: [readonly (number | string)[], NumericOptions?] | (number | string)[]): number {
  return extreme(values, Math.min);
}

/**
 * Seleciona o maior valor numérico em uma passagem, sem modificar a entrada.
 *
 * @param values - Vetor de números e textos decimais com opções de locale ou escalares sem opções.
 * @returns O maior valor após conversão IEEE 754. Em empate entre zeros, prefere o positivo.
 * @throws RangeError para entrada vazia ou locale incompatível.
 * @throws TypeError para valor inválido, lacuna, vetor aninhado ou opções inválidas.
 * @throws Error se a preferência explícita exigir recursos de Intl indisponíveis.
 * @example
 * `max("-2,5", 0, "3.5"); // 3.5`
 * `max(["1,234", 10], { locale: "en-US" }); // 1234`
 */
export function max(...values: [readonly (number | string)[], NumericOptions?] | (number | string)[]): number {
  return extreme(values, Math.max);
}

/**
 * Limita um número ao intervalo fechado.
 *
 * @param value - Valor de entrada.
 * @param minimum - Limite inferior inclusivo.
 * @param maximum - Limite superior inclusivo.
 * @returns Resultado correspondente à finalidade documentada: limita um número ao intervalo fechado.
 * @throws Quando a entrada viola o contrato da operação (`RangeError`).
 * @example
 * `clamp(15, 0, 10); // 10`
 */
export function clamp(value: number, minimum: number, maximum: number): number {
  finite(value); finite(minimum, "minimum"); finite(maximum, "maximum");
  if (minimum > maximum) throw new RangeError("minimum must not exceed maximum");
  return Math.min(maximum, Math.max(minimum, value));
}
/**
 * Arredonda com quantidade decimal explícita e faixa segura.
 *
 * @param value - Valor de entrada.
 * @param digits - Quantidade de casas ou dígitos permitida.
 * @returns Resultado correspondente à finalidade documentada: arredonda com quantidade decimal explícita e faixa segura.
 */
export function round(value: number, digits = 0): number {
  finite(value); integer(digits, "digits", -15, 15);
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
/**
 * Arredonda para baixo.
 *
 * @param value - Valor de entrada.
 * @returns Resultado correspondente à finalidade documentada: arredonda para baixo.
 */
export const floor = (value: number): number => Math.floor(finite(value));
/**
 * Arredonda para cima.
 *
 * @param value - Valor de entrada.
 * @returns Resultado correspondente à finalidade documentada: arredonda para cima.
 */
export const ceil = (value: number): number => Math.ceil(finite(value));
/**
 * Retorna o valor absoluto.
 *
 * @param value - Valor de entrada.
 * @returns O valor absoluto.
 */
export const abs = (value: number): number => Math.abs(finite(value));
/**
 * Retorna o sinal -1, 0 ou 1.
 *
 * @param value - Valor de entrada.
 * @returns O sinal -1, 0 ou 1.
 */
export const sign = (value: number): -1 | 0 | 1 => Math.sign(finite(value)) as -1 | 0 | 1;
/**
 * Calcula módulo matemático não negativo para divisor positivo.
 *
 * @param value - Valor de entrada.
 * @param divisor - Divisor finito da operação.
 * @returns Resultado correspondente à finalidade documentada: calcula módulo matemático não negativo para divisor positivo.
 * @throws Quando a entrada viola o contrato da operação (`RangeError`).
 */
export function mod(value: number, divisor: number): number {
  finite(value); finite(divisor, "divisor");
  if (divisor <= 0) throw new RangeError("divisor must be positive");
  return ((value % divisor) + divisor) % divisor;
}
/**
 * Calcula uma porcentagem de um total.
 *
 * @param percentage - Percentual em pontos percentuais.
 * @param total - Valor total da operação.
 * @returns Resultado correspondente à finalidade documentada: calcula uma porcentagem de um total.
 */
export const percentOf = (percentage: number, total: number): number => multiply(finite(percentage) / 100, total);
/**
 * Calcula qual porcentagem uma parte representa do total.
 *
 * @param part - Parcela do total.
 * @param total - Valor total da operação.
 * @returns Resultado correspondente à finalidade documentada: calcula qual porcentagem uma parte representa do total.
 */
export const percentage = (part: number, total: number): number => multiply(divide(part, total), 100);
/**
 * Calcula o máximo divisor comum de inteiros seguros.
 *
 * @param left - Operando ou coleção à esquerda.
 * @param right - Operando ou coleção à direita.
 * @returns Resultado correspondente à finalidade documentada: calcula o máximo divisor comum de inteiros seguros.
 */
export function gcd(left: number, right: number): number {
  let a = Math.abs(integer(left, "left")); let b = Math.abs(integer(right, "right"));
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}
/**
 * Calcula o mínimo múltiplo comum de inteiros seguros.
 *
 * @param left - Operando ou coleção à esquerda.
 * @param right - Operando ou coleção à direita.
 * @returns Resultado correspondente à finalidade documentada: calcula o mínimo múltiplo comum de inteiros seguros.
 */
export const lcm = (left: number, right: number): number => left === 0 || right === 0 ? 0 : Math.abs(integer(left) * integer(right)) / gcd(left, right);

