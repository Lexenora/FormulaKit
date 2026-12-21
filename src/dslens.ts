// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/implementacoes.md

import { parseDslExpression as parse } from "@jeancarloem/dslens";

/**
 * Analisa uma expressão com o parser oficial do DSLens sem executar a requisição.
 * Disponível apenas no subpath opcional `@jeancarloem/formulakit/dslens` e na versão para navegador.
 *
 * @param source - Expressão completa, incluindo a URL e o seletor.
 * @returns O resultado original do parser ou `null` quando a expressão é inválida.
 * @example
 * `import { parseDslExpression } from "@jeancarloem/formulakit/dslens";`
 * `parseDslExpression('${"https://example.org/dados.json"}.cidade')?.path; // ".cidade"`
 */
export function parseDslExpression(source: string): import("@jeancarloem/dslens").ParsedDslExpression | null {
  return parse(source);
}
