// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./_RCF/utilitarios.md

/**
 * Opções para resolução do agrupador numérico.
 * @remarks
 * Se `locale` for omitido ou `undefined`, a função retorna `undefined` sem consultar `Intl`.
 * Se `locale` for explícito, exige-se uma string não vazia e compatível com `Intl.NumberFormat.supportedLocalesOf`.
 * Não há fallback automático de locale.
 */
export interface NumericOptions {
  /**
   * Locale a ser utilizado para determinar o agrupador numérico.
   * Se omitido ou `undefined`, o resultado é `undefined`.
   */
  readonly locale?: string;
}

/**
 * Resolve a preferência de agrupamento sem recorrer ao idioma do sistema.
 *
 * @param options - Preferência opcional de idioma no formato BCP 47.
 * @returns O agrupador de milhares ou `undefined` quando não há preferência.
 * @throws TypeError para opções inválidas ou locale que não seja uma string não vazia.
 * @throws RangeError para idioma inválido, indisponível ou convenção incompatível.
 * @throws Error se o ambiente não oferecer os recursos exigidos de Intl.
 */
export function resolveNumericGroup(options?: NumericOptions): "." | "," | undefined {
  if (options === undefined) return undefined;
  if (options === null || Array.isArray(options) || typeof options !== "object") {
    throw new TypeError("options deve ser um objeto");
  }

  const locale = options.locale;
  if (locale === undefined) return undefined;
  if (typeof locale !== "string" || locale === "") {
    throw new TypeError("options.locale deve ser uma string não vazia");
  }

  if (typeof Intl === "undefined" || typeof Intl?.NumberFormat !== "function" ||
      typeof Intl.NumberFormat.supportedLocalesOf !== "function") {
    throw new Error("Intl.NumberFormat não está disponível");
  }
  // A consulta pode canonicalizar a grafia do idioma solicitado.
  if (Intl.NumberFormat.supportedLocalesOf(locale).length === 0) {
    throw new RangeError("Locale não suportado por Intl.NumberFormat");
  }
  const formatter = new Intl.NumberFormat(locale, { useGrouping: true });
  if (typeof formatter.formatToParts !== "function") {
    throw new Error("Intl.NumberFormat.formatToParts não está disponível");
  }

  // A amostra fixa revela dois agrupamentos, a base decimal e os dígitos usados.
  const parts = formatter.formatToParts(1234567.8);
  const [first, group, middle, repeat, last, decimal, fraction] = parts;
  if (parts.length !== 7 ||
      first?.type !== "integer" || first.value !== "1" ||
      group?.type !== "group" || (group.value !== "." && group.value !== ",") ||
      middle?.type !== "integer" || middle.value !== "234" ||
      repeat?.type !== "group" || repeat.value !== group.value ||
      last?.type !== "integer" || last.value !== "567" ||
      decimal?.type !== "decimal" || decimal.value !== (group.value === "." ? "," : ".") ||
      fraction?.type !== "fraction" || fraction.value !== "8") {
    throw new RangeError("Convenção numérica incompatível com o agrupamento decimal");
  }
  return group.value;
}
