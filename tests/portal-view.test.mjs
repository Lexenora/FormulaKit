// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import test from "node:test";
import assert from "node:assert/strict";
import { portalView } from "../constructor/portal-view.mjs";

const first = "a".repeat(64);
const last = "b".repeat(64);
const record = (label, digest) => ({ label, digest, product: digest.slice(0, 40), revision: digest.slice(0, 40), repository: "" });
const history = {
  latest: first,
  states: [{ label: "v2", digest: last }, { label: "v1", digest: first }],
  releases: [record("v1", first), record("v2", last), record("v3", first)],
};
const nested = "states/" + last + "/docs/API.md.html";
const files = new Set(["index.html", "states/" + first + "/README.md.html", "states/" + last + "/RCF.md.html", nested]);
const document = '<title>API.md · v1</title><style></style><header><label>Estado documental <select id="version"></select></label>' +
  '<button type="button" onclick="open()">Abrir</button><nav aria-label="Documentos"></nav></header><main>Conteúdo</main>';

test("a entrada abre o último estado e não depende de JavaScript para mudar de versão", () => {
  const render = portalView(history, files);
  const html = render("index.html", document);
  assert.equal(render("index.html", document), html);
  assert.ok(html.includes("<title>API.md · v3</title>"));
  assert.ok(html.includes('<details><summary>Versão · v3</summary>'));
  assert.ok(html.includes('href="states/' + first + '/README.md.html" aria-current="true">v3 · atual</a><small>v1</small>'));
  assert.ok(html.includes('href="states/' + last + '/RCF.md.html">v2</a>'));
  assert.ok(html.endsWith("<main>Conteúdo</main>"));
  assert.doesNotMatch(html, /onclick|<script|<select/u);
});

test("uma página aninhada volta a latest e mantém links relativos para a folha e os estados", () => {
  const html = portalView(history, files)(nested, document);
  assert.ok(html.includes('href="../../../index.html"'));
  assert.ok(html.includes('href="../../../portal.css"'));
  assert.ok(html.includes('href="../RCF.md.html" aria-current="true"'));
  assert.ok(html.includes('href="../../' + first + '/README.md.html"'));
});

test("os rótulos são texto, inclusive no título e em vínculos históricos", () => {
  const data = structuredClone(history);
  data.releases[2].label = '</title><script>"&';
  data.releases[0].label = data.states[1].label = '<b>anterior</b>';
  const html = portalView(data, files)("index.html", document);
  assert.doesNotMatch(html, /<script>|<b>/u);
  assert.ok(html.includes("&lt;/title&gt;&lt;script&gt;&quot;&amp;"));
  assert.ok(html.includes("<small>&lt;b&gt;anterior&lt;/b&gt;</small>"));
});

test("entrada faltante, página desconhecida ou mudança do template impedem montagem parcial", () => {
  assert.throws(() => portalView(history, new Set()), /PORTAL_ENTRY_MISSING/u);
  const render = portalView(history, files);
  assert.throws(() => render("outra.html", document), /PORTAL_PAGE_INVALID/u);
  assert.throws(() => render(nested, document.replace('id="version"', 'id="novo"')), /PORTAL_TEMPLATE_CHANGED/u);
});
