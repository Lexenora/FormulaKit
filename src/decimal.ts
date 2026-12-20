// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

/**
 * Analisa uma string ou número e extrai seu valor numérico e indicador de fração.
 *
 * Aceita `number` finito (decimal se fracionário) ou `string` com:
 * - `trim` externo
 * - sinal ASCII opcional (`+` ou `-`)
 * - dígitos ASCII inteiros obrigatórios
 * - separadores ASCII `.` ou `,` para agrupamento de milhares e/ou fração
 *
 * Regras de interpretação:
 * - Se há **ambos** separadores, o **último** divide fração de dígitos e o outro deve agrupar milhares.
 * - Se há **vários iguais**, apenas o agrupamento de milhares é válido (último não divide fração).
 * - Um **único** separador é decimal **salvo** se coincidir com `group` e o agrupamento for válido.
 * - Agrupamento válido: 1 a 3 dígitos iniciais, demais grupos de exatamente 3 dígitos.
 * - Sem coerção implícita: strings inválidas, inteiros textuais inseguros, overflow e perda de não zero para zero são rejeitados.
 * - Preserva `-0` e `decimal` conforme presença explícita de fração.
 *
 * @param value - Valor a analisar (`number` finito ou `string` formatada).
 * @param group - Preferência de agrupamento (`"."` ou `","`).
 *   - `undefined`: sem preferência, desambiguação automática com regras acima.
 *   - `"."`: assume `.` como agrupamento (pt-BR).
 *   - `","`: assume `,` como agrupamento (en-US).
 * @returns `{ value: number; decimal: boolean }` se válido, `null` caso contrário.
 */
export function analyzeDecimal(value: unknown, group?: "." | ","): { value: number; decimal: boolean } | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? { value, decimal: !Number.isInteger(value) } : null;
  }
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const negative = trimmed.startsWith("-");
  const digits = negative || trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;
  const dot = digits.lastIndexOf(".");
  const comma = digits.lastIndexOf(",");
  const last = Math.max(dot, comma);

  // Com dois símbolos, o último delimita a fração. Um símbolo repetido só agrupa.
  let decimal = dot >= 0 && comma >= 0;
  if (!decimal && last >= 0) {
    const separator = dot >= 0 ? "." : ",";
    const grouped = group === separator && last >= 1 && last <= 3 && digits.length - last === 4;
    decimal = !grouped && digits.indexOf(separator) === last;
  }

  const integer = decimal ? digits.slice(0, last) : digits;
  const fraction = decimal ? digits.slice(last + 1) : "";
  if (decimal && !/^[0-9]+$/.test(fraction)) return null;

  let whole = integer;
  if (integer.includes(".")) {
    if (!/^[0-9]{1,3}(?:\.[0-9]{3})+$/.test(integer)) return null;
    whole = integer.replaceAll(".", "");
  } else if (integer.includes(",")) {
    if (!/^[0-9]{1,3}(?:,[0-9]{3})+$/.test(integer)) return null;
    whole = integer.replaceAll(",", "");
  } else if (!/^[0-9]+$/.test(integer)) {
    return null;
  }

  // Uma única conversão IEEE 754 evita arredondar as partes separadamente.
  const magnitude = Number(decimal ? whole + "." + fraction : whole);
  if (!Number.isFinite(magnitude)) return null;
  if (magnitude === 0 && /[1-9]/.test(digits)) return null;
  if (Number.isInteger(magnitude) && !Number.isSafeInteger(magnitude)) return null;
  return { value: negative ? -magnitude : magnitude, decimal };
}
