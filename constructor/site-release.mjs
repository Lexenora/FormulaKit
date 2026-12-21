// Autor: JeanCarloEM.com | https://jeancarloem.com
// Repositório: https://github.com/Lexenora/FormulaKit
// Licença: MPL-2.0 | https://www.mozilla.org/MPL/2.0/
// RCF: ./RCF.md, ./_RCF/entrega.md

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { distributionFiles } from "./package-contract.mjs";

const pkgName = "@jeancarloem/formulakit";
const repo = "Lexenora/FormulaKit";
const modules = { math: "math/advanced", text: "text" };
const hash = (bytes, algorithm = "sha256", encoding = "hex") => createHash(algorithm).update(bytes).digest(encoding);

/** Confere a release estável, o inventário do portal e os metadados do registro. */
export function selectRelease(history, release, registry) {
  const tag = release?.tagName;
  if (release?.isDraft !== false || release?.isPrerelease !== false || typeof tag !== "string" ||
      !/^v\d+\.\d+\.\d+$/u.test(tag)) throw new Error("SITE_RELEASE_INVALID");
  const version = tag.slice(1);
  const record = Array.isArray(history?.releases) && history.releases.find((entry) => entry?.label === tag);
  if (!record || !/^[0-9a-f]{64}$/u.test(record.digest) || record.digest !== history.latest) throw new Error("SITE_PORTAL_DIVERGENT");
  const name = "jeancarloem-formulakit-" + version + ".tgz";
  const assets = Array.isArray(release.assets) ? release.assets.filter((item) => item?.name === name) : [];
  const asset = assets[0];
  if (assets.length !== 1 || !Number.isSafeInteger(asset.size) || asset.size < 1 || asset.size > 32 * 1024 * 1024 ||
      !/^sha256:[a-f0-9]{64}$/u.test(asset.digest)) throw new Error("SITE_ASSET_INVALID");
  if (registry?.name !== pkgName || registry.version !== version ||
      (registry.gitHead != null && !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/u.test(registry.gitHead)) ||
      !/^sha512-[A-Za-z0-9+/]{86}==$/u.test(registry["dist.integrity"])) throw new Error("SITE_REGISTRY_DIVERGENT");
  return { name, version, size: asset.size, sha256: asset.digest.slice(7), integrity: registry["dist.integrity"],
    tag, commit: record.product, npmRevision: registry.gitHead ?? null, documentation: record.digest };
}

/** Lê apenas os dois módulos públicos do arquivo conferido, sem instalar ou executar scripts. */
export function browserModules(release, bytes, extract) {
  if (bytes.length !== release.size || hash(bytes) !== release.sha256 ||
      "sha512-" + hash(bytes, "sha512", "base64") !== release.integrity) throw new Error("SITE_PACKAGE_INTEGRITY");
  const pkg = JSON.parse(extract("package.json").toString("utf8"));
  if (pkg.name !== pkgName || pkg.version !== release.version || pkg.license !== "MPL-2.0") throw new Error("SITE_PACKAGE_INVALID");
  const manifest = JSON.parse(extract("dist/manifest.json").toString("utf8"));
  distributionFiles(pkg, manifest);
  const output = {};
  for (const [name, scope] of Object.entries(modules)) {
    const file = "dist/browser/" + scope + "/index.mjs";
    const artifact = manifest.artifacts.find((item) => item.file === file);
    const source = extract(file);
    if (artifact?.format !== "browser-esm" || source.length !== artifact.size || hash(source) !== artifact.hash) {
      throw new Error("SITE_MODULE_INTEGRITY:" + name);
    }
    output[name] = { source, file, sha256: artifact.hash };
  }
  return output;
}

/** Consulta pública opt-in pelo modo --site. Uma cópia íntegra do tarball dispensa novo download. */
export function publishedDemo(root, target, history) {
  const exec = (program, args, input) => execFileSync(program, args, {
    cwd: root, timeout: 60000, windowsHide: true, input, maxBuffer: 8 * 1024 * 1024,
  });
  const release = JSON.parse(exec("gh", ["release", "view", "--repo", repo, "--json", "tagName,isDraft,isPrerelease,assets"]));
  if (!/^v\d+\.\d+\.\d+$/u.test(release.tagName)) throw new Error("SITE_RELEASE_INVALID");
  const registry = JSON.parse(exec(process.execPath, [process.env.npm_execpath, "view",
    pkgName + "@" + release.tagName.slice(1), "name", "version", "dist.integrity", "gitHead", "--json",
    "--registry=https://registry.npmjs.org", "--ignore-scripts", "--cache", target(".npm-cache"), "--fetch-retries=0"]));
  const metadata = selectRelease(history, release, registry);
  const asset = target(join(".tmp", metadata.name));
  if (!existsSync(asset)) exec("gh", ["release", "download", metadata.tag, "--repo", repo, "--pattern", metadata.name, "--dir", target(".tmp")]);
  const bytes = readFileSync(target(asset));
  const files = browserModules(metadata, bytes, (file) => exec("tar", ["-xOf", "-", "package/" + file], bytes));
  return { metadata, files };
}
