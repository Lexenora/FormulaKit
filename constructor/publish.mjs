// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { parse } from "yaml";

const require = createRequire(import.meta.url);
const { assertRepositoryTarget, resolveRepositoryBoundary } =
  require("../.ia.rules/core/runtime/scripts/repository-boundary.js");
const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const git = (...args) => execFileSync("git", ["--no-optional-locks", ...args],
  { cwd: root, windowsHide: true, encoding: "utf8", timeout: 15000 }).trim();

function check(value, reason) {
  if (!value) throw new Error("PUBLISH_" + reason);
}

/** Valida o contexto e o destino sem consultar serviços nem materializar arquivos. */
export function planPublication({ args, configuration, operation, rootDir }) {
  const lifecycle = configuration?.lifecycle;
  check(operation === "publish" && rootDir === root && lifecycle?.hooksRoot === ".ia.rules/hooks" &&
    lifecycle.remote === "origin" && lifecycle.developmentBranch === "dev", "CONTEXT");
  check(Array.isArray(args) && (args.length === 0 ||
    (args.length === 1 && ["--dry-run", "--verify"].includes(args[0]))), "ARGUMENT");
  const boundary = resolveRepositoryBoundary(root);
  const read = (path) => readFileSync(assertRepositoryTarget(boundary, path), "utf8");
  const config = JSON.parse(read(".ia.rules/config/formulakit-pages.json"));
  check(config.schema === 1 && config.repository === "Lexenora/FormulaKit" &&
    config.destination === "https://formulakit.jcem.pro/" && config.workflow === "documentation.yml" &&
    Array.isArray(config.content) && config.content.length > 0 &&
    config.content.every(path => /^[a-z]+(?:\/[a-z]+)?\.(?:html|json|mjs|css)$/u.test(path)), "DESTINATION");
  const workflow = parse(read(".github/workflows/" + config.workflow));
  check(workflow.on?.workflow_dispatch?.inputs?.revision?.required === true &&
    workflow.on?.release?.types?.includes("published") &&
    workflow.jobs?.build?.steps?.some(step => step.run === "npm run docs -- --site") &&
    workflow.jobs?.deploy?.steps?.some(step => step.uses?.startsWith("actions/deploy-pages@")), "WORKFLOW");
  const revision = git("rev-parse", "HEAD");
  check(/^[a-f0-9]{40}$/u.test(revision), "REVISION");
  return { ...config, revision, branch: lifecycle.developmentBranch,
    simulation: args[0] === "--dry-run", verifyOnly: args[0] === "--verify" };
}

/** GET restrito ao domínio configurado, sem aceitar redirecionamento ou certificado inválido. */
async function download(plan, path) {
  const url = new URL(path, plan.destination);
  url.searchParams.set("revision", plan.revision);
  const response = await fetch(url, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) });
  check(response.status === 200, "HTTP_" + response.status);
  const parts = [];
  let size = 0;
  for await (const bytes of response.body) {
    size += bytes.length;
    check(size <= 16 * 1024 * 1024, "SIZE");
    parts.push(bytes);
  }
  check(size > 0, "EMPTY");
  return Buffer.concat(parts);
}

/** Confere a revisão, cada arquivo público e a associação entre demo e portal. */
export async function verifyContent(plan, get) {
  const json = async path => JSON.parse((await get(path)).toString("utf8"));
  const site = await json("site.json");
  check(site?.revision === plan.revision && /^v\d+\.\d+\.\d+$/u.test(site.release?.tag), "PUBLIC_REVISION");
  for (const file of plan.content) {
    const bytes = await get(file);
    const hash = createHash("sha256").update(bytes).digest("hex");
    check(bytes.length && hash === site.checksums?.[file], "CONTENT:" + file);
    if (file === "index.html") check(bytes.includes('name="formulakit-revision" content="' + plan.revision + '"'), "HTML");
    if (file === "portal/history.json") {
      const history = JSON.parse(bytes);
      check(history.latest === site.release.documentation && history.releases.some(item =>
        item.label === site.release.tag && item.digest === history.latest && item.product === site.release.commit), "PORTAL");
    }
    if (file === "assets/math.mjs" || file === "assets/text.mjs") {
      check(hash === site.assets?.[file.slice(7, -4)]?.sha256, "MODULE");
    }
  }
  return site.release.tag;
}

function api(plan, path, args = []) {
  const raw = execFileSync("gh", ["api", "--hostname", "github.com", "repos/" + plan.repository + "/" + path, ...args],
    { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], windowsHide: true, timeout: 30000 });
  return raw.trim() ? JSON.parse(raw) : null;
}

/** Recibo exclusivo por revisão antes do envio. Uma resposta incerta exige reconciliação. */
function reserve(revision) {
  const boundary = resolveRepositoryBoundary(root);
  mkdirSync(assertRepositoryTarget(boundary, ".tmp"), { recursive: true });
  const path = assertRepositoryTarget(boundary, ".tmp/pages-" + revision + ".lock");
  try {
    writeFileSync(path, revision + "\n", { flag: "wx" });
  } catch (error) {
    if (error.code === "EEXIST") throw new Error("PUBLISH_DISPATCH_UNCERTAIN:" + revision);
    throw error;
  }
}

/** Um único envio. Na retomada o ID e o resultado do deploy vêm do GitHub. */
export async function reconcile(plan, { request, get, claim, wait }) {
  const pages = request("pages");
  check(pages?.build_type === "workflow" && pages.cname === new URL(plan.destination).hostname, "PAGES");
  const path = "actions/workflows/" + plan.workflow;
  function lookup() {
    const listing = request(path + "/runs?head_sha=" + plan.revision + "&per_page=100");
    check(Array.isArray(listing?.workflow_runs) && listing.total_count === listing.workflow_runs.length, "INVENTORY");
    check(listing.total_count <= 1, "AMBIGUOUS");
    return listing.workflow_runs[0];
  }
  let run = lookup();
  const dispatch = run === undefined;
  if (dispatch) {
    check(!plan.verifyOnly, "RUN_MISSING");
    check(request("git/ref/heads/" + plan.branch)?.object?.sha === plan.revision, "REMOTE_REVISION");
    check((await get(""))?.length > 0, "TLS_PENDING");
    claim(plan.revision);
    request(path + "/dispatches", ["--method", "POST", "-f", "ref=" + plan.branch, "-f", "inputs[revision]=" + plan.revision]);
    await wait();
    run = lookup();
    check(run, "DISPATCH_UNCERTAIN:" + plan.revision);
  }
  check(Number.isSafeInteger(run?.id) && run.id > 0 && run.head_sha === plan.revision &&
    (run.event === "release" || (run.event === "workflow_dispatch" && run.head_branch === plan.branch)), "RUN");
  if (dispatch && run.status !== "completed") {
    const id = run.id;
    await wait(id);
    run = lookup();
    check(run?.id === id && run.head_sha === plan.revision, "RUN_CHANGED");
  }
  check(run.status === "completed", "PENDING:" + run.id);
  check(run.conclusion === "success", "FAILED:" + run.id);
  const jobs = request("actions/runs/" + run.id + "/jobs");
  check(Array.isArray(jobs?.jobs) && jobs.jobs.some(job => job.name === "deploy" &&
    job.run_id === run.id && job.status === "completed" && job.conclusion === "success"), "DEPLOY:" + run.id);
  const release = await verifyContent(plan, get);
  return { verified: true, changed: dispatch, revision: plan.revision, run: run.id, destination: plan.destination, release };
}

export async function publish(context) {
  const plan = planPublication(context);
  if (plan.simulation) return plan;
  check(git("branch", "--show-current") === plan.branch && !git("status", "--porcelain"), "WORKTREE");
  // Aguarda o registro do evento e acompanha somente a execução recém-criada.
  const wait = async id => {
    if (!id) return delay(3000);
    execFileSync("gh", ["run", "watch", String(id), "--interval", "10", "--repo", "github.com/" + plan.repository],
      { cwd: root, windowsHide: true, stdio: "ignore", timeout: 1500000 });
  };
  return reconcile(plan, { wait, request: (path, args) => api(plan, path, args), get: path => download(plan, path), claim: reserve });
}
