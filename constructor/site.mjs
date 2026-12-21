// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { publishedDemo } from "./site-release.mjs";

const require = createRequire(import.meta.url);
const { resolveRepositoryBoundary, assertRepositoryTarget, replaceRepositoryFile } =
  require("../.ia.rules/core/runtime/scripts/repository-boundary.js");

/** Monta o site apenas após o gerador oficial concluir a seleção do portal. */
export function buildSite(reference) {
  const { root } = resolveRepositoryBoundary(fileURLToPath(new URL("../", import.meta.url)));
  const target = (file) => assertRepositoryTarget(root, file);
  const source = (name) => readFileSync(target(join("constructor", name)), "utf8");
  const directory = target(".tmp/docs-site");
  const write = (file, bytes) => replaceRepositoryFile(root, join(directory, file), bytes);
  const history = JSON.parse(readFileSync(target(join(directory, "portal/history.json")), "utf8"));
  const { metadata, files } = publishedDemo(root, target, history);
  const revision = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8", windowsHide: true }).trim();
  if (!/^[0-9a-f]{40,64}$/u.test(revision)) throw new Error("SITE_REVISION_INVALID");
  const replacements = { version: metadata.version, digest: metadata.documentation,
    commit: metadata.commit, revision, short: revision.slice(0, 7) };
  if (!/^[a-f0-9]{64}$/u.test(replacements.digest) || !/^[a-f0-9]{40,64}$/u.test(replacements.commit)) {
    throw new Error("SITE_SOURCE_INVALID");
  }
  const html = source("site/index.html").replace(/\{\{(\w+)\}\}/gu, (_, key) => {
    if (!Object.hasOwn(replacements, key)) throw new Error("SITE_PLACEHOLDER_INVALID");
    return replacements[key];
  });
  const assets = {};
  for (const [name, module] of Object.entries(files)) {
    write("assets/" + name + ".mjs", module.source);
    assets[name] = { file: module.file, sha256: module.sha256 };
  }
  write("assets/site.css", source("site/site.css"));
  write("assets/client.mjs", source("site/client.mjs"));
  write("assets/demo.mjs", source("demo.mjs"));
  write("api/index.html", reference);
  write("index.html", html);
  const { content } = JSON.parse(readFileSync(target(".ia.rules/config/formulakit-pages.json"), "utf8"));
  const checksums = {};
  for (const file of content) {
    if (!/^[a-z]+(?:\/[a-z]+)?\.(?:html|json|mjs|css)$/u.test(file)) throw new Error("SITE_CONTENT_INVALID");
    const bytes = readFileSync(target(join(directory, file)));
    checksums[file] = createHash("sha256").update(bytes).digest("hex");
  }
  write("site.json", JSON.stringify({ revision, release: metadata, assets, checksums }, null, 2) + "\n");
  return { code: "FORMULAKIT_SITE_OK", revision, release: metadata.tag };
}
