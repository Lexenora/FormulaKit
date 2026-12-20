# Predicados, condicionais, extremos e máscaras

<!-- JeanCarloEM.com · https://jeancarloem.com · https://github.com/Lexenora/FormulaKit · MPL-2.0 · https://mozilla.org/MPL/2.0/ -->
Especialização do [RCF global](../RCF.md), §§ 3–7, 10–12, 15–16 e 20–21. FTs 012 e 013. Os nomes adicionais permanecem planejados até a comprovação na distribuição.

## Superfície pública

As operações abaixo DEVEM integrar o nível basic da família indicada, seus níveis cumulativos, catálogo, tipos, imports granulares e bundles correspondentes. O primeiro argumento dos predicados é `unknown`. Um valor inválido produz `false`. Configuração inválida DEVE produzir erro explícito. [PENDENTE-CODIGO]

| Família | Assinatura | Resultado |
| --- | --- | --- |
| validation | `isBool(value)` | guarda de tipo para booleano primitivo, inclusive false |
| validation | `isTrue(value)` | verdadeiro apenas para true e número 1 |
| validation | `isStr(value)` | guarda de tipo para string primitiva, inclusive vazia |
| validation | `isEmpty(value, options?)` | string vazia após trim, null e undefined conforme opções |
| validation | `isNum(value, options?)` | número finito ou representação aceita pelo contrato decimal |
| validation | `isInt(value, options?)` | número válido com valor integral |
| validation | `isFloat(value, options?)` | número válido fracionário ou string decimal explícita, inclusive "2,00" |
| logic | `IF<T, F>(condition, whenTrue: T, whenFalse: F): T \| F` | seleciona o valor do ramo pela regra de isTrue |
| math | `min(values, options?)` ou `min(...values)` | menor número válido |
| math | `max(values, options?)` ou `max(...values)` | maior número válido |

As opções booleanas independentes `nullIsEmpty` e `undefinedIsEmpty` DEVEM valer true por padrão. Outros tipos, inclusive false, zero, arrays, objetos e wrappers, nunca indicam vazio. Objetos com conversores próprios NÃO DEVEM ser coercidos. As strings "true" e "1" falham em isBool e isTrue. [PENDENTE-CODIGO]

A condição de IF DEVE aceitar unknown e escolher o segundo argumento exclusivamente para true ou 1. Os três argumentos são exigidos, inclusive quando um ramo contém undefined explícito. Aridade inválida DEVE gerar TypeError. Os argumentos são avaliados pelo chamador antes da seleção e funções passadas como valores jamais são invocadas pela operação. [PENDENTE-CODIGO]

## Normalização decimal compartilhada

isNum, isInt, isFloat, min e max DEVEM consumir uma única análise que preserve validade, valor e presença de separador decimal. O resultado não autoriza estreitar uma string original para number. A validação por finitude dos contratos exclusivamente numéricos e a conversão explícita de toNumber e toInteger DEVEM conservar domínio e falhas anteriores. [PENDENTE-CODIGO]

A análise DEVE aceitar number finito ou string com trim externo, sinal ASCII opcional e um ou mais dígitos ASCII inteiros, seguidos opcionalmente de um separador e pelo menos um dígito fracionário. Rejeitar vazio, espaços internos, prefixos de base, expoente textual, NaN, infinitos, excesso sem finitude e coerção de outros tipos. Usar IEEE 754 com arredondamento documentado, rejeitar texto integral fora da faixa segura e perda de valor não nulo para zero. isInt DEVE usar o valor integral da base válida, distinguindo-o do contrato de inteiro seguro. [PENDENTE-CODIGO]

Sem locale, um único ponto ou vírgula DEVE indicar decimal. Com ambos, o último separa a fração e o outro agrupa milhares. Separador repetido só agrupa. Grupos exigem 1 a 3 dígitos iniciais e exatamente 3 nos seguintes, sem grupo após o decimal. Rejeitar misturas malformadas. Um agrupamento isolado de três dígitos à direita só tem prioridade quando o locale explícito o identificar como tal e o grupo inicial for válido. [PENDENTE-CODIGO]

A opção `locale` DEVE orientar a desambiguação por `Intl.NumberFormat(...).formatToParts`. Um adaptador de navegador PODE fornecer explicitamente a preferência da lista de idiomas. Sem preferência ou sem Intl no perfil padrão, usar a regra determinística sem locale. Locale inválido, indisponível quando exigido ou com convenção não suportada DEVE ser diagnosticado. Formas inequívocas com ponto ou vírgula continuam válidas nos dois perfis. [PENDENTE-CODIGO]

| Entrada | Sem locale | pt-BR | en-US |
| --- | ---: | ---: | ---: |
| `1.234` | 1.234 | 1234 | 1.234 |
| `1,234` | 1.234 | 1.234 | 1234 |
| `1.234,56` | 1234.56 | 1234.56 | 1234.56 |
| `1,234.56` | 1234.56 | 1234.56 | 1234.56 |

min e max DEVEM preservar a assinatura de vetor readonly de números e aceitar vetor de números e strings com opções finais ou argumentos escalares mistos sem opções. Retornar number, preservar o desempate de Math.min e Math.max para ±0, rejeitar ausência ou vetor vazio com RangeError e valor inválido, buraco ou vetor aninhado com TypeError. Percorrer uma vez sem mutar, expandir a coleção em argumentos ou descartar inválidos. [PENDENTE-CODIGO]

## Exemplos e limites

Cada declaração pública DEVE ter TSDoc compatível com JSDoc contendo finalidade, assinatura tipada, parâmetros, retorno, efeitos, falhas, limites e exemplos reais por comportamento relevante. A referência externa DEVE derivar da fonte e os exemplos públicos DEVEM ser exercitados pela suíte, inclusive as quatro linhas da tabela, null e undefined com opções invertidas, booleanos, negativos, aridades e IF com funções como valores. [PENDENTE-CODIGO]

A apresentação numérica DEVE usar Intl.NumberFormat com locale, agrupamento, escala e arredondamento explícitos, distinguindo porcentagem em fração e moeda identificada. Os exemplos DEVEM incluir inteiros e decimais, casas fixas e variáveis, negativos, prefixos e sufixos, separadores dos dois perfis, moeda, percentual, arredondamento e entrada textual validada. Para nulos e vazios demonstrar a decisão antes de formatar. A máscara textual do § 5.1 opera sobre caracteres, sem inferir valor monetário ou arredondar. [PENDENTE-CODIGO]

O plano de máscara DEVE preservar a sintaxe compacta publicada, literais, escapes, classes, alternativas, transformações, preenchimento e cache limitado. Validar profundidade inclusive em transformações encadeadas e verificar o limite de saída em unidades UTF-16 antes de cada acréscimo, inclusive o último, com diagnóstico MASK_LIMIT e validate falso no excesso. Exercitar `applyMask("12", "##", {maxOutputLength: 1})`, o limite exato 2, literal final, repetição, preenchimento, expansão de caixa, Unicode e reutilização com limites distintos. [PENDENTE-CODIGO]
