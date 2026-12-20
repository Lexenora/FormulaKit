https://github.com/Lexenora/FormulaKit/issues/1

[ARCHITECTURE/GOVERNANCE] Estruturar biblioteca universal de utilitários ECMAScript com DSLens, TypeScript e Rust/WASM

# [ARCHITECTURE/GOVERNANCE] Estruturar biblioteca universal de utilitários ECMAScript com DSLens, TypeScript e Rust/WASM

## Objetivo

Normatizar o DSLens como fonte oficial do DSL e do parser e estruturar o projeto como uma **biblioteca universal, modular e granular de funções utilitárias**, consumível em navegadores, Node.js e demais runtimes ECMAScript declaradamente compatíveis. O projeto DEVE manter duas implementações obrigatórias e individualmente utilizáveis: TypeScript e Rust compilado para WebAssembly (WASM), com interfaces equivalentes para consumo.

## Requisitos normativos

### 1. Escopo, portabilidade e organização modular

- O produto DEVE ser uma biblioteca reutilizável, não uma aplicação vinculada exclusivamente a navegador, Node.js ou outro runtime.
- Os ambientes-alvo incluem **navegadores, Node.js e outros runtimes compatíveis com ECMAScript**, conforme matriz de compatibilidade explicitamente definida e validada. NÃO presumir que todos os runtimes oferecem as mesmas APIs ou capacidades.
- Organizar as funções com granularidade por **domínio/escopo, portabilidade e nível de abstração**, conforme inventário e finalidade reais. Distinguir, no mínimo, recursos portáveis entre runtimes de recursos que dependam de APIs específicas do ambiente; estruturar níveis básicos/primitivos e utilitários compostos quando essa distinção for pertinente.
- Manter funções independentes e módulos de escopo restrito, com dependências explícitas e unidirecionais. Evitar acoplamento desnecessário, ciclos, duplicação e dependências de ambiente em módulos universais.
- APIs específicas de navegador, Node.js ou de outro runtime DEVEM permanecer segregadas ou ser acessadas por adaptadores apropriados. Módulos universais NÃO DEVEM depender implicitamente de `window`, `document`, APIs de Node.js ou globals exclusivos de qualquer host.
- A organização DEVE permitir consumir somente os módulos e recursos necessários, sem exigir importação ou carregamento do conjunto integral da biblioteca.
- A taxonomia, os limites dos módulos e os pontos de entrada DEVEM ser definidos após inspeção da implementação e dos requisitos reais, sem presumir diretórios, funções, APIs ou arquitetura preexistentes.

### 2. Implementações obrigatórias

- O projeto DEVE fornecer duas implementações: **TypeScript** e **Rust/WASM** (se tecnicamente viável, útil e coenrente [faz sentido?]). Ambas são obrigatórias (nos requisitos de viabnilidade, utilidade e coerencia), individualmente utilizáveis e destinadas a oferecer as mesmas funcionalidades e o mesmo contrato público nos escopos suportados.
- A implementação TypeScript DEVE funcionar diretamente nos runtimes ECMAScript suportados, sem exigir, carregar ou inicializar WASM.
- A implementação Rust DEVE ser compilada para WASM e distribuída em conjunto com uma interface de consumo TypeScript/JavaScript. Essa interface DEVE encapsular carregamento, inicialização, comunicação e detalhes internos do WASM, expondo contrato de uso equivalente ao da implementação TypeScript.
- O consumidor da interface Rust/WASM NÃO DEVE precisar manipular diretamente memória linear, bindings ou mecanismos internos do WASM, salvo quando uma API avançada explicitamente documentada justificar essa exposição.
- Cada implementação DEVE poder ser instalada, importada, executada e testada individualmente, sem depender da outra para funcionar.
- Diferenças inevitáveis de runtime ou de capacidade PODEM ser encapsuladas, mas DEVEM ser documentadas e NÃO DEVEM gerar divergências semânticas injustificadas. Não declarar suporte a uma combinação de runtime e implementação sem validação.

### 3. DSLens: fonte oficial e integração

- Estabelecer **[Lexenora/DSLens](https://github.com/Lexenora/DSLens)** como fonte oficial e exclusiva do DSL, de sua definição e de seu parser.
- O DSLens PODE ser incorporado como submódulo Git, em diretório próprio, adequadamente nomeado e aninhado. Forma e localização DEVEM respeitar a estrutura, as convenções e a governança do repositório.
- Preservar rastreabilidade da origem, versão, commit e atualizações do DSLens.
- O projeto **NÃO DEVE reimplementar, duplicar ou manter implementação própria do DSL, de sua gramática ou de seu parser, NEM utilizar DSL, gramática ou parser alternativo** em substituição ao DSLens.
- Investigar os mecanismos efetivamente oferecidos pelo DSLens e definir como TypeScript e Rust/WASM os consumirão em cada runtime suportado. NÃO presumir compatibilidade, interfaces, bindings, formatos ou mecanismos de integração não comprovados.
- Se alguma integração exigir capacidade ainda não oferecida pelo DSLens, identificar a lacuna e avaliar a adequação necessária na fonte oficial. É PROIBIDO contornar a limitação mediante parser paralelo ou implementação divergente no projeto consumidor.

### 4. Contrato público e paridade funcional

- Definir contrato público comum às duas implementações, abrangendo funções, módulos, entradas, saídas, opções, validações, erros, efeitos observáveis e garantias aplicáveis.
- Preservar nomes, semântica e comportamento equivalentes entre TypeScript e a interface TypeScript/JavaScript de Rust/WASM, ressalvadas diferenças ambientais documentadas e justificadas.
- Separar claramente funções puras/portáveis de operações dependentes de recursos do host. Quando uma função não puder existir em determinado runtime, declarar sua aplicabilidade e condição de disponibilidade, sem simular suporte inexistente.
- Evitar expor detalhes internos de uma implementação no contrato compartilhado. Mudanças incompatíveis DEVEM ser avaliadas e tratadas conforme as regras de versionamento e compatibilidade do projeto.

### 5. Integração, distribuição e otimização

- Definir pontos de entrada e mecanismos de distribuição adequados aos runtimes e módulos efetivamente suportados, respeitando os padrões existentes do repositório após inspeção.
- A distribuição TypeScript NÃO DEVE incluir nem carregar WASM ou exigir dependências próprias da implementação Rust.
- A distribuição Rust/WASM DEVE disponibilizar o módulo `.wasm` e sua interface TypeScript/JavaScript como conjunto funcional, com resolução de caminhos, carregamento e inicialização adequados aos runtimes declarados como suportados.
- Avaliar incorporação conjunta ou distribuição separada dos recursos do DSLens conforme cada implementação e runtime; evitar cópias, dependências, código, assets e solicitações de rede desnecessários.
- Otimizar os artefatos de produção sem comprometer compatibilidade ou depuração necessária: permitir imports granulares, eliminação de código não utilizado (*tree-shaking* quando aplicável), minificação e empacotamento adequados a cada target.
- Não impor formato de módulo, bundler, diretório, ferramenta ou estratégia de publicação sem verificar a governança, os contratos e as necessidades reais do repositório.

### 6. Compatibilidade, testes e governança

- Definir e manter matriz explícita de compatibilidade por runtime, versão, implementação e capacidades necessárias, sem afirmar suporte universal não verificado.
- Criar testes de conformidade compartilhados para executar os mesmos casos nas implementações TypeScript e Rust/WASM e comparar resultados, erros e comportamentos observáveis.
- Testar separadamente cada implementação nos runtimes declarados como suportados, incluindo importação, inicialização, execução, interoperabilidade e distribuição dos artefatos.
- Cobrir funções básicas e compostas, módulos universais e específicos de runtime, limites, entradas inválidas, erros, ausência de APIs opcionais e combinações de capacidades relevantes.
- Adequar a implementação à governança vigente do repositório, preservando precedências e mecanismos oficiais de build, testes, publicação e release. Criar ou adaptar hooks somente quando necessários à integração efetiva das duas implementações e de seus artefatos.
- Atualizações do DSLens, mudanças de contrato e alterações de compatibilidade DEVEM manter rastreabilidade e acionar as verificações pertinentes em ambas as implementações e nos runtimes afetados.

## Critérios de aceite

- [ ] O projeto está estruturado e documentado como biblioteca universal de funções utilitárias para navegadores, Node.js e runtimes ECMAScript declaradamente compatíveis.
- [ ] As funções estão organizadas de forma granular por domínio/escopo, portabilidade e nível de abstração, com separação entre núcleo universal e recursos dependentes de runtime.
- [ ] Módulos universais não dependem implicitamente de APIs exclusivas de navegador, Node.js ou outro host; dependências e limites entre módulos são explícitos.
- [ ] DSLens está estabelecido como fonte oficial e exclusiva do DSL e de seu parser, com origem e versão rastreáveis.
- [ ] Está explícita a proibição de reimplementações locais e de DSLs, gramáticas ou parsers alternativos.
- [ ] A integração do DSLens foi verificada e definida para TypeScript e Rust/WASM nos runtimes suportados, sem presumir capacidades não comprovadas.
- [ ] Existem duas implementações obrigatórias, individualmente utilizáveis: TypeScript sem dependência de WASM e Rust compilado para WASM com interface TypeScript/JavaScript de consumo.
- [ ] A interface Rust/WASM oferece contrato de uso equivalente ao TypeScript e encapsula os mecanismos internos do WASM.
- [ ] A matriz de compatibilidade identifica runtimes, versões, implementações e limitações efetivamente testados.
- [ ] Imports, pontos de entrada e distribuição permitem consumir módulos granulares sem carregar recursos desnecessários.
- [ ] A distribuição TypeScript não inclui nem inicializa WASM; a distribuição Rust/WASM disponibiliza corretamente o módulo WASM e sua interface de consumo.
- [ ] Testes compartilhados comparam resultados, erros e comportamentos das duas implementações, e testes independentes validam cada runtime declarado como suportado.
- [ ] Build, empacotamento, publicação, release e governança permanecem consistentes com o repositório, sem introduzir targets ou garantias de compatibilidade não aprovados.

