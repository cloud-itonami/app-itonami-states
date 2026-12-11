import { execFile } from "node:child_process";
import { access, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const toolsDir = import.meta.dirname;
const defaultRepoRoot = resolve(toolsDir, "..");

export const DEFAULT_MODEL = "gpt-5.3-spark";
export const DEFAULT_PARALLEL = 4;

const SAFE_SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;
const SAFE_ISO_RE = /^[A-Z0-9]{2,4}$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "private-key-pem", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export interface Adm2PilotTarget {
  rank: number;
  iso: string;
  country: string;
  adm2_total: number;
  existing_adm2: number;
  gap: number;
  pilot_shape_name: string;
  pilot_shape_id: string;
  suggested_slug: string;
}

export interface PilotCliOptions {
  root: string;
  targetsPath: string;
  explicitTargetsPath: boolean;
  outDir: string;
  summaryPath: string;
  model: string;
  parallel: number;
  dryRun: boolean;
  allowEgress: boolean;
  json: boolean;
}

export interface PlannedPilotItem {
  target: Adm2PilotTarget;
  stem: string;
  outFile: string;
  logFile: string;
  promptBytes: number;
}

export interface PilotRunPlan {
  policy: {
    greenCrossAdr: "ADR-2608130100";
    credentialCardAdr: "ADR-0093";
    egressPermitted: boolean;
    dryRun: boolean;
    sandboxMode: "read-only";
  };
  root: string;
  targetsPath: string;
  targetsFileExists: boolean;
  outDir: string;
  summaryPath: string;
  model: string;
  parallel: number;
  existingOutputReports: number;
  plannedCount: number;
  items: PlannedPilotItem[];
}

export interface PilotExecutionRow {
  target: Adm2PilotTarget;
  success: boolean;
  outFile: string;
  logFile: string;
}

export interface PilotExecutionResult {
  dryRun: boolean;
  summaryPath: string;
  total: number;
  ok: number;
  ng: number;
  plan: PilotRunPlan;
}

function assertSafeText(text: string, field: string): void {
  if (FORBIDDEN_HOST_RE.test(text)) {
    throw new Error(`GREEN_CROSS_FORBIDDEN_HOST in ${field}`);
  }
  for (const pattern of SECRET_LEAK_PATTERNS) {
    if (pattern.re.test(text)) {
      throw new Error(`CREDENTIAL_CARD_ADR_0093_VIOLATION (${pattern.name}) in ${field}`);
    }
  }
}

export function parsePilotArgs(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = process.env,
): PilotCliOptions {
  const root = defaultRepoRoot;
  const options: PilotCliOptions = {
    root,
    targetsPath: join(root, "tmp", "260303-adm2-pilot-10-targets.jsonl"),
    explicitTargetsPath: false,
    outDir: join(root, "reports", "260303-adm2-pilot-codex-output"),
    summaryPath: join(root, "reports", "260303-adm2-pilot-10-report.md"),
    model: env.MODEL ?? DEFAULT_MODEL,
    parallel: Number(env.PARALLEL ?? DEFAULT_PARALLEL),
    dryRun: false,
    allowEgress: false,
    json: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--root") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --root");
      options.root = resolve(value);
      if (!options.explicitTargetsPath) {
        options.targetsPath = join(options.root, "tmp", "260303-adm2-pilot-10-targets.jsonl");
      }
      options.outDir = join(options.root, "reports", "260303-adm2-pilot-codex-output");
      options.summaryPath = join(options.root, "reports", "260303-adm2-pilot-10-report.md");
    } else if (arg === "--targets") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --targets");
      options.targetsPath = resolve(value);
      options.explicitTargetsPath = true;
    } else if (arg === "--out-dir") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --out-dir");
      options.outDir = resolve(value);
    } else if (arg === "--summary") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --summary");
      options.summaryPath = resolve(value);
    } else if (arg === "--model") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --model");
      options.model = value;
    } else if (arg === "--parallel") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --parallel");
      options.parallel = Number(value);
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--allow-egress") {
      options.allowEgress = true;
    } else if (arg === "--json") {
      options.json = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!Number.isInteger(options.parallel) || options.parallel < 1 || options.parallel > 16) {
    throw new Error(`Invalid --parallel "${options.parallel}". Expected integer 1..16`);
  }
  assertSafeText(options.model, "model");
  assertSafeText(options.targetsPath, "targetsPath");

  return options;
}

export function validatePilotTarget(raw: unknown, lineNumber: number): Adm2PilotTarget {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`Invalid JSONL target at line ${lineNumber}: expected object`);
  }
  const obj = raw as Record<string, unknown>;
  const rank = Number(obj.rank);
  const iso = String(obj.iso ?? "");
  const country = String(obj.country ?? "");
  const adm2Total = Number(obj.adm2_total);
  const existingAdm2 = Number(obj.existing_adm2);
  const gap = Number(obj.gap);
  const shapeName = String(obj.pilot_shape_name ?? "");
  const shapeId = String(obj.pilot_shape_id ?? "");
  const suggestedSlug = String(obj.suggested_slug ?? "");

  if (!Number.isInteger(rank) || rank < 1) {
    throw new Error(`Invalid rank at line ${lineNumber}`);
  }
  if (!SAFE_ISO_RE.test(iso)) {
    throw new Error(`Invalid iso "${iso}" at line ${lineNumber}`);
  }
  if (!SAFE_SLUG_RE.test(suggestedSlug)) {
    throw new Error(`Invalid suggested_slug "${suggestedSlug}" at line ${lineNumber}`);
  }
  if (
    !Number.isInteger(adm2Total) ||
    adm2Total < 0 ||
    !Number.isInteger(existingAdm2) ||
    existingAdm2 < 0 ||
    !Number.isInteger(gap) ||
    gap < 0
  ) {
    throw new Error(`Invalid ADM2 counts at line ${lineNumber}`);
  }
  if (country.length === 0 || shapeName.length === 0 || shapeId.length === 0) {
    throw new Error(`Missing required string fields at line ${lineNumber}`);
  }

  assertSafeText(country, `targets[${lineNumber}].country`);
  assertSafeText(shapeName, `targets[${lineNumber}].pilot_shape_name`);
  assertSafeText(shapeId, `targets[${lineNumber}].pilot_shape_id`);

  return {
    rank,
    iso,
    country,
    adm2_total: adm2Total,
    existing_adm2: existingAdm2,
    gap,
    pilot_shape_name: shapeName,
    pilot_shape_id: shapeId,
    suggested_slug: suggestedSlug,
  };
}

export function buildPilotPrompt(target: Adm2PilotTarget): string {
  return [
    "You are implementing an ADM2 pilot item for etzhayyim-project-states.",
    "Return a compact implementation blueprint only.",
    "",
    "Input:",
    `- rank: ${target.rank}`,
    `- country: ${target.country} (${target.iso})`,
    `- adm2_total: ${target.adm2_total}`,
    `- existing_adm2_in_repo: ${target.existing_adm2}`,
    `- gap: ${target.gap}`,
    `- target_shape_name: ${target.pilot_shape_name}`,
    `- target_shape_id: ${target.pilot_shape_id}`,
    `- suggested_slug: ${target.suggested_slug}`,
    "",
    "Constraints:",
    "- spinapp namespace must be spinkube",
    "- Edge route namespace must be edge-router-performers",
    "- image must use ghcr.io/etzhayyim/*",
    "- metadata.name and image stem must match",
    "- endpoint convention: https://{nanoid}.etzhayyim.com/api/grpc",
    "",
    "Output sections:",
    "1) slug validation",
    "2) required files list",
    "3) k8s manifest skeleton names",
    "4) quality gates checklist",
    "5) estimated risk",
  ].join("\n");
}

export function renderPilotSummaryMarkdown(params: {
  date?: string;
  model: string;
  parallel: number;
  rows: readonly PilotExecutionRow[];
}): string {
  const ok = params.rows.filter((r) => r.success).length;
  const ng = params.rows.length - ok;
  const lines = [
    "# ADM2 Pilot Verification (10 items)",
    "",
    `- Date: ${params.date ?? "2026-03-03"}`,
    `- Model: ${params.model} (codex exec)`,
    `- Parallel workers: ${params.parallel}`,
    `- Total: ${params.rows.length}`,
    `- Success: ${ok}`,
    `- Failed: ${ng}`,
    "",
    "## Results",
  ];
  for (const row of params.rows) {
    const status = row.success ? "OK" : "NG";
    const outName = row.outFile.split("/").at(-1) ?? row.outFile;
    const logName = row.logFile.split("/").at(-1) ?? row.logFile;
    lines.push(
      `- [${status}] rank=${row.target.rank} iso=${row.target.iso} country=${row.target.country} ` +
        `target=${row.target.pilot_shape_name} slug=${row.target.suggested_slug} ` +
        `output=${outName} log=${logName}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function planPilotRun(options: PilotCliOptions): Promise<PilotRunPlan> {
  if (!options.dryRun && !options.allowEgress) {
    throw new Error(
      "GREEN_CROSS_EGRESS_DENIED (ADR-2608130100): codex exec egress is off by default; pass --dry-run to validate offline or --allow-egress to run",
    );
  }

  const targetsFileExists = await fileExists(options.targetsPath);
  if (!targetsFileExists && (!options.dryRun || options.explicitTargetsPath)) {
    throw new Error(
      `targets file not found: ${options.targetsPath} (run: python3 tools/260303-adm2-pilot-select.py)`,
    );
  }

  let existingOutputReports = 0;
  try {
    const entries = await readdir(options.outDir);
    existingOutputReports = entries.filter((name) => name.endsWith(".md")).length;
  } catch {
    existingOutputReports = 0;
  }

  const items: PlannedPilotItem[] = [];
  if (targetsFileExists) {
    const lines = (await readFile(options.targetsPath, "utf8"))
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    for (let idx = 0; idx < lines.length; idx += 1) {
      const target = validatePilotTarget(JSON.parse(lines[idx]), idx + 1);
      const stem = `${target.rank}-${target.iso}-${target.suggested_slug}`;
      const prompt = buildPilotPrompt(target);
      items.push({
        target,
        stem,
        outFile: join(options.outDir, `${stem}.md`),
        logFile: join(options.outDir, `${stem}.log`),
        promptBytes: Buffer.byteLength(prompt, "utf8"),
      });
    }
  }

  return {
    policy: {
      greenCrossAdr: "ADR-2608130100",
      credentialCardAdr: "ADR-0093",
      egressPermitted: !options.dryRun && options.allowEgress,
      dryRun: options.dryRun,
      sandboxMode: "read-only",
    },
    root: options.root,
    targetsPath: options.targetsPath,
    targetsFileExists,
    outDir: options.outDir,
    summaryPath: options.summaryPath,
    model: options.model,
    parallel: options.parallel,
    existingOutputReports,
    plannedCount: items.length,
    items,
  };
}

async function runSingleItem(
  item: PlannedPilotItem,
  options: PilotCliOptions,
  execFn: (prompt: string, item: PlannedPilotItem) => Promise<{ stdout: string; stderr: string }>,
): Promise<PilotExecutionRow> {
  const prompt = buildPilotPrompt(item.target);
  const start = new Date().toISOString();
  const logLines = [`start=${start}`];
  try {
    const { stdout, stderr } = await execFn(prompt, item);
    if (stdout) logLines.push(stdout.trimEnd());
    if (stderr) logLines.push(stderr.trimEnd());
    logLines.push(`end=${new Date().toISOString()}`);
    logLines.push("status=ok");
  } catch (err) {
    logLines.push(err instanceof Error ? err.message : String(err));
    logLines.push(`end=${new Date().toISOString()}`);
    logLines.push("status=ng");
  }
  await writeFile(item.logFile, `${logLines.join("\n")}\n`, "utf8");

  let success = false;
  try {
    const info = await stat(item.outFile);
    success = info.isFile() && info.size > 0;
  } catch {
    success = false;
  }

  return {
    target: item.target,
    success,
    outFile: item.outFile,
    logFile: item.logFile,
  };
}

export async function runAdm2Pilot(
  options: PilotCliOptions,
  deps?: {
    execCodex?: (
      prompt: string,
      item: PlannedPilotItem,
    ) => Promise<{ stdout: string; stderr: string }>;
  },
): Promise<PilotExecutionResult> {
  const plan = await planPilotRun(options);

  if (options.dryRun) {
    return {
      dryRun: true,
      summaryPath: options.summaryPath,
      total: plan.plannedCount,
      ok: 0,
      ng: 0,
      plan,
    };
  }

  await mkdir(options.outDir, { recursive: true });
  const execFn =
    deps?.execCodex ??
    (async (prompt: string, item: PlannedPilotItem) => {
      const res = await execFileAsync(
        "codex",
        [
          "exec",
          prompt,
          "-m",
          options.model,
          "--sandbox",
          "read-only",
          "--skip-git-repo-check",
          "--ephemeral",
          "-C",
          options.root,
          "-o",
          item.outFile,
        ],
        { encoding: "utf8" },
      );
      return { stdout: res.stdout, stderr: res.stderr };
    });

  const rows: PilotExecutionRow[] = new Array(plan.items.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < plan.items.length) {
      const idx = cursor;
      cursor += 1;
      rows[idx] = await runSingleItem(plan.items[idx], options, execFn);
    }
  }

  const workers = Array.from(
    { length: Math.min(options.parallel, Math.max(1, plan.items.length)) },
    () => worker(),
  );
  await Promise.all(workers);

  const markdown = renderPilotSummaryMarkdown({
    model: options.model,
    parallel: options.parallel,
    rows,
  });
  await writeFile(options.summaryPath, markdown, "utf8");

  const ok = rows.filter((r) => r.success).length;
  return {
    dryRun: false,
    summaryPath: options.summaryPath,
    total: rows.length,
    ok,
    ng: rows.length - ok,
    plan,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parsePilotArgs(process.argv.slice(2));
  const result = await runAdm2Pilot(options);
  console.log(JSON.stringify(result, null, 2));
}
