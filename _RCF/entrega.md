# Entrega do produto e publicação de conteúdo

<!-- JeanCarloEM.com · https://jeancarloem.com · https://github.com/Lexenora/FormulaKit · MPL-2.0 · https://mozilla.org/MPL/2.0/ -->
Especialização do [RCF global](../RCF.md), §§ 15.2 e 17–22. FTs 014 a 016. Os canais previstos só adquirem estado publicado após confirmação remota.

## Identidade e versão

A identidade npm DEVE permanecer `@jeancarloem/formulakit`. O repositório canônico atual é [Lexenora/FormulaKit](https://github.com/Lexenora/FormulaKit), sucessor do endereço jcempro/FormulaKit dos §§ 15.2, 18 e 21. A verificação de procedência DEVE conferir a continuidade do histórico no sucessor e manter a âncora externa. Antes do gatilho, o Trusted Publisher DEVE corresponder ao proprietário vigente, repositório FormulaKit e workflow release.yml. Redirecionamento de URL não comprova o vínculo OIDC. [PENDENTE-CODIGO]

Para esta série autorizada, cada recurso funcional validado DEVE produzir um incremento explícito de patch sobre a última versão confirmada nos canais. Somente após o aceite de todas as frentes e dos incrementos anteriores a entrega final DEVE somar um ao minor vigente e zerar o patch. Exemplo a partir de 0.1.0 com dois incrementos, 0.1.1, 0.1.2 e 0.2.0. A exceção ao § 18 limita-se à cadência aditiva deste ciclo. Quebra de compatibilidade, divergência de bases ou versão ocupada com bytes distintos DEVE impedir o envio. [PENDENTE-CODIGO]

## Release

O comando `npm run release -- <versão>` DEVE orquestrar o fluxo do § 18 por configuração declarada e hooks oficiais. Antes de gravar ou enviar qualquer commit preparatório, conferir perfil consumidor, árvore limpa, branch dev, identidade em pacote, lock, build e destinos, validações, seleção de artefatos e pré-requisitos externos. A simulação DEVE verificar a mesma seleção local sem gravar, usar rede, empacotar ou disparar publicação e explicitar condições externas ainda não verificadas. [PENDENTE-CODIGO]

Os eventos prepare, verify e published DEVEM respectivamente validar a elegibilidade do produto, conferir a seleção e os hashes gerados e confirmar os efeitos publicados. O hook de release recebe evento e payload congelados, devolve observação síncrona identificável e falha antes da etapa dependente. O perfil consumidor NÃO DEVE montar a distribuição da Norma, exigir seu ZIP, alterar o núcleo gerenciado ou substituir o fluxo principal. Incompatibilidade bloqueia a publicação afetada antes do primeiro efeito. [PENDENTE-CODIGO]

O workflow release.yml DEVE utilizar um único tarball por pacote validado, confirmação npm por integridade e dist-tag antes da tag, anexos por implementação funcional, notas, manifesto, histórico de chaves e arquivo `documentation-v<versão>.pkzip` gerado da revisão correspondente. A seleção de documentação inclui RCF e exclui estado operacional. Apenas a distribuição WASM inclui binário e fachada. Cada ativo DEVE estar ligado à versão, commit, origem, hash e tamanho, com validação de consumo após download. [PENDENTE-CODIGO]

Retomada DEVE verificar estado remoto, confirmar bytes já presentes, executar só efeitos faltantes e parar em divergência ou envio incerto. Confirmar tag, release latest, assets, remoção do gatilho e convergência de dev e main preservando históricos. O encerramento de #1 DEVE depender da validação integral das FTs correlacionadas e de evidência pública rastreável. [PENDENTE-CODIGO]

## Site, demo e documentação

O comando `npm run publish` DEVE publicar apenas conteúdo, por hook principal publish.js e fases pre e post quando necessárias. Usar argumentos, configuração e raiz do contexto oficial, validar o destino e falhar em retorno incompleto. A simulação DEVE descrever a revisão, o workflow e o conteúdo sem escrever ou acessar a rede. O fluxo NÃO DEVE criar versão, tag ou pacote. [PENDENTE-CODIGO]

A automação DEVE reutilizar o workflow de documentação do § 21, associar a revisão exata ao artefato estático e permitir retomada manual idempotente quando o evento do release não provocar execução. Confirmar o ID da execução, revisão, resultado do deploy e disponibilidade pública por HTTPS com conteúdo identificável. Falha após o upload conserva a publicação imutável e permite recuperar apenas o canal ausente. [PENDENTE-CODIGO]

O site DEVE oferecer descrição, autoria, repositório, acesso ao portal, uma ação de download para as releases e demo funcional. A demo DEVE executar localmente funções da versão distribuída, mostrar entradas, resultado e erro e distinguir os motores efetivamente disponíveis. HTML navegável sem script, teclado, toque, foco visível, contraste, ajuste a telas pequenas e falha de recurso opcional integram o aceite. [PENDENTE-CODIGO]

A entrada não versionada do portal DEVE abrir latest. Um seletor acessível DEVE listar os dez estados distintos mais recentes ou todos quando houver menos, deduplicando por conteúdo de documentação e RCF e conservando cada vínculo de release. Usar a primária no seletor só na ausência de releases. Testar zero releases, repetições, mais de dez estados, mudança exclusiva do RCF, links, retorno a latest e recuperação sem duplicação. [PENDENTE-CODIGO]
