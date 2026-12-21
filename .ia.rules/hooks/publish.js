// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

"use strict";

const { assertRepositoryTarget, resolveRepositoryBoundary } = require("../core/runtime/scripts/repository-boundary");
const { pathToFileURL } = require("node:url");

/** Ponto de entrada exclusivo do ciclo publish. Propaga falhas ao orquestrador. */
exports.execute = async function execute(context) {
  const boundary = resolveRepositoryBoundary(context.rootDir);
  if (assertRepositoryTarget(boundary, ".ia.rules/hooks/publish.js") !== __filename) throw new Error("PUBLISH_ROOT");
  const file = assertRepositoryTarget(boundary, "constructor/publish.mjs");
  const { publish } = await import(pathToFileURL(file).href);
  const startedAt = new Date();
  const state = await publish(context);
  const complete = state?.simulation === true ? state.content?.length > 0 && state.workflow :
    state?.verified === true && Number.isSafeInteger(state.run) && state.run > 0 && state.release;
  if (!complete || !state.revision || !state.destination) throw new Error("PUBLISH_INCOMPLETE");
  const finishedAt = new Date();
  console.log(JSON.stringify(state));
  return {
    contract: "formulakit-publish/v1", hook: "publish", phase: "main", status: "succeeded", code: 0,
    changed: state.changed === true, artifacts: [], diagnostics: [], metrics: {}, state,
    startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString(), durationMs: finishedAt - startedAt,
  };
};
