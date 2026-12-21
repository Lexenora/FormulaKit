// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import assert from "node:assert/strict";
import { test } from "node:test";
import { selectPortalStates } from "../constructor/portal-history.mjs";

// O gerador oficial inclui a primária como único registro quando não há releases.
// A ordem de states é a inversa da primeira aparição. releases é cronológica.
const hash = (id) => id.toString(16).padStart(64, "0");
function history(ids) {
  const releases = ids.map((id, i) => ({
    label: "v0.1." + i, digest: hash(id), revision: hash(i + 1).slice(-40),
    product: hash(i + 1).slice(-40), repository: "",
  }));
  const states = [];
  for (const { label, digest } of releases) {
    if (!states.some((state) => state.digest === digest)) states.unshift({ label, digest });
  }
  return { latest: releases.at(-1)?.digest, releases, states };
}

test("sem release o histórico oficial usa somente a primária comprovada", () => {
  for (const label of ["main", "master"]) {
    const data = history([1]);
    data.releases[0].label = data.states[0].label = label;
    assert.deepEqual(selectPortalStates(data), [{ digest: hash(1), label, labels: [label] }]);
  }
});

test("seis releases, três estados e retorno de latest ao conteúdo inicial", () => {
  const data = history([1, 2, 1, 3, 3, 1]);
  const before = structuredClone(data);
  const expected = [
    { digest: hash(1), label: "v0.1.5", labels: ["v0.1.5", "v0.1.2", "v0.1.0"] },
    { digest: hash(3), label: "v0.1.4", labels: ["v0.1.4", "v0.1.3"] },
    { digest: hash(2), label: "v0.1.1", labels: ["v0.1.1"] },
  ];
  assert.deepEqual(selectPortalStates(data), expected);
  assert.deepEqual(selectPortalStates(data), expected);
  assert.deepEqual(data, before);
});

test("o limite é de dez conteúdos por uso mais recente, mantendo inclusive vínculos antigos", () => {
  const data = history([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 1]);
  const options = selectPortalStates(data);
  assert.deepEqual(options.map((s) => s.digest), [1, 12, 11, 10, 9, 8, 7, 6, 5, 4].map(hash));
  assert.deepEqual(options[0].labels, ["v0.1.13", "v0.1.12", "v0.1.0"]);
  assert.equal(data.releases.length, 14);
});

test("uma repetição idêntica da última associação não duplica o vínculo", () => {
  const data = history([1, 2]);
  const original = structuredClone(data);
  data.releases.push({ ...data.releases[1] });
  assert.deepEqual(selectPortalStates(data), selectPortalStates(original));
});

test("não monta seletor com inventário inconsistente", () => {
  for (const change of [
    (h) => { h.releases = []; },
    (h) => { h.latest = hash(1); },
    (h) => { h.states.pop(); },
    (h) => { h.states.push(h.states[0]); },
    (h) => { h.states.push({ label: "v0.0.8", digest: hash(7) }); },
    (h) => { h.releases[0].label = "main"; },
    (h) => { h.releases[0].label = " "; },
    (h) => { h.releases[1].label = h.releases[0].label; },
    (h) => { h.states[1].digest = h.releases[0].digest = "../fora"; },
  ]) {
    const data = history([1, 2]);
    change(data);
    assert.throws(() => selectPortalStates(data), { message: "PORTAL_HISTORY_INVALID" });
  }
});

test("rejeita divergências de origem, inclusive em estados fora das dez opções", () => {
  for (const change of [
    (h) => { h.states[0].label = "v0.2.0"; },
    (h) => { h.states.reverse(); },
    (h) => { h.states.push({ ...h.states[0], label: "outra" }); },
    (h) => { h.releases[0].revision = "curta"; },
    (h) => { h.releases[0].product = null; },
    ...["revision", "product", "repository"].map((key) => (h) => {
      h.releases.push({ ...h.releases.at(-1), [key]: key === "repository" ? "outra" : "a".repeat(40) });
    }),
  ]) {
    const data = history(Array.from({ length: 12 }, (_, i) => i));
    change(data);
    assert.throws(() => selectPortalStates(data), { message: "PORTAL_HISTORY_INVALID" });
  }
});

test("grande sequência de releases idênticas preserva todos os rótulos na ordem de uso", () => {
  const data = history(Array(4096).fill(1));
  const [option] = selectPortalStates(data);
  assert.deepEqual(option.labels, data.releases.map((r) => r.label).reverse());
});
