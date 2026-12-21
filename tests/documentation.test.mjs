// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/jcempro/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

/** Executa o gerador pela mesma interface usada no CI. */
function documentation(command) {
  return execFileSync(process.execPath, ["constructor/documentation.mjs", command], { encoding: "utf8", windowsHide: true });
}

test("a referência versionada corresponde aos comentários TSDoc", () => {
  const result = /^FORMULAKIT_DOC_OK:(\d+):[a-f0-9]{64}/u.exec(documentation("check"));
  assert.ok(result);
  assert.ok(Number(result[1]) >= 160);
  const markdown = readFileSync("docs/API.md", "utf8");
  assert.match(markdown, /^# API pública do FormulaKit/u);
  assert.match(markdown, /### `compileMask`/u);
  assert.match(markdown, /uma ausência aceita pelas opções/u);
  assert.match(markdown, /isBool\(false\); \/\/ true\r?\nisBool\("true"\); \/\/ false/u);
  assert.match(markdown, /isEmpty\(null, \{ nullIsEmpty: false \}\); \/\/ false\r?\nisEmpty\(undefined,/u);
  assert.match(markdown, /Falhas:/u);
  assert.doesNotMatch(markdown, /Resultado da operação descrita, com o tipo declarado/u);
});

test("a saída HTML é autocontida e reproduzível", () => {
  assert.match(documentation("build"), /^FORMULAKIT_DOC_BUILT:\d+:[a-f0-9]{64}/u);
  const html = readFileSync(".tmp/docs-site/index.html", "utf8");
  assert.match(html, /<!doctype html>/u);
  assert.match(html, /FormulaKit — API/u);
  assert.match(html, /SHA-256 da referência/u);
  const guia = readFileSync("docs/formatacao.md", "utf8").replace(/\r\n/gu, "\n");
  const hash = createHash("sha256").update(guia, "utf8").digest("hex");
  assert.ok(html.includes('href="#formatacao"'));
  assert.ok(html.includes('href="#api"'));
  assert.ok(html.includes('id="api"'));
  assert.ok(html.includes('id="formatacao" tabindex="-1" data-sha256="' + hash + '"'));
  assert.ok(html.includes("Peso: 12,5 kg"));
  assert.doesNotMatch(html, /href="\.\/formatacao\.md"/u);
  assert.ok(readFileSync("docs/API.md", "utf8").includes("](./formatacao.md)"));
  assert.ok(readFileSync("README.md", "utf8").includes("](./docs/formatacao.md)"));
  assert.doesNotMatch(html, /<script\b/iu);
});

test("o workflow publica Pages somente após release ou despacho manual", () => {
  const workflow = parse(readFileSync(".github/workflows/documentation.yml", "utf8"));
  assert.deepEqual(workflow.on.release.types, ["published"]);
  assert.deepEqual(Object.keys(workflow.on).sort(), ["release", "workflow_dispatch"]);
  const { inputs } = workflow.on.workflow_dispatch;
  assert.deepEqual(Object.keys(inputs), ["revision"]);
  assert.equal(inputs.revision.required, true);
  assert.equal(inputs.revision.type, "string");
  assert.equal(workflow.jobs.deploy.permissions.contents, undefined);
  const steps = workflow.jobs.build.steps;
  assert.equal(steps[0].env.REQUESTED, "${{ inputs.revision }}");
  assert.match(steps[0].run, /test "\$REQUESTED" = "\$GITHUB_SHA"/u);
  assert.equal(steps.find(s => s.uses?.startsWith("actions/checkout@")).with["fetch-depth"], 0);
  const site = steps.findIndex(s => s.run === "npm run docs -- --site");
  const revision = steps.findIndex(s => s.run?.includes("site.json"));
  const upload = steps.findIndex(s => s.uses?.startsWith("actions/upload-pages-artifact@"));
  assert.ok(site > 0 && site < revision && revision < upload);
  assert.equal(steps[upload].with.path, ".tmp/docs-site");
  assert.equal(workflow.jobs.build.steps.find((step) => step.uses === "actions/setup-node@v6").with["node-version"], 24);
  assert.equal(workflow.jobs.deploy.needs, "build");
  assert.equal(workflow.jobs.deploy.permissions.pages, "write");
  assert.equal(workflow.jobs.deploy.permissions["id-token"], "write");
  assert.equal(workflow.jobs.deploy.environment.name, "github-pages");
  assert.ok(workflow.jobs.deploy.steps.some((step) => step.uses === "actions/deploy-pages@v4"));
});
