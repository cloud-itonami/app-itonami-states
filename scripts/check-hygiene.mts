import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDir = import.meta.dirname;
const defaultRepoRoot = resolve(scriptsDir, "..");

const SKIP_DIRS = new Set([".git", "node_modules", ".agent-output", "dist"]);

export interface HygieneReport {
  ok: boolean;
  repoRoot: string;
  shellScripts: string[];
  mjsFiles: string[];
  npmLockfiles: string[];
  blueprint: {
    id: string;
    name: string;
    isicRev5: string;
    domain: string;
  };
  errors: string[];
}

export function parseBlueprintEdn(raw: string): {
  id: string;
  name: string;
  isicRev5: string;
  domain: string;
} {
  const idMatch = raw.match(/:itonami\.blueprint\/id\s+"([^"]+)"/);
  const nameMatch = raw.match(/:itonami\.blueprint\/name\s+"([^"]+)"/);
  const isicMatch = raw.match(/:itonami\.blueprint\/isic-rev5\s+"([^"]+)"/);
  const domainMatch = raw.match(/:itonami\.blueprint\/domain\s+(:[^\s}\]]+)/);
  if (!idMatch || !nameMatch || !isicMatch || !domainMatch) {
    throw new Error("Failed to parse required keys from blueprint.edn");
  }
  return {
    id: idMatch[1],
    name: nameMatch[1],
    isicRev5: isicMatch[1],
    domain: domainMatch[1],
  };
}

export async function runHygieneCheck(repoRoot: string = defaultRepoRoot): Promise<HygieneReport> {
  const shellScripts: string[] = [];
  const mjsFiles: string[] = [];
  const npmLockfiles: string[] = [];

  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const rel = full.slice(repoRoot.length + 1).replaceAll("\\", "/");
        if (entry.name.endsWith(".sh")) shellScripts.push(rel);
        if (entry.name.endsWith(".mjs")) mjsFiles.push(rel);
        if (entry.name === "package-lock.json") npmLockfiles.push(rel);
      }
    }
  }

  await walk(repoRoot);
  shellScripts.sort();
  mjsFiles.sort();
  npmLockfiles.sort();

  const blueprintRaw = await readFile(join(repoRoot, "blueprint.edn"), "utf8");
  const blueprint = parseBlueprintEdn(blueprintRaw);

  const errors: string[] = [];
  if (shellScripts.length > 0) {
    errors.push(`Forbidden .sh files found: ${shellScripts.join(", ")}`);
  }
  if (mjsFiles.length > 0) {
    errors.push(`Forbidden .mjs files found: ${mjsFiles.join(", ")}`);
  }
  if (npmLockfiles.length > 0) {
    errors.push(`Forbidden package-lock.json files found: ${npmLockfiles.join(", ")}`);
  }
  if (blueprint.id !== "states") {
    errors.push(`blueprint.edn id mismatch: expected "states", got "${blueprint.id}"`);
  }
  if (blueprint.isicRev5 !== "6390") {
    errors.push(`blueprint.edn isic-rev5 mismatch: expected "6390", got "${blueprint.isicRev5}"`);
  }
  if (blueprint.domain !== ":government/organisation-corpus") {
    errors.push(
      `blueprint.edn domain mismatch: expected ":government/organisation-corpus", got "${blueprint.domain}"`,
    );
  }

  return {
    ok: errors.length === 0,
    repoRoot,
    shellScripts,
    mjsFiles,
    npmLockfiles,
    blueprint,
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await runHygieneCheck();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) {
    process.exit(1);
  }
}
