# FormulaKit

Biblioteca TypeScript universal de funções utilitárias, granular por escopo e nível, para navegador, Node.js e runtimes ECMAScript compatíveis.

[![Release v0.1.0](https://img.shields.io/badge/release-v0.1.0-blue)](https://github.com/Lexenora/FormulaKit/releases/tag/v0.1.0)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MPL--2.0-blue)](./LICENSE)

## Uso

O pacote TypeScript publicado no npm é o `@jeancarloem/formulakit@0.1.0`. O manifesto declara Node.js 20 ou superior. Para instalar essa versão, execute

```sh
npm install @jeancarloem/formulakit@0.1.0
```

```ts
import { clamp } from "@jeancarloem/formulakit/math/basic";
import { factorial } from "@jeancarloem/formulakit/math/advanced";
import { and, orValue } from "@jeancarloem/formulakit/logic";
import { applyMask } from "@jeancarloem/formulakit/text";

clamp(15, 0, 10); // 10
factorial(5); // 120
and(true, true, false); // false
orValue(undefined, "resultado"); // "resultado"
applyMask("12345678901", "###.###.###-##");
```

O pacote oferece ESM e CommonJS com os mesmos exports e tipos. O entry point raiz retorna os namespaces dos 11 escopos; imports granulares evitam carregar escopos alheios.

## Escopos e níveis

Os escopos disponíveis são `math`, `logic`, `text`, `statistics`, `finance`, `datetime`, `collections`, `validation`, `conversion`, `spreadsheet` e `br`.

- `basic`: subconjunto essencial;
- `advanced`: contém integralmente `basic` e acrescenta operações avançadas;
- subpath sem nível, como `@jeancarloem/formulakit/math`: alias de `advanced`.

Exemplo de cumulatividade:

```ts
import { add } from "@jeancarloem/formulakit/math/basic";
import { add as sameAdd, factorial } from "@jeancarloem/formulakit/math/advanced";
```

Bundles combinados `core`, `data` e `business`, bundle completo, builds individuais e fontes TypeScript consumíveis são gerados em `dist/`. A matriz produz `.js`, `.mjs`, `.cjs`, `.d.ts` e sourcemaps quando aplicáveis, usando target ES2024, calculado pela política normativa de dois anos antes da edição ECMAScript publicada mais recente registrada.

## Máscaras declarativas

O compilador de máscaras é limitado, cacheável e não avalia código. A sintaxe compacta inclui:

| Sintaxe                  | Significado                                      |
| ------------------------ | ------------------------------------------------ |
| `#`, `A`, `X`, `@`       | dígito, letra, alfanumérico e qualquer caractere |
| `?`, `+`, `{n}`, `{n,m}` | opcional e repetições                            |
| `(…)`, `\|`              | grupo e alternativas ordenadas                   |
| `>`, `<`                 | transformação para maiúsculas e minúsculas       |
| `~c{n}`                  | preenchimento com o caractere `c`                |
| `\c`                     | literal escapado                                 |

`compileMask` permite reutilizar a máscara compilada; `applyMask` oferece o caminho direto. Limites de entrada, saída, profundidade e estados protegem contra execução abusiva.

## Validação e lógica

O escopo `validation` inclui validadores de e-mail, UUID, IPv4, URL HTTP(S), Luhn e comprimento, além de regex fornecida pelo consumidor, composição `allOf`/`anyOf`/`oneOf`/`notRule`, retorno booleano e diagnóstico com motivo/posição. Regex potencialmente abusiva é rejeitada por padrão.

Na branch `dev`, após `npm run build`, importe os predicados de `@jeancarloem/formulakit/validation/basic`. Eles também estão disponíveis no nível avançado. A versão 0.1.0 publicada ainda não os inclui.

```ts
import { isBool, isTrue, isStr, isEmpty, isNum, isInt, isFloat } from "@jeancarloem/formulakit/validation/basic";

isBool(false); // true
isTrue(1); // true
isTrue("1"); // false
isStr(""); // true
isEmpty("  "); // true
isEmpty(null, { nullIsEmpty: false }); // false
isNum("1.234,56"); // true
isNum("1e3"); // false
isInt("1.234"); // false
isInt("1.234", { locale: "pt-BR" }); // true
isInt("2,00"); // true
isFloat("2,00"); // true
isFloat("1,234", { locale: "en-US" }); // false
```

Sem `locale`, um único ponto ou vírgula separa a fração. Com `locale` explícito, o agrupamento de milhares tem prioridade quando válido. A opção exige suporte de `Intl.NumberFormat` e uma convenção compatível. Com os dois sinais, o último separa a fração. O texto `"2,00"` representa um inteiro e também contém uma fração explícita. Os predicados preservam o tipo da entrada e usam o arredondamento IEEE 754. Inteiros textuais fora da faixa segura e valores não nulos que seriam convertidos em zero são inválidos.

Na branch `dev`, `min` e `max` aceitam esses mesmos formatos decimais. Use um vetor para fornecer o `locale`. Também é possível passar valores separados sem opções. A função `range` de `statistics` continua exigindo números finitos.

```ts
import { min, max } from "@jeancarloem/formulakit/math/basic";

min("-2,5", 0, "3.5"); // -2.5
min(["1.234", 10], { locale: "pt-BR" }); // 10
max(["1,234", 10], { locale: "en-US" }); // 1234
```

O escopo `logic` separa variantes estritas (`and`, `or`, `xor`), truthy (`andTruthy`, `orTruthy`, `xorTruthy`), orientadas a valor (`andValue`, `orValue`, `exactlyOneValue`) e lazy (`lazyAnd`, `lazyOr`, `lazyXor`). Assim, coerção e curto-circuito nunca ficam implícitos.

A função `IF` em `@jeancarloem/formulakit/logic/basic` na branch `dev` requer três argumentos. Apenas `true` e o número `1` selecionam o primeiro ramo. Por exemplo, `IF("1", "sim", "não")` retorna `"não"`. O chamador avalia ambos os argumentos antes da seleção. A função preserva o valor escolhido sem invocá-lo.

## Analisar uma expressão DSLens

Na branch `dev`, o adaptador opcional interpreta a expressão de forma síncrona. Ele devolve os dados da requisição e o seletor, sem acessar a URL. Se o parser rejeitar a expressão, o resultado será `null`. Os utilitários comuns funcionam sem instalar o DSLens.

Para experimentar no próprio repositório, use Node.js 20.19.0 ou superior, execute `npm ci --ignore-scripts` e depois `npm run build`. O exemplo usa o código local. A versão publicada do FormulaKit 0.1.0 ainda não inclui o adaptador.

```js
import { parseDslExpression } from "@jeancarloem/formulakit/dslens";

const dados = parseDslExpression('${"https://example.org/dados.json"}.cidade');
console.log(dados?.path); // .cidade
console.log(dados?.request); // null
```

Em um projeto que consuma a compilação de `dev`, instale também o pacote opcional `@jeancarloem/dslens` pelo [ativo da release v0.1.0](https://github.com/Lexenora/DSLens/releases/tag/v0.1.0).

```sh
npm install --ignore-scripts https://github.com/Lexenora/DSLens/releases/download/v0.1.0/jeancarloem-dslens-0.1.0.tgz
```

A revisão [394b3c11](https://github.com/Lexenora/DSLens/tree/394b3c1148b5550d1ec294873ee157c06fbe921d) usa a licença MPL-2.0. O SHA-256 do arquivo é `95c7131071680a5655a2557f803a7d4a325a4678824d56734d1ba642f9cef447`. O [lock de desenvolvimento](./package-lock.json) fixa a origem e a integridade SHA-512.

## Assinatura de cada artefato

Cada arquivo de código, tipo ou fonte consumível gerado incorpora um bloco `FormulaKitSignature/v1` exclusivo da própria superfície. A assinatura ultracompacta omite nomes dispensáveis de parâmetros e contém somente identidade, exports, tipos estruturais indispensáveis e hash canônico. `dist/manifest.json` associa cada artefato ao SHA-256 de seus bytes, tamanho, formato, target e assinatura.

Builds de navegador registram apenas a própria assinatura em `globalThis.FormulaKit.manifests`. A consulta retorna snapshots ordenados, de protótipo nulo e profundamente congelados; registros anteriores não são substituídos e qualquer colisão de identidade falha antes de alterar o conjunto.

```js
await import("@jeancarloem/formulakit/browser");
const manifests = globalThis.FormulaKit.manifests;
Object.keys(manifests); // identidades em ordem determinística
Object.isFrozen(manifests); // true
```

## Procedência criptográfica

`FormulaKitSignature/v1` comprova a superfície declarada e o manifesto superior comprova os bytes, mas nenhum dos dois certifica isoladamente a autoria do produtor. O histórico `FormulaKitKeyHistory/v1` é validado por assinatura Ed25519, encadeamento append-only, rotação e revogação; o release `0.1.0` permanece explicitamente não atestável, pois precede a capacidade.

A fonte de desenvolvimento está em [provenance/keys/v1.json](./provenance/keys/v1.json). A primeira release com procedência assinada deverá fornecer o mesmo snapshot no subpath `@jeancarloem/formulakit/provenance/keys`, no anexo `provenance-keys-v1.json` e no commit da tag. O consumidor deve manter uma trust anchor independente e verificar a assinatura, a cadeia append-only, a rotação, a revogação, o intervalo da versão e o SHA-256 de `dist/manifest.json` extraído do pacote.

A URL do repositório, o subpath público do pacote, o asset do GitHub Release, a tag e um cache previamente validado são fontes alternativas de obtenção; nenhuma delas é uma fonte única de confiança. Releases anteriores à adoção nunca recebem assinatura retrospectiva fictícia.

Na árvore de desenvolvimento, o verificador é exportado por `@jeancarloem/formulakit/provenance`:

```ts
import { verifyProvenanceHistory } from "@jeancarloem/formulakit/provenance";

const result = await verifyProvenanceHistory(history, trustedPublicKeys, {
  version: packageVersion,
  artifactSha256: manifestSha256,
  minimumSequence: cachedSequence
});
```

No GitHub Actions, `FORMULAKIT_PROVENANCE_PRIVATE_KEY` é um segredo externo PKCS#8 Base64; `FORMULAKIT_PROVENANCE_PUBLIC_KEY` é uma variável pública DER/SPKI Base64 correspondente. Para uma rotação, `FORMULAKIT_PROVENANCE_PREDECESSOR_PRIVATE_KEY` é exigido apenas naquele Release e, se houver mais de uma chave não revogada, a variável pública `FORMULAKIT_PROVENANCE_PREDECESSOR_KEY_ID` identifica a predecessora. Para revogar uma chave durante um Release já assinado pela sucessora, configure `FORMULAKIT_PROVENANCE_REVOKE_KEY_ID` e `FORMULAKIT_PROVENANCE_REVOCATION_REASON`; a revogação é append-only e não apaga a autenticidade histórica. Nenhum segredo deve ser colocado em arquivo, log, fixture, pacote ou asset.

## Desenvolvimento e verificação

```sh
npm ci --ignore-scripts
npm run check
npm run docs
npm run validate:package
```

`npm run docs` gera uma referência HTML navegável diretamente da fonte TypeScript e dos blocos TSDoc/JSDoc. `npm run check` também valida o contrato documental, compila, testa funções e distribuição, verifica equivalência das assinaturas e gera a medição determinística de tamanhos. Qualquer divergência entre fonte, documentação, `.d.ts`, exports, assinatura embutida, registro do navegador ou manifesto superior invalida o gate.

Para gerar também o portal histórico em `.tmp/docs-site/portal/index.html`, execute `npm run docs -- --portal` com as tags locais disponíveis e a CLI `gh` autenticada. Esse modo consulta o inventário público do GitHub e gera arquivos locais. O seletor abre a documentação publicada mais recente e agrupa as versões de conteúdo idêntico. A geração padrão continua disponível sem acesso à rede.

Para testar o site, execute `npm run docs -- --site` com os mesmos pré-requisitos, npm, `tar` e acesso ao registro público do npm. Sirva `.tmp/docs-site/` por HTTP local para carregar os módulos da demo. Esse comando não publica conteúdo. Ele confere o tamanho e o SHA-256 do pacote da release estável, a integridade SHA-512 do npm e os módulos de navegador listados no manifesto. O arquivo `site.json` identifica a revisão do site, o commit da tag, a revisão informada pelo npm quando disponível e os hashes dos módulos.

## Release e publicação

A [release v0.1.0](https://github.com/Lexenora/FormulaKit/releases/tag/v0.1.0) e o [pacote npm](https://www.npmjs.com/package/@jeancarloem/formulakit) correspondem à primeira publicação. Na branch `dev`, os predicados básicos e numéricos, `IF`, as correções de limites de máscaras, o guia de formatação e o adaptador opcional DSLens aguardam publicação. A variante Rust/WASM está planejada. Consulte os [contratos especializados](./RCF.md#23-contratos-especializados-em-preparação) para acompanhar os critérios de entrega.

O fluxo de pacote usa `npm run release -- <versão>` e o workflow `release.yml` em `dev`. O parâmetro `--dry-run` verifica a preparação local. Antes do primeiro envio, confirme o perfil de empacotamento do produto, o vínculo do Trusted Publisher com `Lexenora/FormulaKit` e as chaves de procedência. A governança 0.1.24 [separou a montagem do consumidor](https://github.com/Axiotrel/governance/issues/23) da distribuição da própria governança. A integração do produto exige declarar os artefatos em `agentsGovernance.release.assets` e validar o workflow de release.

O workflow `Documentação da API` gera o site, a demo e o portal no GitHub Pages a cada release publicada ou por acionamento manual com o commit completo de `dev`. O [contrato de entrega](./_RCF/entrega.md) separa esse fluxo da publicação de pacotes.

- `npm run publish -- --dry-run` mostra a revisão local, o destino, o workflow e o conteúdo sem acesso à rede ou gravação pelo hook.
- `npm run publish` requer `dev` limpa, revisão enviada, CLI `gh` autenticada com acesso ao Pages e ao Actions, e HTTPS válido. O hook identifica uma execução da mesma revisão ou solicita uma nova, acompanha o envio iniciado e confere o deploy e os arquivos públicos.
- `npm run publish -- --verify` confere a execução e o conteúdo sem disparar outro envio. Use após falha de leitura, espera pelo cache ou resposta incerta. Se o workflow falhar, examine o ID no Actions e retome apenas os jobs com falha quando a causa estiver corrigida. Uma reserva em `.tmp/pages-<commit>.lock` evita repetir um envio sem confirmação nesta cópia local. Para reverter conteúdo, reverta a alteração em `dev`, valide e publique a nova revisão.

- [Referência da API](./docs/API.md)
- [Formatação de números e máscaras de texto](./docs/formatacao.md) reúne exemplos executáveis da branch `dev`.
- [Referência navegável publicada](https://formulakit.jcem.pro/)
- [RCF](./RCF.md): contratos normativos e critérios de aceite.
- [AGENTS.md](./AGENTS.md): processo e precedência operacional.
- [handoff.md](./handoff.md): estado operacional derivado.

## Autoria e licença

- JeanCarloEM — [https://jeancarloem.com](https://www.jeancarloem.com)
- Repositório: [Lexenora/FormulaKit](https://github.com/Lexenora/FormulaKit)
- [Mozilla Public License 2.0](./LICENSE) — uso, cópia, modificação e distribuição conforme seus termos.
