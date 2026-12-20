# Implementações e integração com DSLens

<!-- JeanCarloEM.com · https://jeancarloem.com · https://github.com/Lexenora/FormulaKit · MPL-2.0 · https://mozilla.org/MPL/2.0/ -->
Especialização do [RCF global](../RCF.md), §§ 2–4, 14–20. Origem [issue 1](https://github.com/Lexenora/FormulaKit/issues/1), FTs 010 e 011. Estado planejado até comprovação por célula.

## Portabilidade e equivalência

A implementação TypeScript DEVE manter os onze escopos, níveis, subpaths e formatos dos §§ 3 e 18 e continuar instalável, importável e executável sem binário WASM, inicialização de motor ou dependência de Rust. A fonte canônica do § 14 rege a variante TS e as declarações públicas das duas variantes. [PENDENTE-CODIGO]

A segunda implementação DEVE ter fonte Rust própria, compilação reproduzível para WebAssembly e distribuição independente com seu binário, fachada JS/TS, declarações e manifesto. A viabilidade e a utilidade por escopo exigem medir transferência, inicialização, memória e execução com entradas representativas. Inviabilidade demonstrada mantém o escopo pendente de decisão e impede alegar paridade ou encerrar a issue. [PENDENTE-CODIGO]

A fachada DEVE resolver o binário pelo módulo instalado, aceitar inicialização assíncrona explícita, compartilhar uma inicialização concorrente por instância e liberar a tentativa falha para nova chamada. Após inicialização, cada função conserva o sincronismo, os tipos, opções, valores, erros, ordem, efeitos e aridade da API comum. Memória, ponteiros e bindings ficam encapsulados. Ausência de WebAssembly, binário ausente, inválido ou incompatível DEVE falhar com diagnóstico próprio, sem carregar a implementação TS como substituta. [PENDENTE-CODIGO]

O grafo DEVE fluir de entry points para funções compostas, primitivas e dependências declaradas, sem ciclos ou leitura implícita de DOM, processo, navegador ou rede no núcleo. Cada escopo DEVE permitir importação granular e eliminação de código não usado. Adaptação de host e compartilhamento de tipos, vetores e metadados NÃO DEVEM introduzir dependência de execução entre variantes. [PENDENTE-CODIGO]

## DSLens

A única fonte de definição da DSL, gramática e parser DEVE ser [Lexenora/DSLens](https://github.com/Lexenora/DSLens). São proibidos parser paralelo, interpretação local de seletores, cópia de gramática ou substituição por outra DSL. As máscaras textuais do § 5.1 continuam limitadas à formatação de caracteres, sem resolução de expressões DSLens. [PENDENTE-CODIGO]

A integração DEVE partir de [v0.1.0](https://github.com/Lexenora/DSLens/tree/394b3c1148b5550d1ec294873ee157c06fbe921d), commit `394b3c1148b5550d1ec294873ee157c06fbe921d`, pacote `@jeancarloem/dslens`. Registrar origem, versão exata, integridade, licença e lock. A atualização DEVE invalidar a matriz afetada nas duas variantes e exigir nova comprovação antes da adoção. [PENDENTE-CODIGO]

Somente o adaptador opt-in DEVE consumir a exportação pública `parseDslExpression(source)` no host ECMAScript. O resultado tipado ou `null` da fonte oficial DEVE ser preservado, sem disparar resolução remota na análise. Na variante WASM a fachada entrega somente dados tipados validados à fronteira Rust. Recurso ausente na versão ou no host bloqueia a célula correspondente com descrição da lacuna na origem. O import utilitário comum NÃO DEVE buscar, instalar compulsoriamente nem inicializar o parser. [PENDENTE-CODIGO]

## Matriz de homologação

A matriz DEVE distinguir candidato, testado e indisponível por versão exata de runtime, sistema, arquitetura, escopo, nível, implementação, formato, capacidades e hash do artefato. A declaração atual de Node ≥20 do pacote TS permanece válida para o núcleo. A integração DSLens exige a interseção dos requisitos, a partir de Node 20.19.0 na versão fixada. [PENDENTE-CODIGO]

| Candidato | TS | Rust/WASM | Verificação própria |
| --- | --- | --- | --- |
| Node 20, 22 e 24 | ESM e CommonJS | fachada e binário local | importar de instalação limpa, sem DOM |
| Navegador real | ESM e bundles | fachada, URL e MIME do binário | carga parcial, CSP, falha de rede e registro do § 15.1 |
| Worker ECMAScript | módulo sem DOM | fachada sem DOM se disponível | mensagens e ausência de window e document |
| Outro runtime | condicionado ao manifesto | condicionado à capacidade WASM | versão e execução independentes antes de anunciar suporte |

A suíte DEVE testar cada distribuição isolada e executar os mesmos vetores nas duas, incluindo primitivas e composições, entradas inválidas e extremas, zero assinado, Unicode, locale, erros, ausência de APIs, concorrência e recuperação. Comparar também exports e tipos, efeitos, resolução granular e ausência de carga cruzada. Publicar a matriz com evidência por combinação e registrar diferenças inevitáveis sem simular suporte. [PENDENTE-CODIGO]
