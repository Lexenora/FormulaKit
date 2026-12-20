// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import { analyzeDecimal } from "../decimal.js";
import { resolveNumericGroup, type NumericOptions } from "../numeric-locale.js";

export type { NumericOptions } from "../numeric-locale.js";

// Uma consulta de locale e uma análise por chamada de predicado.
function analyzeNumeric(value: unknown, options?: NumericOptions) {
  return analyzeDecimal(value, resolveNumericGroup(options));
}

/**
 * Reconhece números finitos e texto decimal sem converter objetos nem alterar a entrada.
 * A conversão usa o arredondamento IEEE 754 e rejeita inteiros textuais fora da faixa segura
 * e valores não nulos que seriam arredondados para zero.
 *
 * @param value - Entrada a examinar. O resultado não altera o tipo de uma string.
 * @param options - Locale opcional para desambiguar um possível agrupamento de milhares.
 * @returns Verdadeiro para uma entrada válida. Expoentes textuais e bases alternativas são inválidos.
 * @throws TypeError para opções inválidas, RangeError para locale incompatível ou Error se faltar Intl exigido.
 * @example
 * `isNum("1.234,56"); // true`
 * `isNum("1e3"); // false`
 */
export function isNum(value: unknown, options?: NumericOptions): boolean {
  return analyzeNumeric(value, options) !== null;
}

/**
 * Verifica se o valor numérico é integral, mesmo quando a fração escrita contém apenas zeros.
 * Um número já fornecido como primitivo pode exceder a faixa de inteiros seguros.
 *
 * @param value - Entrada examinada sem mutação nem coerção de objetos.
 * @param options - Locale opcional que distingue milhares de fração.
 * @returns Verdadeiro se a análise decimal for válida e o valor for inteiro após arredondamento IEEE 754.
 * @throws TypeError para opções inválidas, RangeError para locale incompatível ou Error se faltar Intl exigido.
 * @example
 * `isInt("2,00"); // true`
 * `isInt("1.234"); // false`
 * `isInt("1.234", { locale: "pt-BR" }); // true`
 */
export function isInt(value: unknown, options?: NumericOptions): boolean {
  const result = analyzeNumeric(value, options);
  return result !== null && Number.isInteger(result.value);
}

/**
 * Identifica um número fracionário ou uma fração explícita em texto decimal válido.
 * Um separador de milhares sozinho não indica fração.
 *
 * @param value - Entrada examinada sem mutação nem coerção de objetos.
 * @param options - Locale opcional que distingue milhares de fração.
 * @returns Verdadeiro para uma fração numérica ou escrita, inclusive quando o texto também satisfaz isInt.
 * @throws TypeError para opções inválidas, RangeError para locale incompatível ou Error se faltar Intl exigido.
 * @example
 * `isFloat("2,00"); // true`
 * `isFloat(0); // false`
 * `isFloat("1,234", { locale: "en-US" }); // false`
 */
export function isFloat(value: unknown, options?: NumericOptions): boolean {
  return analyzeNumeric(value, options)?.decimal ?? false;
}

/**
 * Identifica booleanos primitivos sem conversão ou efeitos colaterais.
 *
 * @param value - Entrada de qualquer tipo.
 * @returns Verdadeiro para `true` e `false`. Strings e objetos retornam falso.
 * @example
 * `isBool(false); // true`
 * `isBool("true"); // false`
 */
export function isBool(value: unknown): value is boolean {
  return typeof value === "boolean";
}

/**
 * Reconhece as duas condições afirmativas do FormulaKit sem coerção.
 *
 * @param value - Entrada de qualquer tipo, mantida intacta.
 * @returns Verdadeiro somente para o booleano `true` ou o número `1`.
 * @example
 * `isTrue(1); // true`
 * `isTrue("1"); // false`
 */
export function isTrue(value: unknown): boolean {
  return value === true || value === 1;
}

/**
 * Identifica strings primitivas sem converter a entrada nem acessar seus membros.
 *
 * @param value - Entrada de qualquer tipo.
 * @returns Verdadeiro inclusive para a string vazia. Objetos retornam falso.
 * @example
 * `isStr(""); // true`
 * `isStr(Object("")); // false`
 */
export function isStr(value: unknown): value is string {
  return typeof value === "string";
}

/**
 * Define separadamente se `null` e `undefined` representam ausência de conteúdo.
 * Cada opção omitida vale `true`.
 */
export interface EmptyOptions {
  readonly nullIsEmpty?: boolean;
  readonly undefinedIsEmpty?: boolean;
}

/**
 * Verifica se uma string fica vazia após `trim()` ou se a entrada é uma ausência
 * aceita pelas opções. Não altera os argumentos nem converte objetos em texto.
 *
 * @param value - Entrada de qualquer tipo.
 * @param options - Opções booleanas independentes para `null` e `undefined`.
 * @returns Verdadeiro para uma ausência aceita ou texto em branco. Zero, falso,
 * coleções e objetos, inclusive strings encapsuladas, retornam falso.
 * @throws TypeError se a configuração não for um objeto de opções com valores booleanos.
 * @example
 * `isEmpty("  "); // true`
 * `isEmpty(null, { nullIsEmpty: false }); // false`
 * `isEmpty(undefined, { undefinedIsEmpty: false }); // false`
 * `isEmpty(0); // false`
 */
export function isEmpty(value: unknown, options: EmptyOptions = {}): boolean {
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("isEmpty expects an options object");
  }
  const { nullIsEmpty = true, undefinedIsEmpty = true } = options;
  if (!isBool(nullIsEmpty) || !isBool(undefinedIsEmpty)) {
    throw new TypeError("isEmpty expects boolean options");
  }
  if (value === null) return nullIsEmpty;
  if (value === undefined) return undefinedIsEmpty;
  return isStr(value) && value.trim().length === 0;
}

/**
 * Diagnóstico reutilizável sem ecoar a entrada.
 *
 */
export interface ValidationIssue { readonly code: string; readonly message: string; readonly position?: number; }
/**
 * Resultado discriminado de validação.
 *
 */
export type ValidationResult = Readonly<{ ok: true } | { ok: false; issues: readonly ValidationIssue[] }>;
/**
 * Contrato de validador booleano com diagnóstico associado.
 *
 */
export interface Validator<T> { readonly test: (value: T) => boolean; readonly inspect: (value: T) => ValidationResult; }

/**
 * Cria validador a partir de predicado total e diagnóstico estável.
 *
 * @typeParam T - Tipo preservado pela operação.
 * @param predicate - Predicado aplicado a cada valor e índice.
 * @param issue - Diagnóstico estável associado à rejeição.
 * @returns Resultado correspondente à finalidade documentada: cria validador a partir de predicado total e diagnóstico estável.
 */
export function validator<T>(predicate: (value: T) => boolean, issue: ValidationIssue): Validator<T> {
  const inspect = (value: T): ValidationResult => predicate(value) ? Object.freeze({ ok: true }) : Object.freeze({ ok: false, issues: Object.freeze([Object.freeze({ ...issue })]) });
  return Object.freeze({ test: predicate, inspect });
}
/**
 * Valida e retorna somente booleano.
 *
 * @typeParam T - Tipo preservado pela operação.
 * @param value - Valor de entrada.
 * @param rule - Validador aplicado ao valor.
 * @returns `true` quando e retorna somente booleano; caso contrário, `false`.
 */
export const validate = <T>(value: T, rule: Validator<T>): boolean => rule.test(value);
/**
 * Valida e retorna diagnóstico estruturado.
 *
 * @typeParam T - Tipo preservado pela operação.
 * @param value - Valor de entrada.
 * @param rule - Validador aplicado ao valor.
 * @returns `true` quando e retorna diagnóstico estruturado; caso contrário, `false`.
 */
export const inspect = <T>(value: T, rule: Validator<T>): ValidationResult => rule.inspect(value);

/** Valida endereço de e-mail prático, sem alegar conformidade SMTP completa. */
export const email = /* @__PURE__ */ validator<string>((value) => /^(?=.{3,254}$)[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value), { code: "EMAIL_INVALID", message: "invalid email" });
/** Valida UUID versões 1 a 8 e variante RFC. */
export const uuid = /* @__PURE__ */ validator<string>((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value), { code: "UUID_INVALID", message: "invalid UUID" });
/** Valida IPv4 decimal sem zeros de preenchimento ambíguos. */
export const ipv4 = /* @__PURE__ */ validator<string>((value) => { const parts = value.split("."); return parts.length === 4 && parts.every((part) => /^(?:0|[1-9]\d{0,2})$/u.test(part) && Number(part) <= 255); }, { code: "IPV4_INVALID", message: "invalid IPv4" });
/** Valida URL HTTP(S) absoluta por parser nativo. */
export const httpUrl = /* @__PURE__ */ validator<string>((value) => { try { const url = new URL(value); return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname); } catch { return false; } }, { code: "URL_INVALID", message: "invalid HTTP URL" });
/** Valida dígitos de cartão pelo algoritmo de Luhn. */
export const luhn = /* @__PURE__ */ validator<string>((value) => { const digits = value.replace(/[ -]/gu, ""); if (!/^\d{12,19}$/u.test(digits)) return false; let total = 0; let double = false; for (let index = digits.length - 1; index >= 0; index -= 1) { let digit = Number(digits[index]); if (double && (digit *= 2) > 9) digit -= 9; total += digit; double = !double; } return total % 10 === 0; }, { code: "LUHN_INVALID", message: "invalid check digit" });

