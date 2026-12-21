// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { portalView } from "./portal-view.mjs";

const require = createRequire(import.meta.url);
const { resolveRepositoryBoundary, assertRepositoryTarget, replaceRepositoryFile } =
  require("../.ia.rules/core/runtime/scripts/repository-boundary.js");
const { buildPublishedPortal } = require("../.ia.rules/scenarios/content-publication/scripts/documentation-portal.js");
const root = fileURLToPath(new URL("../", import.meta.url));

/** Só consome a seleção já produzida pelo gerador oficial na raiz do produto. */
export function stagePortal(history) {
  const boundary = resolveRepositoryBoundary(root);
  const target = (file) => assertRepositoryTarget(boundary, file);
  const source = target(".ia.rules/cache/documentation/portal");
  if (source !== history.output) throw new Error("PORTAL_SOURCE_INVALID");
  const bytes = fs.readFileSync(target(path.join(source, "history.json")));
  const inventory = JSON.parse(bytes.toString("utf8"));
  if (inventory.latest !== history.latest) throw new Error("PORTAL_SOURCE_CHANGED");
  const files = new Set();
  function collect(directory) {
    for (const entry of fs.readdirSync(target(path.join(source, directory)), { withFileTypes: true })) {
      const file = path.posix.join(directory, entry.name);
      if (entry.isDirectory()) collect(file);
      else if (entry.isFile()) files.add(file);
      else throw new Error("PORTAL_ENTRY_INVALID");
    }
  }
  collect("");
  const render = portalView(inventory, files);
  if (!files.has("index.html")) throw new Error("PORTAL_INDEX_MISSING");
  const digests = new Set(inventory.states.map(({ digest }) => digest));
  const site = target(".tmp/docs-site");
  fs.mkdirSync(site, { recursive: true });
  const destination = target(path.join(site, "portal"));
  const stage = fs.mkdtempSync(target(".tmp/portal-"));
  const ready = target(path.join(stage, "ready"));
  const backup = target(path.join(stage, "backup"));
  const write = (file, content) => replaceRepositoryFile(boundary, path.join(ready, file), content);
  try {
    write("portal.css", fs.readFileSync(target("constructor/portal.css")));
    for (const file of files) {
      if (file === "history.json") continue;
      const [folder, digest] = file.split("/");
      if (file !== "index.html" && (folder !== "states" || !digests.has(digest) ||
          !/\.(?:md\.html|png|gif|jpe?g|webp|avif)$/iu.test(file))) throw new Error("PORTAL_FILE_INVALID:" + file);
      const data = fs.readFileSync(target(path.join(source, file)));
      write(file, file.endsWith(".html") ? render(file, data.toString("utf8")) : data);
    }
    if (!bytes.equals(fs.readFileSync(target(path.join(source, "history.json"))))) throw new Error("PORTAL_SOURCE_CHANGED");
    write("history.json", bytes);
    if (fs.existsSync(destination)) {
      if (!fs.existsSync(target(path.join(destination, "history.json")))) throw new Error("PORTAL_TARGET_UNKNOWN");
      fs.renameSync(destination, backup);
    }
    try { fs.renameSync(ready, destination); }
    catch (error) {
      if (fs.existsSync(backup) && !fs.existsSync(destination)) fs.renameSync(backup, destination);
      throw error;
    }
  } finally {
    if (!fs.existsSync(backup) || fs.existsSync(destination)) fs.rmSync(target(stage), { recursive: true, force: true });
  }
  return { latest: inventory.latest, states: digests.size, releases: inventory.releases.length };
}

/** A consulta ao GitHub ocorre apenas no modo explícito de inventário publicado. */
export function buildPortal() {
  return stagePortal(buildPublishedPortal(root));
}
