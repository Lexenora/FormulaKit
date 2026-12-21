// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import { runDemo } from "./demo.mjs";

const form = document.querySelector("form");
const input = document.querySelector("#value");
const panel = document.querySelector(".output");
const display = document.querySelector("#result");
const status = document.querySelector("#status");
const call = document.querySelector("#call");
const prompt = document.querySelector("#prompt");
const examples = {
  cep: { label: "CEP com 8 dígitos", value: "01234567", module: "./text.mjs" },
  factorial: { label: "Número inteiro de 0 a 18", value: "6", module: "./math.mjs" },
  clamp: { label: "Número para limitar entre 0 e 100", value: "125", module: "./math.mjs" },
};
const messages = {
  INPUT: "Confira a entrada. Para decimais, use ponto ou vírgula.",
  RANGE: "Use um número inteiro de 0 a 18.",
  MASK_INPUT: "Digite os 8 dígitos do CEP, sem hífen.",
  UNAVAILABLE: "Não foi possível carregar esta função. Tente outra operação ou recarregue a página.",
};

let sequence = 0;
function reset() {
  ++sequence;
  display.textContent = "—";
  status.textContent = "Aguardando execução";
  input.removeAttribute("aria-invalid");
  panel.classList.remove("error");
  call.textContent = "Escolha o valor e execute";
}

async function execute() {
  const id = ++sequence;
  const operation = form.elements.namedItem("operation").value;
  const raw = input.value;
  const text = raw.trim();
  const numeric = /^[+-]?\d+(?:[.,]\d+)?$/u.test(text) ? String(Number(text.replace(",", "."))) : JSON.stringify(text);
  const example = examples[operation];
  status.textContent = "Executando";
  let response;
  try {
    const functions = await import(example.module);
    if (id !== sequence) return;
    response = runDemo(operation, raw, functions);
  } catch {
    response = { ok: false, code: "UNAVAILABLE" };
  }
  if (id !== sequence) return;
  call.textContent = operation === "cep" ? 'applyMask(' + JSON.stringify(text) + ', "#####-###").value'
    : operation === "clamp" ? "clamp(" + numeric + ", 0, 100)" : "factorial(" + numeric + ")";
  panel.classList.toggle("error", !response.ok);
  input.setAttribute("aria-invalid", String(!response.ok && response.code !== "UNAVAILABLE"));
  status.textContent = response.ok ? "Resultado" : "Erro";
  display.textContent = response.ok ? response.value : messages[response.code] ?? messages.UNAVAILABLE;
}

function selectExample() {
  const operation = form.elements.namedItem("operation").value;
  input.inputMode = operation === "clamp" ? "decimal" : "numeric";
  input.value = examples[operation].value;
  prompt.textContent = examples[operation].label;
  reset();
  void execute();
}

form.addEventListener("submit", (event) => { event.preventDefault(); void execute(); });
form.querySelector("fieldset").addEventListener("change", selectExample);
input.addEventListener("input", reset);
document.querySelector("#fallback").hidden = true;
form.hidden = false;
selectExample();

const copy = document.querySelector("#copy");
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const command = document.querySelector("#command");
    try {
      await navigator.clipboard.writeText(command.textContent);
      copy.textContent = "Copiado";
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(command);
      copy.textContent = "Copie o texto";
    }
  });
}
