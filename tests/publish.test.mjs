// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { planPublication, reconcile, verifyContent } from "../constructor/publish.mjs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const config = JSON.parse(read(".ia.rules/config/formulakit-pages.json"));
const plan = { ...config, revision: "a".repeat(40), branch: "dev", verifyOnly: false };
const hash = bytes => createHash("sha256").update(bytes).digest("hex");

test("o hook de conteúdo recusa contextos de release", () => {
  assert.throws(() => planPublication({ operation: "release" }), { message: "PUBLISH_CONTEXT" });
});

function content() {
  const release = { tag: "v1.2.3", documentation: "b".repeat(64), commit: "c".repeat(40) };
  const files = new Map(plan.content.map(path => [path, Buffer.from("conteúdo de " + path)]));
  files.set("index.html", Buffer.from('<meta name="formulakit-revision" content="' + plan.revision + '">'));
  files.set("portal/history.json", Buffer.from(JSON.stringify({ latest: release.documentation,
    releases: [{ label: release.tag, digest: release.documentation, product: release.commit }] })));
  const checksums = Object.fromEntries([...files].map(([path, bytes]) => [path, hash(bytes)]));
  const assets = { math: { sha256: checksums["assets/math.mjs"] }, text: { sha256: checksums["assets/text.mjs"] } };
  files.set("site.json", Buffer.from(JSON.stringify({ revision: plan.revision, release, checksums, assets })));
  return path => files.get(path || "index.html");
}

test("a conferência pública exige todos os arquivos e a revisão correta", async () => {
  const get = content();
  assert.equal(await verifyContent(plan, get), "v1.2.3");
  await assert.rejects(verifyContent({ ...plan, revision: "d".repeat(40) }, get), { message: "PUBLISH_PUBLIC_REVISION" });
  for (const path of plan.content) {
    const corrupt = file => file === path ? Buffer.from("troca") : get(file);
    await assert.rejects(verifyContent(plan, corrupt), { message: "PUBLISH_CONTENT:" + path });
  }
});

test("a retomada confere o deploy e não repete o envio após falha na leitura pública", async () => {
  const run = { id: 71, event: "workflow_dispatch", head_sha: plan.revision, head_branch: "dev", status: "queued" };
  const runs = [];
  const calls = [];
  const io = {
    claim(sha) { calls.push(["reserva", sha]); },
    wait(id) {
      if (id === run.id) Object.assign(run, { status: "completed", conclusion: "success" });
    },
    get: path => path === "site.json" ? Buffer.from("{}") : content()(path),
    request(path, args) {
      if (path === "pages") return { build_type: "workflow", cname: "formulakit.jcem.pro" };
      if (path === "git/ref/heads/dev") return { object: { sha: plan.revision } };
      if (path === "actions/workflows/documentation.yml/runs?head_sha=" + plan.revision + "&per_page=100") {
        return { total_count: runs.length, workflow_runs: runs };
      }
      if (path === "actions/workflows/documentation.yml/dispatches") {
        calls.push(args);
        runs.push(run);
        return null;
      }
      if (path === "actions/runs/71/jobs") {
        return { jobs: [{ name: "deploy", run_id: 71, status: "completed", conclusion: "success" }] };
      }
      assert.fail(path);
    },
  };
  await assert.rejects(reconcile({ ...plan, verifyOnly: true }, io), { message: "PUBLISH_RUN_MISSING" });
  assert.deepEqual(calls, []);
  await assert.rejects(reconcile(plan, io), { message: "PUBLISH_PUBLIC_REVISION" });
  io.get = content();
  const result = await reconcile(plan, io);
  assert.equal(result.run, 71);
  assert.equal(result.verified, true);
  assert.equal(result.changed, false);
  assert.deepEqual(calls, [["reserva", plan.revision],
    ["--method", "POST", "-f", "ref=dev", "-f", "inputs[revision]=" + plan.revision]]);
});
