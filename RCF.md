# RCF global — FormulaKit

## 1. Autoridade, escopo e conformidade

Este RCF define o contrato funcional, arquitetural e público do FormulaKit e complementa `./AGENTS.md`; processamento da IA, FTs, Git e operação do repositório permanecem sob a Norma Operacional superior.

A ordem normativa do produto é `./RCF.md` → sub-RCF aplicável → manifesto público canônico → `./README.md`; implementação, tipos, build, pacote, manifesto ou documentação divergente constituem não conformidade e NÃO redefinem este RCF.

Aplicam-se os contratos comuns de `./.ia.rules/core/contracts.md` e a linguagem normativa de `./.ia.rules/core/concepts/microconceitos.md`, especialmente MN-2119, MN-DENS, MN-PRES, MN-REF e MN-VAL.

Sub-RCF PODE especializar somente seu domínio, DEVE referenciar este arquivo e NÃO PODE reduzir força, cobertura, compatibilidade, segurança ou verificabilidade. [a2d98f2]

## 2. Finalidade, estado e limites

FormulaKit DEVE ser uma biblioteca TypeScript universal de funções utilitárias independentes, importáveis, composáveis e preferencialmente puras, consumível em client-side e server-side por API padronizada e estável. [a2d98f2]

O catálogo DEVE cobrir operações generalizáveis de texto, número, matemática, estatística, finanças, data e hora, coleções, validação, formatação, codificação, conversão, planilhas e padrões brasileiros, sem converter a estimativa inicial de aproximadamente 200 funções em meta, limite ou justificativa para duplicação. [a2d98f2]

Equivalência com Excel, LibreOffice ou utilitários existentes significa reproduzir a funcionalidade pretendida por contrato idiomático JS/TS; nome, erro histórico, coerção peculiar, arredondamento legado ou comportamento acidental só PODE ser preservado quando deliberado, documentado, testado e justificado por compatibilidade. [a2d98f2]

Estado documental em 2026-08-10: governança, licença, RCF, catálogo, implementação, dependências de desenvolvimento, testes, build e tarball npm validado existem; `@jeancarloem/formulakit@0.1.0` e o GitHub Release `v0.1.0` foram comprovados remotamente com o mesmo artefato, e publicação posterior NÃO DEVE ser anunciada como concluída antes da respectiva comprovação. [711bf8b]

O núcleo NÃO DEVE incorporar DOM, framework, rede, armazenamento, processo, sistema de arquivos ou estado global quando a operação puder ser expressa como transformação determinística de entradas. [a2d98f2]

## 3. Taxonomia e catálogo canônico

- **função pública**: operação estável exportada por entry point documentado e coberta por contrato, tipo e teste;
- **família**: agrupamento por semântica e vocabulário, não por conveniência física;
- **primitiva interna**: implementação compartilhada sem estabilidade pública e sem exportação acidental;
- **adaptador**: integração segregada com ambiente, locale, runtime ou recurso externo;
- **wrapper**: fachada mínima sobre capacidade nativa suficiente, mantida para uniformizar nome, assinatura, tipo e importação;
- **build**: artefato derivado para consumidor, runtime, formato e entry point declarados;
- **manifesto público**: inventário verificável de funções, contratos, estabilidade, imports e compatibilidade;
- **vetor canônico**: caso offline compartilhado que fixa entrada, opções, resultado ou falha e efeitos observáveis.

### 3.1 Escopos funcionais e níveis de capacidade

Cada família funcional DEVE constituir um **escopo** público, rastreável e importável, com identificador estável, namespace compartilhado, catálogo próprio e vínculo explícito aos artefatos; os escopos iniciais previstos incluem `math`, `logic`, `text`, `statistics`, `finance`, `datetime`, `collections`, `validation`, `conversion`, `spreadsheet` e `br`. [a2d98f2]

Escopo com volume suficiente DEVE expor níveis cumulativos `basic` e `advanced`; `basic` contém o subconjunto essencial e sustentável, enquanto `advanced` contém integralmente a mesma API de `basic` e acrescenta capacidades avançadas sem redefinir ou divergir das anteriores. [a2d98f2]

Um terceiro nível canônico `specialized` só PODE existir quando métricas de volume, complexidade, dependência, tamanho ou perfil de consumidor demonstrarem benefício objetivo; ele DEVE conter integralmente `advanced`, registrar a justificativa no manifesto e preservar a cadeia `basic ⊆ advanced ⊆ specialized`. [a2d98f2]

Escopo pequeno PODE declarar nível único; nesse caso, o nível canônico é `basic`, o import do escopo raiz é projeção equivalente e a futura adição de `advanced` NÃO DEVE alterar a semântica ou os tipos existentes. [a2d98f2]

Cumulatividade significa inclusão integral de exports, assinaturas, tipos, documentação, vetores e comportamento, mas NÃO exige duplicação física: reexportação, composição de chunks e compartilhamento interno DEVEM impedir código repetido e preservar tree-shaking. [2ad9117]

O import de nível DEVE usar subpath estável equivalente a `<pacote>/<escopo>/<nível>`; `<pacote>/<escopo>` DEVE resolver ao maior nível estável declarado para o escopo, e qualquer mudança desse default exige compatibilidade SemVer e manifesto explícito. [a2d98f2]

RCF, README, `exports`, `.d.ts` e manifesto público DEVEM declarar para cada escopo seus níveis, relação cumulativa, funções acrescentadas por nível, entry points, formatos, targets, bundles e estado; divergência entre essas projeções bloqueia build e publicação. [2ad9117]

Nome, casing e identidade de função DEVEM permanecer iguais entre níveis do mesmo escopo e entre import granular, bundle combinado e bundle completo; adaptação ambiental PODE alterar somente o invólucro autorizado, nunca o contrato funcional. [a2d98f2]

Cada função candidata DEVE demonstrar utilidade generalizável, diferença semântica material, assinatura previsível e família proprietária antes de integrar o catálogo; aliases só PODEM existir por compatibilidade comprovada e DEVEM apontar para um contrato único. [a2d98f2]

Capacidade nativa suficiente DEVE ser usada internamente; quando a operação integrar o catálogo, um wrapper mínimo DEVE manter a superfície uniforme sem duplicar algoritmo ou mascarar a semântica da plataforma. [a2d98f2]

O catálogo canônico DEVE registrar nome, família, finalidade, assinatura, parâmetros, retorno, mutabilidade, coerção, locale, precisão, erros, sincronismo, estabilidade, disponibilidade ambiental, importação e referência normativa. [a2d98f2]

## 4. Semântica transversal das funções

Função pública DEVE possuir nome idiomático JS/TS, parâmetros ordenados consistentemente dentro da família, tipos estritos e retorno determinístico para a mesma entrada e contexto explícito. [a2d98f2]

Entrada NÃO DEVE ser mutada, salvo operação cuja mutação seja intrínseca, esteja indicada pelo nome e tipo e seja documentada; a alternativa imutável DEVERIA ser a superfície preferencial. [a2d98f2]

Coerção implícita é proibida por padrão; função que aceite representação alternativa DEVE declarar conversão, precedência, perda possível, locale e falha, sem depender de truthiness ou conversão textual incidental. [a2d98f2]

`null`, `undefined`, `NaN`, infinitos, vazio, Unicode inválido, valor fora da faixa e tipo incompatível DEVEM possuir tratamento explícito por função ou família; silêncio documental NÃO autoriza aceitação nem fallback. [a2d98f2]

Opções DEVERIAM usar objeto final tipado quando houver duas ou mais escolhas independentes; defaults DEVEM ser estáveis, documentados e materializados sem depender de estado global. [a2d98f2]

Funções semanticamente relacionadas DEVEM compartilhar primitivas internas, política de nomes, opções e falhas; duplicação de lógica ou contratos quase equivalentes com diferenças acidentais é proibida. [a2d98f2]

## 5. Texto, normalização, busca e formatação

A família de texto DEVE distinguir comparação, busca, substituição, recorte, composição, normalização Unicode, caixa, espaços e formatação, preservando índices e unidade de medida documentados. [a2d98f2]

Operação sensível a caracteres DEVE declarar se mede unidades de código UTF-16, pontos de código ou grafemas; o default NÃO PODE variar entre runtimes. [a2d98f2]

Normalização Unicode DEVE exigir forma explícita ou default documentado entre NFC, NFD, NFKC e NFKD; normalização, remoção de diacríticos e transliteração NÃO são equivalentes. [a2d98f2]

Busca, comparação e ordenação dependentes de locale DEVEM receber locale/opções explícitos ou usar política canônica fixa; locale do processo, navegador ou sistema NÃO DEVE alterar resultado silenciosamente. [a2d98f2]

Substituição textual DEVE diferenciar literal e expressão regular, tratar `$`, barras e grupos sem interpolação acidental e impedir execução dinâmica. [a2d98f2]

### 5.1 Máscaras declarativas

O escopo `text` DEVE oferecer compilação e aplicação de máscaras declarativas mais gerais que máscaras convencionais de planilha, separando parse/compilação, aplicação, validação e diagnóstico para permitir reutilização e cache. [a2d98f2]

A gramática canônica DEVE seguir `mask = alternative`, `alternative = sequence { "|" sequence }`, `sequence = { term }`, `term = atom [ quantifier ] [ transform ]`, `atom = quoted-literal | escaped-literal | class | "(" alternative ")"`, `quantifier = "?" | "*" | "+" | "{" min [ "," [ max ] ] "}"` e `transform = ":" name [ "(" arguments ")" ]`; espaços fora de literais são proibidos salvo opção lexical expressa. [a2d98f2]

Literais citados e escapados DEVEM representar conteúdo fixo, inclusive prefixos e sufixos; classes DEVEM cobrir ao menos dígito ASCII, letra Unicode, letra ou número Unicode, qualquer ponto de código permitido e classe explícita negável, sem interpretar conteúdo como código. [a2d98f2]

Opcionais, repetições, grupos e alternativas DEVEM possuir precedência e associatividade documentadas; repetição aberta é limitada pelo tamanho da entrada e pelo limite global de saída, e alternativa DEVE escolher deterministicamente por ordem declarada sem backtracking exponencial. [a2d98f2]

Transformações DEVEM usar allowlist versionada, inicialmente apta a caixa, trim, normalização Unicode e preenchimento inicial/final com largura e literal explícitos; transformação desconhecida, argumento inválido ou resultado acima do limite DEVE falhar na compilação ou aplicação com código estável. [a2d98f2]

A aplicação DEVE permitir política explícita para entrada excedente, incompleta e caractere incompatível e DEVE distinguir resultado formatado de resultado estruturado com validade, posição de entrada, posição da máscara, grupos e motivo seguro. [a2d98f2]

Compilação DEVE produzir plano imutável, serializável quando seguro e independente de runtime; cache DEVE usar chave composta pela máscara normalizada, versão da gramática e opções semânticas, possuir limite/evicção e nunca crescer globalmente sem controle. [a2d98f2]

O compilador NÃO DEVE usar `eval`, `Function`, regex dinâmica não auditada nem recursão/alocação ilimitada; comprimento, profundidade, alternativas, grupos, quantificadores e saída DEVEM possuir limites publicados no manifesto e testes de abuso. [a2d98f2]

## 6. Números, matemática e arredondamento

A família numérica DEVE separar número IEEE 754, inteiro seguro, `bigint` e representação decimal quando suas faixas ou semânticas diferirem; conversão com perda NÃO DEVE ser silenciosa. [a2d98f2]

Função matemática DEVE declarar domínio, unidade angular, faixa, precisão, estabilidade e tratamento de `NaN`, infinidade, zero assinado e overflow quando aplicáveis. [a2d98f2]

Arredondamento DEVE declarar casas ou incremento, direção e estratégia de empate; `half-up`, `half-even`, truncamento, piso e teto NÃO DEVEM ser tratados como sinônimos. [a2d98f2]

Resultado decimal que exija exatidão financeira NÃO DEVE depender apenas de operações binárias IEEE 754 sem política explícita de escala e arredondamento. [a2d98f2]

Módulos, máximo divisor comum, mínimo múltiplo comum, combinatória, trigonometria e demais operações DEVEM validar domínio e evitar coerção não contratada. [a2d98f2]

## 7. Estatística e coleções numéricas

A família estatística DEVE distinguir população e amostra, declarar tratamento de conjunto vazio, dados ausentes, pesos, empates, ordenação e estabilidade numérica. [a2d98f2]

Agregações DEVEM aceitar somente valores cobertos pelo tipo e pela política de coerção; itens inválidos NÃO DEVEM ser descartados silenciosamente. [a2d98f2]

Média, mediana, moda, quantil, percentil, variância, desvio, correlação e regressão DEVEM documentar algoritmo ou propriedade observável suficiente para reproduzir resultados e tolerâncias. [a2d98f2]

Operação sobre iterable DEVE declarar se consome uma única passagem, materializa valores, preserva ordem e aceita sequência infinita; consumo ilimitado sem limite explícito é proibido. [a2d98f2]

## 8. Porcentagem, juros e finanças

A família financeira DEVE distinguir taxa em fração de taxa em pontos percentuais, período nominal de efetivo, juros simples de compostos e fluxo de entrada de fluxo de saída. [a2d98f2]

Valor monetário DEVE declarar unidade, escala, arredondamento e convenção de sinal; moeda NÃO DEVE ser inferida de locale nem representada como decoração sem contrato. [a2d98f2]

Valor presente, valor futuro, prestação, taxa, prazo, VPL, TIR e operações correlatas DEVEM declarar convenção temporal, posição do pagamento, tolerância, limites iterativos e condição de não convergência. [a2d98f2]

Resultado financeiro iterativo DEVE ser determinístico dentro da tolerância publicada e falhar de modo tipado ao não convergir; loop ilimitado ou retorno numérico enganoso é proibido. [a2d98f2]

## 9. Datas, horários e durações

Data civil, instante, horário local, fuso, duração e intervalo são conceitos distintos e NÃO DEVEM compartilhar representação ambígua na API pública. [a2d98f2]

Operação temporal DEVE declarar calendário, fuso, locale, unidade, inclusividade dos limites e política para horário inexistente ou duplicado por transição de fuso. [a2d98f2]

Parse DEVE exigir formato ou perfil aceito e rejeitar entrada parcialmente consumida; heurística dependente do runtime e interpretação automática ambígua de dia/mês são proibidas. [a2d98f2]

Formatação DEVE ser separada de cálculo e NÃO DEVE alterar o valor temporal; conversão de fuso DEVE preservar instante, enquanto substituição de fuso DEVE ser operação distinta. [a2d98f2]

Relógio atual e timezone default DEVEM entrar por parâmetro ou adaptador injetável para manter testes e resultados determinísticos. [a2d98f2]

## 10. Arrays, conjuntos, seleção e transformação

Operações de coleção DEVEM declarar preservação de ordem, estabilidade, igualdade usada, tratamento de buracos, duplicatas e mutabilidade. [a2d98f2]

União, interseção, diferença e unicidade DEVEM aceitar comparador ou seletor quando a igualdade padrão for insuficiente e NÃO DEVEM serializar objetos implicitamente como chave. [a2d98f2]

Ordenação DEVE ser estável, não mutante por padrão e determinística; comparador inválido, não transitivo ou dependente de estado DEVE ser tratado como violação contratual. [a2d98f2]

Agrupamento, indexação e associação DEVEM declarar comportamento diante de chave duplicada e proteger chaves especiais contra alteração de protótipo. [a2d98f2]

Seleção, paginação, janela, chunk, flatten e transformação DEVEM validar limites e profundidade, preservando o tipo mais específico que o contrato puder representar sem falsidade. [a2d98f2]

### 10.1 Operadores lógicos variádicos

O escopo `logic` DEVE disponibilizar operadores variádicos idiomáticos equivalentes a AND, OR e XOR, com quantidade arbitrária de operandos, retorno booleano e contratos separados para avaliação estrita, truthiness opt-in e retorno orientado a valor. [a2d98f2]

No perfil estrito, somente booleanos são válidos; `null`, `undefined` e qualquer outro tipo DEVEM falhar como entrada inválida, `all()` sem argumentos retorna `true`, `any()` sem argumentos retorna `false` e `xor()` sem argumentos retorna `false`. [a2d98f2]

`xor` variádico DEVE significar paridade ímpar de valores verdadeiros; a semântica “exatamente um” DEVE ser função distinta, para impedir ambiguidade quando três ou mais operandos forem verdadeiros. [a2d98f2]

O perfil truthiness DEVE ser selecionado explicitamente por função ou opção cujo nome o evidencie e aplicar exatamente `Boolean(value)` do ECMAScript homologado; ele NÃO DEVE contaminar defaults do perfil estrito. [a2d98f2]

Funções eager recebem valores já avaliados e PODEM interromper somente a inspeção interna; curto-circuito de avaliação DEVE usar variantes lazy com thunks tipados, invocados da esquerda para a direita e nunca após resultado conclusivo. [a2d98f2]

AND lazy PODE encerrar no primeiro falso e OR lazy no primeiro verdadeiro; XOR por paridade DEVE avaliar todos os operandos válidos, enquanto “exatamente um” PODE encerrar ao encontrar o segundo verdadeiro. [a2d98f2]

Variantes orientadas a valor DEVEM ser separadas das booleanas: `allValue` retorna o primeiro valor reprovado ou o último aprovado, `anyValue` retorna o primeiro aprovado ou o último reprovado e a variante de “exatamente um” DEVE retornar união discriminada que diferencie ausência, unicidade e multiplicidade; XOR de paridade NÃO DEVE retornar valor bruto ambíguo. [a2d98f2]

Nomes finais PODEM ser refinados no catálogo antes da implementação, mas semântica, namespace, imports, tipos e documentação DEVEM permanecer consistentes entre níveis e formatos. [a2d98f2]

## 11. Validação, formatação, codificação e conversão

Validador booleano DEVE retornar somente validade; função que precise explicar falhas DEVE oferecer resultado estruturado separado com código, caminho e mensagem segura. [a2d98f2]

O escopo `validation` DEVE fornecer validadores prontos para padrões comuns, validação por regex do consumidor, composição lógica e adaptadores para máscaras, documentos e predicados tipados, sem converter validação em coerção implícita. [a2d98f2]

Validador pronto DEVE declarar padrão, versão/fonte, normalização aceita, locale, limites e falsos pressupostos; regra regulatória ou externa mutável DEVE manter data de referência e vetores históricos. [a2d98f2]

Regex fornecida pelo consumidor DEVE ser clonada ou compilada sem mutar `lastIndex`, separar padrão de flags, rejeitar flag ou construção não homologada e distinguir perfil confiável de perfil não confiável. [a2d98f2]

Regex não confiável DEVE possuir limite de tamanho e complexidade, análise preventiva proporcional e execução em engine segura ou isolamento com timeout quando disponível; se o runtime não puder conter padrão potencialmente abusivo, a validação DEVE rejeitá-lo em vez de executá-lo sincronicamente sem limite. [a2d98f2]

Composição DEVE incluir equivalentes tipados a `allOf`, `anyOf`, `oneOf` e `not`, preservar ordem determinística, curto-circuito configurado e caminho do validador; composição cíclica ou profundidade acima do limite é inválida. [a2d98f2]

Cada validação DEVE possuir fachada booleana e, quando diagnóstico for material, resultado discriminado com `valid`, código, motivo seguro, posição/faixa, caminho e filhos; a fachada booleana DEVE derivar do mesmo núcleo sem executar a regra duas vezes. [a2d98f2]

Normalização NÃO DEVE ser confundida com validação: corrigir representação PODE preceder validação somente quando a transformação for explícita, reversível ou documentadamente lossy e coberta por teste. [a2d98f2]

Formatação de apresentação DEVE permanecer separada do valor canônico e declarar locale, símbolos, agrupamento, sinal e casas; saída formatada NÃO DEVE ser reutilizada como valor sem parse explícito. [a2d98f2]

Codificação e decodificação DEVEM declarar conjunto de caracteres, alfabeto, padding, normalização, tolerância e comportamento para sequência inválida; UTF-8 é o default textual quando o formato não impuser outro. [a2d98f2]

Conversão de unidade ou base DEVE declarar dimensão, fator, precisão e faixa e rejeitar combinações incompatíveis. [a2d98f2]

## 12. Planilhas e equivalências funcionais

Operação inspirada em planilha DEVE receber nome idiomático JS/TS e contrato independente, com matriz explícita de equivalência funcional e divergências relevantes. [a2d98f2]

Erros-célula, referência de célula, intervalo implícito e coerções de interface de planilha NÃO DEVEM vazar ao núcleo salvo capacidade especificamente normatizada. [a2d98f2]

Funções condicionais, de busca e de agregação DEVEM declarar igualdade, ordenação, correspondência aproximada, valor ausente e tratamento de matriz, sem reproduzir comportamento legado não intencional. [a2d98f2]

Compatibilidade alegada com Excel ou LibreOffice DEVE identificar versão/perfil avaliado, vetores comuns e divergências; sem essa evidência, a documentação DEVE usar apenas “equivalente funcional”. [a2d98f2]

## 13. Documentos e padrões brasileiros

A família brasileira DEVE separar limpeza, formatação, cálculo de dígito e validação estrutural; validação algorítmica NÃO comprova existência, titularidade, situação cadastral ou autenticidade documental. [a2d98f2]

CPF, CNPJ numérico atual, CNPJ alfanumérico quando vigente/aplicável, CEP, telefone/celular e conta-corrente DEVEM possuir contratos versionáveis com fonte pública da regra, data de referência, caracteres aceitos, máscara e limites. [a2d98f2]

Algoritmos de módulo 10 e módulo 11 DEVEM ser primitivas parametrizadas por pesos, direção, resto e mapeamento de dígito; CPF, CNPJ e outros documentos DEVEM compor essas primitivas sem duplicar lógica. [a2d98f2]

Conta-corrente e agência NÃO DEVEM ser validadas por regra universal inexistente; cada banco/perfil requer identificador e algoritmo comprovado, e perfil desconhecido DEVE falhar como não suportado. [a2d98f2]

Mudança regulatória DEVE atualizar fonte, data, vetores e versão compatível; suporte a padrão futuro NÃO DEVE alterar silenciosamente o contrato histórico. [a2d98f2]

## 14. Arquitetura, raízes e ambientes

TypeScript DEVE ser a fonte canônica do produto e JavaScript, declarações, maps, bundles e manifestos derivados DEVEM ser reproduzíveis a partir dela. [a2d98f2]

A raiz do repositório DEVE conter governança e documentação transversal; fontes do produto DEVEM residir em estrutura declarada, testes e fixtures em raízes próprias e artefatos publicados em saída gerada, sem expor configuração de desenvolvimento. [a2d98f2]

O núcleo DEVE ser agnóstico a DOM, Node.js, framework e ambiente; especialização necessária DEVE entrar por adaptador, subpath ou condição de exportação com consumidor comprovado. [a2d98f2]

Classes só PODEM representar estado, identidade, ciclo de vida ou estratégia substituível materialmente necessária; funções e composição DEVEM prevalecer quando reduzirem acoplamento, estado e custo de tree-shaking. [a2d98f2]

Estado global mutável, inicialização por import, detecção heurística de ambiente e dependência pública de path interno são proibidos. [a2d98f2]

Perfis previstos são `core`, `browser`, `worker`, `node`, `server`, `build` e `test`; cada entry point e build DEVE declarar os perfis incluídos e NÃO carregar código de outro ambiente sem necessidade. [a2d98f2]

## 15. API pública, tipos e erros

Cada export público DEVE constar no catálogo, possuir documentação TSDoc, tipo verificável, estabilidade e caminho de importação suportado; exportação acidental NÃO adquire estabilidade. [2ad9117]

Exports de nível superior DEVEM ser união cumulativa verificável dos níveis inferiores do mesmo escopo, e os tipos de uma função compartilhada DEVEM possuir identidade estrutural e nominal compatível em todos os subpaths e bundles. [2ad9117]

O pipeline DEVE rejeitar função presente em `advanced` e ausente em `basic` quando marcada como básica, símbolo duplicado com assinatura divergente, reexport circular, subpath sem tipos ou tipos que resolvam duas cópias incompatíveis da mesma identidade. [2ad9117]

O `.d.ts` DEVE representar integralmente funções, overloads, generics, parâmetros, opções, retornos, falhas tipadas e deprecações e DEVE ser validado contra exports e implementação. [2ad9117]

Se houver manifesto canônico separado, manifesto, `.d.ts` e exports reais DEVEM ter uma única autoridade derivável ou validação automática bidirecional; manutenção manual concorrente é proibida. [2ad9117]

### 15.1 Assinatura pública individual de artefato

Cada arquivo de código publicado no npm ou no GitHub Release — fonte consumível, módulo transpilado, entry point ou bundle — DEVE incorporar uma assinatura própria, exclusiva e claramente delimitada de sua superfície pública efetiva; arquivo auxiliar sem exports DEVE declarar superfície vazia ou vínculo inequívoco ao manifesto do contêiner, sem herdar exports de outro arquivo. [2ad9117]

A assinatura compacta usa o schema versionado `FormulaKitSignature/v1` e contém somente `v` (versão do schema), `id` (identidade canônica do artefato), `x` (exports), `t` (tipos customizados indispensáveis) e `h` (SHA-256 da forma canônica de `v`, `id`, `x` e `t`, excluído o próprio `h`); chaves, exports, overloads, uniões e campos DEVEM ser ordenados deterministicamente por ponto de código Unicode, enquanto a integridade byte a byte do arquivo permanece no manifesto superior para evitar autorreferência. [2ad9117]

Cada função em `x` DEVE representar a categoria função, sua sequência de overloads, os tipos posicionais de argumentos e o retorno, omitindo nomes de parâmetros; generics, opcionalidade, rest, `this`, construtores ou valores exportados só DEVEM aparecer quando integrarem a superfície real. [2ad9117]

Tipos públicos DEVEM priorizar representação estrutural puramente tipada e mínima; `t` só PODE introduzir identificador ou nome de campo quando sua ausência prejudicar consumo, composição, referência recursiva, inferência, interoperabilidade ou semântica pública, e anonimização que torne dois contratos distintos indistinguíveis é proibida. [2ad9117]

A assinatura NÃO DEVE conter nomes dispensáveis de parâmetros ou tipos, documentação, descrição, exemplo, origem editorial, estabilidade repetida, path interno nem informação já disponível em camada superior; concisão NÃO autoriza omitir diferença que altere uso ou tipagem. [2ad9117]

Fonte TypeScript, catálogo público e `.d.ts` canônico constituem a entrada autoritativa do gerador; a assinatura embutida, o arquivo executável e seu registro em manifesto de distribuição são derivados e DEVEM corresponder exatamente aos exports materializados naquela célula da matriz. [2ad9117]

Build DEVE rejeitar símbolo ausente, excedente ou com categoria, overload, argumento posicional, retorno, generic, opcionalidade ou tipo customizado divergente entre fonte, catálogo, `.d.ts`, assinatura individual e exports executáveis. [2ad9117]

Artefato destinado a navegador DEVE registrar sua assinatura em `globalThis.FormulaKit.manifests`, namespace público único e compartilhado; `FormulaKit` e `manifests` DEVEM ser propriedades não configuráveis, e a consulta DEVE fornecer snapshot de protótipo nulo, profundamente congelado e ordenado por `id`, sem expor `Map`, setter, método de remoção ou referência ao armazenamento interno. [2ad9117]

O mecanismo interno de registro DEVE ser único, versionado, oculto da API pública documentada e restrito a acrescentar uma assinatura validada; cada artefato acrescenta exclusivamente seu próprio `id`, e qualquer `id` preexistente — ainda que o conteúdo pareça idêntico — DEVE lançar falha estável de colisão antes de alterar o registro. [2ad9117]

Registros preexistentes NÃO PODEM ser sobrescritos, removidos ou redefinidos; falha posterior DEVE conservar integralmente o snapshot anterior, e a visão resultante DEVE ser idêntica para o mesmo conjunto de artefatos independentemente da ordem de carregamento. [2ad9117]

O registro append-only de metadados no build de navegador é o único efeito global autorizado por este contrato, DEVE ser declarado granularmente para o bundler e NÃO PODE inicializar função, capturar dado do consumidor nem contaminar builds ESM/CommonJS destinados a Node, worker ou server. [2ad9117]

Biblioteca terceira PODE enumerar, consultar e reter snapshots das assinaturas, mas tentativa de atribuir, definir, apagar ou mutar namespace, coleção, registro ou valor aninhado DEVE falhar ou permanecer sem efeito conforme o modo ECMAScript, nunca alterar observação posterior. [2ad9117]

Falhas de contrato DEVEM usar códigos estáveis e mensagens seguras, sem segredo, dado pessoal, path local ou conteúdo integral da entrada; erro interno NÃO DEVE ser apresentado como resultado válido. [2ad9117]

### 15.2 Procedência criptográfica e histórico de chaves

`FormulaKitSignature/v1` descreve integridade e superfície pública do artefato, mas NÃO comprova a autoria de quem o produziu; procedência criptográfica DEVE ser uma camada independente, verificável antes da aceitação do artefato. [2d58a15]

O histórico canônico de descoberta DEVE residir em `provenance/keys/v1.json`, acessível diretamente no repositório pela URL `https://raw.githubusercontent.com/jcempro/FormulaKit/main/provenance/keys/v1.json`, e a automação de cada Release DEVE publicar sua extensão válida sem depender do site de documentação. [2d58a15]

O documento DEVE usar `FormulaKitKeyHistory/v1`, conter `schema`, `sequence`, `previous`, `keys` e `signatures`, rejeitar chave JSON duplicada ou campo desconhecido crítico e declarar em cada chave ao menos `keyId`, `algorithm`, chave pública, estado, primeiro Release aplicável, último Release aplicável quando existente, sucessora ou predecessora quando existente e revogação quando existente. [2d58a15]

`keyId` DEVE identificar unicamente a chave pública e algoritmo normalizados, `algorithm` inicial DEVE ser `Ed25519`, conteúdo assinado DEVE usar serialização UTF-8 canônica com chaves ordenadas por ponto de código Unicode e `previous` DEVE ser o SHA-256 do documento canônico anterior sem ambiguidade de encoding. [2d58a15]

Consumidor DEVE iniciar por trust anchor independente e previamente autenticada, fornecida por configuração, dependência pinada, artefato de Release validado ou outro canal explicitamente confiado; URL, pacote npm, GitHub, manifesto de navegador e cache NÃO criam nem substituem essa confiança. [2d58a15]

Introdução de chave sucessora DEVE conter declaração de rotação assinada por chave previamente confiada ou procedimento explícito de recuperação da trust anchor; remoção, alteração ou reutilização de `keyId`, reordenação de histórico e extensão sem vínculo `previous` válido DEVEM falhar. [2d58a15]

Revogação DEVE impedir aceite de novas assinaturas da chave revogada e informar motivo, sequência e marco de eficácia; verificação de Release histórico DEVE distinguir autenticidade no momento de publicação de aceitabilidade atual, sem declarar automaticamente seguro artefato associado a chave posteriormente comprometida. [2d58a15]

Além da localização canônica, o mesmo histórico ou snapshot prefixal verificável DEVE estar disponível por subpath público do pacote, asset do GitHub Release, path da tag e cache local já validado; fontes em sequências distintas NÃO precisam ter bytes idênticos, mas DEVEM compartilhar prefixo append-only, schema e cadeia de assinaturas válidos. [2d58a15]

O consumidor DEVE verificar schema, assinatura, keyId assinante, continuidade `sequence` e `previous`, rotação, revogação, intervalo de Release, hash do artefato e política anti-downgrade antes de aceitar a procedência; ausência ou falha de qualquer evidência invalida a certificação e nunca deve cair silenciosamente para manifestação declarativa. [2d58a15]

Releases anteriores à adoção desta capacidade DEVEM ser declarados explicitamente como não atestáveis por esta cadeia, sem inventar assinatura retrospectiva; a primeira publicação com procedência criptográfica DEVE introduzir a trust anchor e o histórico inicial de modo auditável. [2d58a15]

Chave privada, material de recuperação e segredo de assinatura NÃO DEVEM integrar repositório, pacote, Release, manifesto, map, fixture, cache ou log; a automação DEVE recebê-los exclusivamente por mecanismo externo autorizado, produzir o mesmo snapshot no pacote, asset do Release e caminho canônico e bloquear a conclusão do Release quando a convergência falhar. [2d58a15]

Predicados `is*` DEVEM retornar `false` para valor estruturalmente inválido dentro do domínio declarado e NÃO DEVEM ocultar erro de configuração, algoritmo ou dependência. [a2d98f2]

Depreciação DEVE indicar substituto, motivo, versão de início e versão mínima de remoção; remoção ou mudança incompatível exige versão major. [a2d98f2]

## 16. Precisão, locale, segurança e privacidade

Toda função sensível a precisão DEVE declarar modelo numérico, tolerância e arredondamento; teste aproximado DEVE usar tolerância explícita adequada à escala. [a2d98f2]

Locale, timezone, moeda, calendário, collation e relógio DEVEM ser entradas explícitas ou defaults canônicos documentados; configuração ambiental implícita não pode alterar semântica. [a2d98f2]

Entrada é não confiável: parse, regex, recursão, alocação e iteração DEVEM possuir limites proporcionais e evitar execução dinâmica, prototype pollution, negação de serviço e exposição de dados. [2ad9117]

Expressão regular fornecida pelo consumidor DEVE ser distinguida de padrão interno; padrão interno vulnerável a backtracking catastrófico bloqueia publicação. [2ad9117]

Função pura NÃO DEVE emitir telemetria; adaptador que observe execução DEVE ser opt-in, não alterar resultado e aplicar minimização e redação de dados. [a2d98f2]

## 17. ECMAScript, build e otimização

Cada build DEVE resolver `TARGET_ECMA = edição ECMAScript publicada mais recente - 2 anos`, usando ano civil UTC e uma tabela versionada de edições publicadas; a edição ainda não publicada NÃO integra o cálculo. [2ad9117]

Compilador TypeScript, `lib`, transpilador, bundler e demais etapas dependentes DEVEM usar o mesmo target resolvido e registrar ano, fórmula, tabela e valor efetivo em metadado determinístico. [2ad9117]

Toolchain que não reconheça o target calculado DEVE falhar explicitamente, sem downgrade, substituição por `latest` ou ajuste silencioso. [2ad9117]

Build DEVE declarar consumidor, runtime, formato, entry point, tipos, externalizações, carregamento, compatibilidade, minificação, source map e estabilidade; formato sem consumidor ou validação é proibido. [2ad9117]

Otimização DEVE preservar comportamento, nomes públicos, tipos, maps e licença e favorecer tree-shaking, eliminação de código morto, deduplicação e ausência de dependência acidental; `sideEffects` DEVE refletir efeitos reais por arquivo. [2ad9117]

Artefatos relevantes DEVEM medir tamanho bruto, minificado, gzip e Brotli de modo reproduzível; budget só PODE ser fixado após baseline real aprovado e alterado com causa, quantificação e decisão explícita. [2ad9117]

A matriz de transpilação DEVE cruzar escopo, nível, combinação, formato e target a partir de um grafo canônico único; duas células equivalentes NÃO DEVEM recompilar sem necessidade nem produzir conteúdo semanticamente divergente. [2ad9117]

O target primário DEVE obedecer à fórmula ECMAScript dinâmica deste RCF; target adicional só PODE existir para consumidor comprovado, DEVE ser nomeado e manifestado e NÃO PODE rebaixar silenciosamente o target primário nem introduzir API/polyfill ausente nos demais builds. [2ad9117]

Cada artefato por escopo/nível DEVE preservar tree-shaking, `.d.ts`, sourcemap, banner, hash e vínculo à fonte; bundle combinado e completo DEVEM reutilizar chunks sem importar escopo alheio ao conjunto declarado. [2ad9117]

O gerador de artefatos DEVE produzir e validar a assinatura individual depois da resolução exata de exports e antes de minificação/empacotamento final, preservando bloco delimitado e registro equivalente em `.js`, `.mjs`, `.cjs` ou formato executável homologado. [2ad9117]

## 18. Distribuição, consumo e versionamento

FormulaKit DEVE ser distribuído por npm e GitHub Release com seleção equivalente e verificável de fontes TypeScript consumíveis, JavaScript executável, `.d.ts`, source maps apropriados, licença, metadados e manifestos. [2ad9117]

O GitHub Release DEVE disponibilizar, conforme a matriz aplicável e sem artefato redundante, builds individuais por escopo/nível, bundles combinados por perfil de consumidor, bundle completo e formatos/targets homologados, inclusive `.js`, `.mjs` e `.cjs` quando seus módulos correspondentes forem materialmente distintos e testados. [2ad9117]

Bundle combinado DEVE declarar lista ordenada de escopos e nível escolhido em cada um; bundle completo DEVE conter exatamente o maior nível estável de todos os escopos públicos, sem capacidades experimentais implícitas. [2ad9117]

Diretórios PODEM organizar artefatos por escopo, nível, formato e target quando aumentarem clareza, mas path físico NÃO DEVE vazar como import público nem quebrar subpath estável; manifesto é a autoridade da projeção path→identidade. [2ad9117]

O npm DEVE expor por `exports`/subpaths toda granularidade homologada, incluindo escopo raiz e nível, com condições e tipos correspondentes, permitindo consumir somente o necessário sem carregar inicialização ou código de escopo alheio. [2ad9117]

O manifesto DEVE enumerar inclusões cumulativas, arquivos, hashes, tamanhos, entry points, formatos, targets, condições, tipos e sourcemaps de cada artefato e provar que npm e Release representam a mesma identidade funcional. [2ad9117]

O manifesto de distribuição DEVE vincular cada arquivo à sua `FormulaKitSignature/v1`, ao hash de payload e à superfície efetiva; assinatura individual não substitui o inventário superior e o inventário superior NÃO PODE ampliar implicitamente a superfície do arquivo. [2ad9117]

ESM, CommonJS, `.mjs`, `.cjs`, subpaths granulares, browser, Node e bundle otimizado PODEM integrar a distribuição somente quando consumidor, runtime e valor material forem comprovados; extensões redundantes que representem o mesmo formato sem necessidade são proibidas. [2ad9117]

O pacote e o Release DEVEM permitir consumo sem toolchain de desenvolvimento, sem path interno e sem importar runtime, função ou dependência não utilizada; instalação a partir de tarball local em projeto externo limpo integra o aceite. [2ad9117]

`exports`, `types`, arquivos publicados e entry points DEVEM ser allowlist positiva e impedir acesso acidental a fonte interna, testes, fixtures, cache, segredos e configuração do construtor. [2ad9117]

O projeto DEVE usar SemVer: mudança incompatível de assinatura, tipo, coerção, resultado, erro, precisão, default, ordenação ou export é major; adição compatível é minor; correção preservadora é patch. [a2d98f2]

Nome definitivo do pacote npm permanece decisão humana anterior à primeira publicação; para artefatos de navegador, o prompt da FT-004 reserva expressamente apenas `globalThis.FormulaKit.manifests` e seu protocolo interno versionado, sem autorizar outro global público.

A publicação remota DEVE usar exclusivamente `.github/workflows/release.yml`, identificado como `Release do pacote FormulaKit`, acionado na branch `dev` por commit exclusivo do arquivo raiz `release`; o workflow DEVE usar Node.js 24, permissão OIDC mínima, executar os gates do produto, empacotar uma única vez, publicar ou confirmar bytes idênticos no npm, criar o GitHub Release somente depois da confirmação do registro, remover o gatilho e convergir `dev` na primária por avanço rápido. [e9e0379]

A primeira publicação de `@jeancarloem/formulakit` no npm DEVE ser manual; somente depois de sua confirmação e do vínculo do Trusted Publisher à organização `jcempro`, repositório `FormulaKit` e workflow `release.yml` o gatilho remoto PODE ser enviado, e versão npm preexistente só PODE ser preservada quando o workflow baixar do registro o tarball imutável, validar sua integridade e reutilizar exatamente esses bytes no GitHub Release. [e9e0379]

## 19. Dependências e cadeia de suprimentos

Recursos nativos adequados DEVEM ser preferidos e dependência só PODE ser adicionada por capacidade material, manutenção sustentável e custo total inferior à solução local segura. [2ad9117]

Dependência DEVE estar na categoria correspondente ao uso real; runtime, dev, peer e opcional NÃO são intercambiáveis. [2ad9117]

Lockfile, licença, origem, integridade, proveniência, vulnerabilidades e scripts de instalação DEVEM ser auditáveis; build NÃO DEVE depender de recurso remoto não fixado. [2ad9117]

Segredo, credencial, token, dado pessoal ou configuração privada NÃO DEVE integrar fonte, map, pacote, log, fixture, manifesto ou Release. [2ad9117]

Atualização de dependência DEVE comprovar compatibilidade, diff de cadeia, testes e efeito em tamanho; alerta sem exploração aplicável NÃO autoriza mudança regressiva nem dispensa registro. [a2d98f2]

## 20. Testes, CI, observabilidade e aceite

Cada função pública DEVE possuir testes unitários, vetores de borda e regressão que cubram tipos, coerção, limites, Unicode, locale, nulos, `NaN`, infinidade, precisão, arredondamento, mutabilidade, determinismo e erros conforme aplicabilidade. [2ad9117]

Validação DEVE comparar TypeScript, JavaScript e todos os formatos publicados, incluindo exports, `.d.ts`, browser real, worker quando suportado, Node, client/server, tree-shaking, importação granular, tamanhos, build reproduzível e consumo externo. [2ad9117]

Validação de distribuição DEVE extrair cada assinatura individual, comparar sua forma canônica com `.d.ts`, catálogo e exports reais, carregar em navegador todas as permutações materialmente distintas de artefatos e comprovar composição determinística, congelamento profundo, consulta externa, colisão segura e preservação dos registros anteriores. [2ad9117]

Testes de distribuição DEVEM verificar para cada escopo `basic ⊆ advanced ⊆ specialized` quando aplicável, equivalência do escopo raiz, ausência de escopos alheios no bundle, paridade de tipos e resultados entre build individual, combinado e completo. [2ad9117]

Máscaras DEVEM possuir vetores de gramática, precedência, literal, classe, opcional, repetição, grupo, alternativa, prefixo/sufixo, preenchimento, transformação, diagnóstico, cache, limites e entradas adversariais. [2ad9117]

Validadores DEVEM testar padrões prontos, regex confiável/não confiável, composição, posição/motivo, curto-circuito e contenção de abuso; teste de segurança que dependa de isolamento inexistente DEVE bloquear a capacidade correspondente. [2ad9117]

Operadores lógicos DEVEM testar aridade zero e arbitrária, estrito, truthiness, paridade XOR, exatamente um, valores orientados, `null`, `undefined`, tipo inválido e ordem/curto-circuito eager/lazy. [2ad9117]

`npm test` DEVE orquestrar conjuntos determinísticos com mocks e fixtures locais; integração externa real DEVE ser opt-in e sua falha só PODE afetar o aceite quando demonstrar causa no produto. [2ad9117]

Execução local e CI DEVEM preservar severidade, caso, duração e erro em estrutura estável; cor e animação são permitidas localmente, mas DEVEM ser desativadas em CI e nunca substituir dados parseáveis. [2ad9117]

Workflow DEVE executar quando runtime, teste, fixture, manifesto, dependência, configuração lógica ou próprio workflow mudar; alteração exclusivamente documental NÃO DEVE disparar matriz técnica, e `workflow_dispatch` DEVE permitir execução manual. [2ad9117]

Observabilidade de build DEVE registrar versões de runtime/toolchain, target ECMAScript, duração, contagem de testes, tamanhos e hashes sem segredos; métrica projetada DEVE ser distinguida de medição observada. [2ad9117]

Teste não executado NÃO DEVE ser declarado aprovado; publicação exige todas as validações obrigatórias executadas no artefato efetivamente distribuído. [2ad9117]

## 21. Documentação, licença e rastreabilidade

README, referência da API, exemplos, manifesto e changelog DEVEM acompanhar a superfície real e diferenciar `stable`, `experimental`, `deprecated`, `planned` e `unavailable`. [2ad9117]

Documentação de função DEVE explicar finalidade, parâmetros, retorno, efeitos, falhas, precisão, locale, mutabilidade, complexidade ou restrição relevante e incluir exemplo mínimo quando reduzir ambiguidade. [2ad9117]

Cada declaração pública TypeScript DEVE possuir bloco TSDoc compatível com consumidores JSDoc, estruturalmente analisável e adjacente à declaração; comentário sumário de uma linha, assinatura tipada isolada ou descrição gerada sem contrato semântico NÃO satisfazem a documentação de função. [b0902bd]

A referência navegável da API DEVE ser derivada deterministicamente da fonte TypeScript e de seus blocos TSDoc por ferramenta open source mantida, sem catálogo manual concorrente; geração e validação DEVEM rejeitar declaração pública ausente, comentário inválido, parâmetro documental divergente, retorno aplicável sem contrato ou saída vazia. [b0902bd]

O repositório DEVE expor comando local único para gerar a documentação e gate equivalente para CI. O workflow documental DEVE usar Node.js 24 ou superior, permissões mínimas, artefato estático imutável e GitHub Pages; DEVE executar em todo evento `release.published`, permitir `workflow_dispatch`, não criar versão, pacote, tag ou Release e não modificar branches. [b0902bd]

Publicação de pacote/Release exige geração documental aprovada antes do empacotamento, e a publicação da referência correspondente DEVE ocorrer após o Release publicado; falha documental invalida o ciclo sem reescrever publicação remota já imutável. [b0902bd]

Fonte humana editável e artefato comentável DEVEM manter cabeçalho conforme `./AGENTS.md` e `./.ia.rules/resources/traceability.md`; build minificado DEVE preservar banner ultrassucinto. [2ad9117]

Licença do projeto: Mozilla Public License 2.0, conforme `./LICENSE`. Autor comprovado: JeanCarloEM. Repositório comprovado: `https://github.com/jcempro/FormulaKit`. Site comprovado: `https://jeancarloem.com`.

Sentenças implementáveis usam `[PENDENTE-CODIGO]` até a FT técnica produzir commit causal; a sincronização futura DEVE substituir somente marcadores materializados pelo hash abreviado validado e manter mapa bidirecional sentença→FT→artefato→commit. [2ad9117]

## 22. Decisões e ordem de implementação

Antes da implementação material, decisão humana DEVE aprovar o nome do pacote npm, o catálogo mínimo da primeira versão e os formatos de distribuição que possuam consumidor comprovado. [2ad9117]

A implementação DEVE seguir: decisões e catálogo → schemas/manifesto/assinatura → escopos/níveis → primitivas → famílias priorizadas → máscaras/validação/lógica → API/exports/tipos → builds granulares/combinados/completo e registro global → testes multiformato → baseline/budgets → tarball consumidor → CI → publicação autorizada → sincronização causal. [2ad9117]

Prioridade inicial DEVERIA favorecer contratos transversais e famílias com maior reutilização — texto, números, coleções, datas, validação e dígitos — antes de expandir a cobertura financeira ou equivalências extensas de planilhas.

A FT-002 foi expressamente autorizada pelo prompt da FT-004, alcançou conclusão técnica e mantém a publicação remota condicionada a credenciais, ambiente e validações exigidas por este RCF.

## 23. Contratos especializados em preparação

- [Implementações e DSLens](_RCF/implementacoes.md) — portabilidade, parser oficial, conformidade e distribuição independente.
- [Utilitários e máscaras](_RCF/utilitarios.md) — assinaturas, coerção, locale, limites e exemplos verificáveis.
- [Entrega contínua](_RCF/entrega.md) — sucessão de repositório, cadência autorizada, hooks, canais e retomada.
