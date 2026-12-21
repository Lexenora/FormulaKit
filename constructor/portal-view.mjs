// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import path from "node:path";
import { selectPortalStates } from "./portal-history.mjs";

const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

/** Adapta a navegação do gerador oficial sem reinterpretar o Markdown nem alterar o histórico. */
export function portalView(history, files) {
  const options = selectPortalStates(history);
  const entries = new Map();
  const labels = new Map();
  for (const { digest, label } of history.releases) labels.set(digest, label);
  for (const { digest } of history.states) {
    const base = "states/" + digest + "/";
    const entry = ["README.md.html", "RCF.md.html"].find((name) => files.has(base + name));
    if (!entry) throw new Error("PORTAL_ENTRY_MISSING:" + digest);
    entries.set(digest, base + entry);
  }

  return (file, html) => {
    const current = file === "index.html" ? history.latest : file.split("/")[1];
    if (!entries.has(current) || !files.has(file)) throw new Error("PORTAL_PAGE_INVALID");
    const relative = (target) => path.posix.relative(path.posix.dirname(file), target);
    const links = options.map(({ digest, label, labels: tags }) => {
      const active = digest === current ? ' aria-current="true"' : "";
      const latest = digest === history.latest ? " · atual" : "";
      const previous = tags.length > 1 ? "<small>" + tags.slice(1).map(escape).join(" · ") + "</small>" : "";
      return `<li><a href="${relative(entries.get(digest))}"${active}>${escape(label)}${latest}</a>${previous}</li>`;
    }).join("");
    const label = escape(labels.get(current));
    const nav = `<div class="portal-bar"><a href="${relative("index.html")}">FormulaKit · versão atual</a>` +
      `<details><summary>Versão · ${label}</summary><ol aria-label="Estados documentais">${links}</ol></details></div>`;
    // Falhe antes da publicação se a estrutura da saída compartilhada mudar.
    const widget = /<header><label>Estado documental <select id="version">[\s\S]*?<\/button>(?=<nav aria-label="Documentos">)/u;
    if (!widget.test(html) || !html.includes("</style>") || !html.includes("</title>")) {
      throw new Error("PORTAL_TEMPLATE_CHANGED");
    }
    return html.replace(widget, () => "<header>" + nav)
      .replace(/<title>(.*?) · .*?<\/title>/u, (_, name) => "<title>" + name + " · " + label + "</title>")
      .replace("</style>", () => `</style><link rel="stylesheet" href="${relative("portal.css")}">`);
  };
}
