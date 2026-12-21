# Formatação de números e máscaras de texto

Use `Intl.NumberFormat` para apresentar uma quantidade e `applyMask` para organizar caracteres. Por exemplo, um preço precisa de moeda e arredondamento. Já um identificador como `"0012"` deve manter os zeros iniciais.

Os exemplos usam a versão de desenvolvimento do FormulaKit. Após `npm run build` na raiz, execute cada bloco separadamente como módulo ECMAScript no Node.js. Os comentários mostram a saída.

## Casas decimais, arredondamento e moeda

Quando `minimumFractionDigits` e `maximumFractionDigits` são iguais, a quantidade de casas é fixa. Com limites diferentes, o formatador pode omitir zeros finais. No empate, `halfExpand` arredonda para longe de zero. Ao arredondar para unidades, por exemplo, −2,5 vira −3.

```js
/** Cria um formatador com agrupamento e escala explícitos. */
function formato(locale, minimo, maximo, estilo = {}) {
  return new Intl.NumberFormat(locale, {
    useGrouping: true,
    minimumFractionDigits: minimo,
    maximumFractionDigits: maximo,
    roundingMode: "halfExpand",
    ...estilo
  });
}

const inteiro = formato("pt-BR", 0, 0);
const fixo = formato("en-US", 2, 2);
const reais = formato("pt-BR", 2, 2, { style: "currency", currency: "BRL" });
const percentual = formato("en-US", 1, 1, { style: "percent" });
const peso = formato("pt-BR", 0, 3);

console.log(inteiro.format(1234567)); // → 1.234.567
console.log(fixo.format(1234.5)); // → 1,234.50
console.log(reais.format(-1234.567)); // → -R$ 1.234,57
console.log(percentual.format(0.125)); // → 12.5%
console.log(inteiro.format(-2.5)); // → -3
console.log("Peso: " + peso.format(12.5) + " kg"); // → Peso: 12,5 kg
```

O estilo `percent` recebe uma fração e multiplica por 100 na apresentação. O código `BRL` identifica o real brasileiro. O espaço entre o símbolo e a quantia pode ser inseparável, conforme a versão da biblioteca de internacionalização do ambiente.

## Ausência, validação e conversão

Decida o que exibir para `null`, `undefined` e texto em branco antes da conversão. Um teste de valor verdadeiro descartaria também o zero. Neste exemplo, a entrada vem de um campo que usa ponto decimal e não admite agrupamento.

```js
import { isEmpty, isNum } from "@jeancarloem/formulakit/validation/basic";
import { toNumber } from "@jeancarloem/formulakit/conversion/basic";

const exibicao = new Intl.NumberFormat("en-US", {
  useGrouping: true,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  roundingMode: "halfExpand"
});

/** Exibe um traço para ausência e identifica texto fora do formato esperado. */
function apresentar(entrada) {
  if (isEmpty(entrada)) return "—";
  if (!isNum(entrada)) return "inválido";
  if (typeof entrada === "string" && (entrada.includes(",") || entrada.indexOf(".") !== entrada.lastIndexOf("."))) {
    return "inválido";
  }
  return exibicao.format(toNumber(entrada));
}

console.log(apresentar(null)); // → —
console.log(apresentar(undefined)); // → —
console.log(apresentar("   ")); // → —
console.log(apresentar(0)); // → 0.00
console.log(apresentar("1234.50")); // → 1,234.50
console.log(apresentar("1e3")); // → inválido
console.log(isNum("1.234,56")); // → true
console.log(apresentar("1.234,56")); // → inválido
console.log(toNumber("1e3")); // → 1000
```

`isNum` valida representações decimais, mas não modifica a entrada. `toNumber` usa a conversão numérica do JavaScript e exige um resultado finito. Por isso, aceita `"1e3"` e lança `TypeError` para `"1.234,56"`. Para comparar valores escritos com agrupamento ou vírgula, passe os textos diretamente a `min` ou `max` com o locale desejado.

## Máscaras e diagnósticos

Cada `#` consome um dígito obrigatório. Use `#?` para torná-lo opcional. Parênteses agrupam termos, `|` separa alternativas ordenadas e `>` aplica maiúsculas ao termo seguinte. Em `~0{2}##`, o plano escreve dois zeros fixos e exige dois dígitos da entrada. Para emitir um `#` literal, escape-o na máscara e dobre a barra invertida na string JavaScript.

```js
import { compileMask, applyMask } from "@jeancarloem/formulakit/text";

/** Evita apresentar como sucesso a saída parcial de uma máscara inválida. */
function resultado(resposta) {
  return resposta.ok ? resposta.value : resposta.error.code;
}

const cpf = compileMask("###.###.###-##");
console.log(cpf.validate("12345678901")); // → true
console.log(resultado(cpf.format("12345678901"))); // → 123.456.789-01
console.log(resultado(cpf.format("98765432100"))); // → 987.654.321-00

console.log(resultado(applyMask("ab12", ">(AA)-##"))); // → AB-12
console.log(resultado(applyMask("12", "~0{2}##"))); // → 0012
console.log(resultado(applyMask("1234", "(##-##|###)"))); // → 12-34
console.log(resultado(applyMask("123", "(##-##|###)"))); // → 123
console.log(resultado(applyMask("12", "\\###"))); // → #12
console.log(resultado(applyMask("xy", "##"))); // → MASK_INPUT
console.log(resultado(applyMask("12", "##", { maxOutputLength: 1 }))); // → MASK_LIMIT
```

`format` e `applyMask` retornam um objeto com `ok`, `value` e `consumed`. Em caso de falha, consulte `error` antes de usar o texto. `MASK_INPUT` indica incompatibilidade com o padrão. No último exemplo, `MASK_LIMIT` indica que dois caracteres excedem o limite de uma unidade UTF-16 de saída.

Reutilize o plano de `compileMask` para entradas com o mesmo padrão. Uma máscara de CPF aplica a pontuação sem conferir dígitos verificadores. Máscaras de texto também não calculam preços nem arredondam valores.
