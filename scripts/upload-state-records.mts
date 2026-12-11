import { execFileSync } from "node:child_process";
import { appendFile, mkdir, readdir, readFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RECORD_KINDS = ["profile", "procedure", "document"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

export const DEFAULT_INPUT_DIR = "/tmp/state-records";
export const DEFAULT_ENDPOINT = "https://atproto.etzhayyim.com/xrpc/com.atproto.repo.putRecord";
export const DEFAULT_TIMEOUT_SECONDS = 90;
export const DEFAULT_SLEEP_SECONDS = 3;
export const RESERVED_YATAVERSE_PORT = 8788;

const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "private-key-pem", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "bearer-secret", re: /\bbearer[_-]?secret\s*[:=]/i },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export interface UploadCliOptions {
  inputDir: string;
  only: RecordKind | null;
  limit: number;
  timeoutSeconds: number;
  sleepSeconds: number;
  endpoint: string;
  dryRun: boolean;
  allowEgress: boolean;
  json: boolean;
}

export interface PlannedRecordItem {
  key: string;
  kind: RecordKind;
  filePath: string;
  byteLength: number;
  status: "planned" | "skipped-uploaded";
}

export interface UploadPlan {
  policy: {
    greenCrossAdr: "ADR-2608130100";
    credentialCardAdr: "ADR-0093";
    egressPermitted: boolean;
    dryRun: boolean;
    endpoint: string;
  };
  inputDir: string;
  inputDirExists: boolean;
  kinds: RecordKind[];
  limit: number;
  timeoutSeconds: number;
  sleepSeconds: number;
  totalDiscovered: number;
  skippedUploaded: number;
  plannedCount: number;
  items: PlannedRecordItem[];
}

export interface UploadExecutionResult {
  dryRun: boolean;
  ok: number;
  fail: number;
  skip: number;
  uploadedLog: string;
  failedLog: string;
  plan: UploadPlan;
}

function parsePositiveOrZeroInt(raw: string, flagName: string, allowZero: boolean): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < (allowZero ? 0 : 1)) {
    throw new Error(`Invalid ${flagName}: "${raw}"`);
  }
  return value;
}

export function parseUploadArgs(argv: readonly string[]): UploadCliOptions {
  const options: UploadCliOptions = {
    inputDir: DEFAULT_INPUT_DIR,
    only: null,
    limit: 0,
    timeoutSeconds: DEFAULT_TIMEOUT_SECONDS,
    sleepSeconds: DEFAULT_SLEEP_SECONDS,
    endpoint: DEFAULT_ENDPOINT,
    dryRun: false,
    allowEgress: false,
    json: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--in") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --in");
      options.inputDir = value;
    } else if (arg === "--only") {
      const value = argv[++i];
      if (!value || !RECORD_KINDS.includes(value as RecordKind)) {
        throw new Error(`Invalid --only "${value ?? ""}". Expected profile|procedure|document`);
      }
      options.only = value as RecordKind;
    } else if (arg === "--limit") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --limit");
      options.limit = parsePositiveOrZeroInt(value, "--limit", true);
    } else if (arg === "--timeout") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --timeout");
      options.timeoutSeconds = parsePositiveOrZeroInt(value, "--timeout", false);
    } else if (arg === "--sleep") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --sleep");
      options.sleepSeconds = parsePositiveOrZeroInt(value, "--sleep", true);
    } else if (arg === "--endpoint") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --endpoint");
      options.endpoint = value;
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

  return options;
}

export function assertNoSecretLeak(text: string, context: string): void {
  for (const pattern of SECRET_LEAK_PATTERNS) {
    if (pattern.re.test(text)) {
      throw new Error(`CREDENTIAL_CARD_ADR_0093_VIOLATION (${pattern.name}) in ${context}`);
    }
  }
}

export function assertUploadPolicy(options: UploadCliOptions): URL {
  assertNoSecretLeak(options.endpoint, "endpoint");
  assertNoSecretLeak(options.inputDir, "inputDir");

  let parsed: URL;
  try {
    parsed = new URL(options.endpoint);
  } catch {
    throw new Error(`INVALID_ENDPOINT_URL: ${options.endpoint}`);
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`UNSUPPORTED_ENDPOINT_PROTOCOL: ${parsed.protocol}`);
  }

  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_RE.test(host)) {
    throw new Error(`GREEN_CROSS_FORBIDDEN_HOST: ${host}`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT)) {
    throw new Error("PORT_8788_ISOLATION_VIOLATION: refusing to target reserved Yataverse port 8788");
  }

  if (!options.dryRun && !options.allowEgress) {
    throw new Error(
      "GREEN_CROSS_EGRESS_DENIED (ADR-2608130100): egress is off by default; pass --dry-run to validate offline or --allow-egress for authorized live upload",
    );
  }

  return parsed;
}

async function readLogLines(filePath: string): Promise<Set<string>> {
  try {
    const raw = await readFile(filePath, "utf8");
    return new Set(
      raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    );
  } catch {
    return new Set();
  }
}

export async function planStateRecordUpload(options: UploadCliOptions): Promise<UploadPlan> {
  assertUploadPolicy(options);

  const kinds: RecordKind[] = options.only ? [options.only] : [...RECORD_KINDS];
  const uploadedLog = join(options.inputDir, ".uploaded.log");
  const uploaded = await readLogLines(uploadedLog);

  let inputDirExists = true;
  try {
    await readdir(options.inputDir);
  } catch {
    inputDirExists = false;
  }

  const items: PlannedRecordItem[] = [];
  let totalDiscovered = 0;
  let skippedUploaded = 0;
  let plannedCount = 0;

  if (inputDirExists) {
    outer: for (const kind of kinds) {
      const kindDir = join(options.inputDir, kind);
      let entries: string[];
      try {
        entries = (await readdir(kindDir))
          .filter((name) => name.endsWith(".json"))
          .sort((a, b) => a.localeCompare(b));
      } catch {
        continue;
      }

      for (const name of entries) {
        const filePath = join(kindDir, name);
        const key = `${kind}/${basename(filePath)}`;
        totalDiscovered += 1;

        if (uploaded.has(key)) {
          skippedUploaded += 1;
          items.push({
            key,
            kind,
            filePath,
            byteLength: 0,
            status: "skipped-uploaded",
          });
          continue;
        }

        if (options.limit > 0 && plannedCount >= options.limit) {
          break outer;
        }

        const raw = await readFile(filePath, "utf8");
        assertNoSecretLeak(raw, key);
        try {
          JSON.parse(raw);
        } catch (err) {
          throw new Error(
            `INVALID_RECORD_JSON in ${key}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }

        plannedCount += 1;
        items.push({
          key,
          kind,
          filePath,
          byteLength: Buffer.byteLength(raw, "utf8"),
          status: "planned",
        });
      }
    }
  }

  return {
    policy: {
      greenCrossAdr: "ADR-2608130100",
      credentialCardAdr: "ADR-0093",
      egressPermitted: !options.dryRun && options.allowEgress,
      dryRun: options.dryRun,
      endpoint: options.endpoint,
    },
    inputDir: options.inputDir,
    inputDirExists,
    kinds,
    limit: options.limit,
    timeoutSeconds: options.timeoutSeconds,
    sleepSeconds: options.sleepSeconds,
    totalDiscovered,
    skippedUploaded,
    plannedCount,
    items,
  };
}

function mintAgentToken(): string {
  const token = execFileSync(
    "etzhayyim",
    ["agent-token", "--lxm", "com.atproto.repo.putRecord", "--ttl", "60"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  ).trim();
  if (token.length === 0) {
    throw new Error("CREDENTIAL_CARD_ADR_0093_TOKEN_UNAVAILABLE: empty agent token");
  }
  return token;
}

export async function runUploadStateRecords(
  options: UploadCliOptions,
  deps?: {
    mintToken?: () => string;
    fetchFn?: typeof fetch;
    sleepFn?: (ms: number) => Promise<void>;
  },
): Promise<UploadExecutionResult> {
  const plan = await planStateRecordUpload(options);
  const uploadedLog = join(options.inputDir, ".uploaded.log");
  const failedLog = join(options.inputDir, ".failed.log");

  if (options.dryRun) {
    return {
      dryRun: true,
      ok: 0,
      fail: 0,
      skip: plan.skippedUploaded,
      uploadedLog,
      failedLog,
      plan,
    };
  }

  await mkdir(options.inputDir, { recursive: true });
  const mintToken = deps?.mintToken ?? mintAgentToken;
  const fetchFn = deps?.fetchFn ?? fetch;
  const sleepFn =
    deps?.sleepFn ??
    ((ms: number) => new Promise<void>((resolvePromise) => setTimeout(resolvePromise, ms)));

  let ok = 0;
  let fail = 0;

  for (const item of plan.items) {
    if (item.status !== "planned") continue;
    const payload = await readFile(item.filePath, "utf8");
    const token = mintToken();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutSeconds * 1000);
    try {
      const response = await fetchFn(options.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: payload,
        signal: controller.signal,
      });
      if (response.status === 200) {
        await appendFile(uploadedLog, `${item.key}\n`, "utf8");
        ok += 1;
      } else {
        const snippet = (await response.text()).slice(0, 120).replace(/\s+/g, " ");
        await appendFile(failedLog, `${item.key} http=${response.status} ${snippet}\n`, "utf8");
        fail += 1;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      await appendFile(failedLog, `${item.key} http=0 ${msg.slice(0, 120)}\n`, "utf8");
      fail += 1;
    } finally {
      clearTimeout(timer);
    }

    if (options.sleepSeconds > 0) {
      await sleepFn(options.sleepSeconds * 1000);
    }
  }

  return {
    dryRun: false,
    ok,
    fail,
    skip: plan.skippedUploaded,
    uploadedLog,
    failedLog,
    plan,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parseUploadArgs(process.argv.slice(2));
  const result = await runUploadStateRecords(options);
  console.log(JSON.stringify(result, null, 2));
}
