// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

// prepack já executa check, que compila e testa. Algumas versões do npm ainda
// chamam prepare em pack --ignore-scripts. Nunca regrave a distribuição nessa etapa.
if (process.env.npm_command === "pack" && process.env.npm_lifecycle_event === "prepare") {
  await import("./verify-dist.mjs");
} else {
  await import("./build.mjs");
}
