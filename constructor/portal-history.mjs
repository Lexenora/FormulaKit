// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

/**
 * Seleciona os estados do portal a partir do histórico oficial.
 * @param {Object} history - Histórico gerado oficialmente.
 * @param {string} history.latest - Digest do estado mais recente.
 * @param {Array<{label: string, digest: string, revision: string, product: string, repository: string}>} history.releases - Associações cronológicas.
 * @param {Array<{label: string, digest: string}>} history.states - Estados distintos, ordem inversa da primeira aparição.
 * @returns {Array<{digest: string, label: string, labels: string[]}>} Até dez objetos com digest, rótulo atual e rótulos antigos.
 * @throws {Error} Se o histórico for inconsistente.
 */
export function selectPortalStates(history) {
  const invalid = () => { throw new Error("PORTAL_HISTORY_INVALID"); };
  const { latest, releases, states } = history ?? {};
  if (!Array.isArray(releases) || !releases.length || !Array.isArray(states) || !states.length) invalid();

  // O gerador associa cada estado ao primeiro rótulo. Guarde também a origem
  // para distinguir uma repetição inofensiva da troca de revisão de uma tag.
  const firstAppearance = new Map();
  const byLabel = new Map();
  const commit = (value) => typeof value === "string" && /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u.test(value);
  for (const release of releases) {
    const { label, digest, revision, product, repository } = release ?? {};
    if (typeof label !== "string" || !label || label.trim() !== label ||
        typeof digest !== "string" || !/^[0-9a-f]{64}$/u.test(digest) ||
        !commit(revision) || !commit(product) || typeof repository !== "string") invalid();
    if ((label === "main" || label === "master") && releases.length !== 1) invalid();
    const prior = byLabel.get(label);
    if (prior) {
      if (prior.digest !== digest || prior.revision !== revision ||
          prior.product !== product || prior.repository !== repository) invalid();
      continue;
    }
    byLabel.set(label, release);
    if (!firstAppearance.has(digest)) firstAppearance.set(digest, label);
  }
  if (latest !== releases.at(-1).digest || states.length !== firstAppearance.size) invalid();
  let index = states.length;
  for (const [digest, label] of firstAppearance) {
    const state = states[--index];
    if (state?.digest !== digest || state.label !== label) invalid();
  }

  // Percorra a cronologia ao contrário uma única vez. Mesmo após a décima
  // opção ainda pode haver vínculos antigos de um dos conteúdos escolhidos.
  const selected = new Map();
  const seenLabels = new Set();
  for (let i = releases.length - 1; i >= 0; i--) {
    const { digest, label } = releases[i];
    if (seenLabels.has(label)) continue;
    seenLabels.add(label);
    if (!selected.has(digest) && selected.size < 10) selected.set(digest, { digest, label, labels: [] });
    selected.get(digest)?.labels.push(label);
  }
  return [...selected.values()];
}
