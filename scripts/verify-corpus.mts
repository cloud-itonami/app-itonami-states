import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseBlueprintEdn } from "./check-hygiene.mts";

const scriptsDir = import.meta.dirname;
const defaultRepoRoot = resolve(scriptsDir, "..");

const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
export const FIXED_VECTOR_INPUT = "hello world";
export const FIXED_VECTOR_CID = "bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e";

export interface CidManifestRow {
  path: string;
  bytes: number;
  sha256: string;
  cid: string;
  rows?: number;
}

export interface ParsedCidManifest {
  fileCount: number;
  totalBytes: number;
  totalRows: number;
  files: CidManifestRow[];
}

export interface ParsedBpmnCensus {
  fileCount: number;
  wellFormedCount: number;
  malformedCount: number;
  tool: string;
  toolVersion: string;
  malformedFiles: string[];
}

export interface CorpusVerificationSummary {
  ok: boolean;
  blueprint: {
    id: string;
    name: string;
    isicRev5: string;
    domain: string;
  };
  census: {
    countryDirCount: number;
    appviewDirCount: number;
    ndjsonFileCount: number;
    bpmnFileCount: number;
  };
  cidManifest: {
    fixedVectorCid: string;
    fileCount: number;
    ndjsonFileCount: number;
    totalBytes: number;
    totalRows: number;
    receiptCount: number;
    verifiedReceiptCount: number;
    manifestSha256: string;
  };
  bpmn: {
    tool: string;
    fileCount: number;
    wellFormedCount: number;
    malformedCount: number;
    driftCount: number;
    censusSha256: string;
  };
  errors: string[];
}

export function base32EncodeLowerNoPad(buf: Buffer): string {
  const nbits = buf.length * 8;
  const nchars = Math.ceil(nbits / 5);
  let out = "";
  for (let k = 0; k < nchars; k += 1) {
    let val = 0;
    for (let j = 0; j < 5; j += 1) {
      const p = k * 5 + j;
      const bit = p < nbits ? (buf[p >> 3] >> (7 - (p & 7))) & 1 : 0;
      val = (val << 1) | bit;
    }
    out += BASE32_ALPHABET[val];
  }
  return out;
}

export function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

export function computeRawCidV1(buf: Buffer): string {
  const digest = createHash("sha256").update(buf).digest();
  const prefix = Buffer.from([0x01, 0x55, 0x12, 0x20]);
  return `b${base32EncodeLowerNoPad(Buffer.concat([prefix, digest]))}`;
}

export function countNonEmptyLines(buf: Buffer): number {
  return buf
    .toString("utf8")
    .split("\n")
    .filter((line) => line.length > 0).length;
}

export function parseCidManifestEdn(raw: string): ParsedCidManifest {
  const fileCountMatch = raw.match(/:file-count\s+(\d+)/);
  const totalBytesMatch = raw.match(/:total-bytes\s+(\d+)/);
  const totalRowsMatch = raw.match(/:total-rows\s+(\d+)/);
  if (!fileCountMatch || !totalBytesMatch || !totalRowsMatch) {
    throw new Error("Invalid cid-manifest.edn header");
  }

  const files: CidManifestRow[] = [];
  const rowRe =
    /\{:path\s+"([^"]+)"\s+:bytes\s+(\d+)\s+:sha256\s+"([0-9a-f]{64})"\s+:cid\s+"(b[a-z2-7]+)"(?:\s+:rows\s+(\d+))?\}/g;
  let match: RegExpExecArray | null;
  while ((match = rowRe.exec(raw)) !== null) {
    const row: CidManifestRow = {
      path: match[1],
      bytes: Number(match[2]),
      sha256: match[3],
      cid: match[4],
    };
    if (match[5] !== undefined) {
      row.rows = Number(match[5]);
    }
    files.push(row);
  }

  return {
    fileCount: Number(fileCountMatch[1]),
    totalBytes: Number(totalBytesMatch[1]),
    totalRows: Number(totalRowsMatch[1]),
    files,
  };
}

export function parseBpmnCensusEdn(raw: string): ParsedBpmnCensus {
  const fileCountMatch = raw.match(/:file-count\s+(\d+)/);
  const wellFormedMatch = raw.match(/:well-formed-count\s+(\d+)/);
  const malformedMatch = raw.match(/:malformed-count\s+(\d+)/);
  const toolMatch = raw.match(/:tool\s+"([^"]+)"/);
  const toolVersionMatch = raw.match(/:tool-version\s+"([^"]+)"/);
  const listStart = raw.indexOf(":malformed-files");
  if (!fileCountMatch || !wellFormedMatch || !malformedMatch || listStart === -1) {
    throw new Error("Invalid bpmn-wellformedness.edn header");
  }

  const listBlock = raw.slice(listStart);
  const bracketStart = listBlock.indexOf("[");
  const bracketEnd = listBlock.lastIndexOf("]");
  if (bracketStart === -1 || bracketEnd === -1 || bracketEnd < bracketStart) {
    throw new Error("Invalid :malformed-files vector in bpmn-wellformedness.edn");
  }
  const inner = listBlock.slice(bracketStart + 1, bracketEnd);
  const malformedFiles: string[] = [];
  const strRe = /"([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = strRe.exec(inner)) !== null) {
    malformedFiles.push(match[1]);
  }

  return {
    fileCount: Number(fileCountMatch[1]),
    wellFormedCount: Number(wellFormedMatch[1]),
    malformedCount: Number(malformedMatch[1]),
    tool: toolMatch?.[1] ?? "unknown",
    toolVersion: toolVersionMatch?.[1] ?? "unknown",
    malformedFiles,
  };
}

async function walkFilesWithSuffix(root: string, dir: string, suffix: string): Promise<string[]> {
  const out: string[] = [];
  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(suffix)) {
        out.push(relative(root, full).replaceAll("\\", "/"));
      }
    }
  }
  await walk(dir);
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function hasXmllint(): boolean {
  const probe = spawnSync("xmllint", ["--version"], { stdio: "ignore" });
  return !probe.error;
}

function scanBpmnWithXmllint(repoRoot: string, files: readonly string[]): string[] {
  const malformed: string[] = [];
  const batchSize = 100;
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    const res = spawnSync("xmllint", ["--noout", ...batch], {
      cwd: repoRoot,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    });
    if (res.error) {
      throw new Error(`xmllint execution failed: ${res.error.message}`);
    }
    const stderr = res.stderr ?? "";
    if (res.status === 0 && stderr.trim().length === 0) {
      continue;
    }
    const lines = stderr.split("\n");
    const matched = batch.filter((file) => lines.some((line) => line.startsWith(`${file}:`)));
    if (res.status !== 0 && matched.length > 0) {
      malformed.push(...matched);
    } else {
      for (const file of batch) {
        const single = spawnSync("xmllint", ["--noout", file], {
          cwd: repoRoot,
          stdio: "ignore",
        });
        if (single.error) {
          throw new Error(`xmllint execution failed: ${single.error.message}`);
        }
        if (single.status !== 0) {
          malformed.push(file);
        }
      }
    }
  }
  return malformed;
}

function scanBpmnWithPythonXml(repoRoot: string, files: readonly string[]): string[] {
  const script =
    "import json, sys, xml.etree.ElementTree as ET\n" +
    "paths = json.loads(sys.stdin.read())\n" +
    "bad = []\n" +
    "for p in paths:\n" +
    "  try:\n" +
    "    ET.parse(p)\n" +
    "  except ET.ParseError:\n" +
    "    bad.append(p)\n" +
    "sys.stdout.write(json.dumps(bad))\n";
  const res = spawnSync("python3", ["-c", script], {
    cwd: repoRoot,
    input: JSON.stringify(files),
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (res.error || res.status !== 0) {
    throw new Error(
      `python3 XML check failed: ${res.error?.message ?? res.stderr ?? `exit ${res.status}`}`,
    );
  }
  return JSON.parse(res.stdout) as string[];
}

export async function verifyCorpus(
  repoRoot: string = defaultRepoRoot,
): Promise<CorpusVerificationSummary> {
  const errors: string[] = [];

  const blueprintRaw = await readFile(join(repoRoot, "blueprint.edn"), "utf8");
  const blueprint = parseBlueprintEdn(blueprintRaw);

  const govDir = join(repoRoot, "data", "gov");
  const appviewDir = join(repoRoot, "appview");
  const countryDirs = (await readdir(govDir, { withFileTypes: true })).filter((d) =>
    d.isDirectory(),
  );
  const appviewDirs = (await readdir(appviewDir, { withFileTypes: true })).filter((d) =>
    d.isDirectory(),
  );

  // 1. CID manifest + Yataverse receipt verification
  const fixedActual = computeRawCidV1(Buffer.from(FIXED_VECTOR_INPUT, "utf8"));
  if (fixedActual !== FIXED_VECTOR_CID) {
    errors.push(`fixed CID vector mismatch: expected ${FIXED_VECTOR_CID}, actual ${fixedActual}`);
  }

  const manifestRaw = await readFile(join(repoRoot, "storage", "cid-manifest.edn"), "utf8");
  const manifestSha256 = sha256Hex(Buffer.from(manifestRaw, "utf8"));
  const manifest = parseCidManifestEdn(manifestRaw);

  const receiptsDir = join(repoRoot, "storage", "yataverse-receipts");
  let verifiedReceiptCount = 0;
  let receiptCount = 0;

  let sumBytes = 0;
  let sumRows = 0;
  let ndjsonCountInManifest = 0;
  const listedPaths = new Set<string>();

  for (const row of manifest.files) {
    listedPaths.add(row.path);
    const abs = join(repoRoot, row.path);
    let buf: Buffer;
    try {
      buf = await readFile(abs);
    } catch {
      errors.push(`listed file missing: ${row.path}`);
      continue;
    }

    const actualBytes = buf.length;
    const actualSha = sha256Hex(buf);
    const actualCid = computeRawCidV1(buf);
    sumBytes += actualBytes;

    if (actualBytes !== row.bytes) {
      errors.push(`stale :bytes for ${row.path}: manifest ${row.bytes}, actual ${actualBytes}`);
    }
    if (actualSha !== row.sha256) {
      errors.push(`stale :sha256 for ${row.path}`);
    }
    if (actualCid !== row.cid) {
      errors.push(`stale :cid for ${row.path}: manifest ${row.cid}, actual ${actualCid}`);
    }

    if (row.path.endsWith(".ndjson")) {
      ndjsonCountInManifest += 1;
      const actualRows = countNonEmptyLines(buf);
      sumRows += actualRows;
      if (row.rows === undefined) {
        errors.push(`missing :rows for NDJSON ${row.path}`);
      } else if (row.rows !== actualRows) {
        errors.push(`stale :rows for ${row.path}: manifest ${row.rows}, actual ${actualRows}`);
      }
    } else if (row.rows !== undefined) {
      errors.push(`unexpected :rows for non-NDJSON ${row.path}`);
    }

    const receiptName = `${row.path.replaceAll("/", "--")}.json`;
    const receiptPath = join(receiptsDir, receiptName);
    try {
      const receipt = JSON.parse(await readFile(receiptPath, "utf8")) as {
        cid?: string;
        verified?: boolean;
        bytes?: number;
        receiptVerified?: boolean;
      };
      receiptCount += 1;
      if (
        receipt.cid === row.cid &&
        receipt.bytes === row.bytes &&
        receipt.verified === true &&
        receipt.receiptVerified === true
      ) {
        verifiedReceiptCount += 1;
      } else {
        errors.push(`yataverse receipt mismatch for ${row.path}`);
      }
    } catch {
      errors.push(`missing yataverse receipt for ${row.path} (${receiptName})`);
    }
  }

  const onDiskNdjson = await walkFilesWithSuffix(repoRoot, govDir, ".ndjson");
  for (const rel of onDiskNdjson) {
    if (!listedPaths.has(rel)) {
      errors.push(`unlisted NDJSON file: ${rel}`);
    }
  }

  if (manifest.fileCount !== manifest.files.length) {
    errors.push(
      `stale :file-count: manifest ${manifest.fileCount}, actual ${manifest.files.length}`,
    );
  }
  if (manifest.totalBytes !== sumBytes) {
    errors.push(`stale :total-bytes: manifest ${manifest.totalBytes}, actual ${sumBytes}`);
  }
  if (manifest.totalRows !== sumRows) {
    errors.push(`stale :total-rows: manifest ${manifest.totalRows}, actual ${sumRows}`);
  }

  // 2. BPMN well-formedness census verification
  const censusRaw = await readFile(join(repoRoot, "storage", "bpmn-wellformedness.edn"), "utf8");
  const censusSha256 = sha256Hex(Buffer.from(censusRaw, "utf8"));
  const census = parseBpmnCensusEdn(censusRaw);

  const onDiskBpmn = await walkFilesWithSuffix(repoRoot, govDir, ".bpmn");
  const useXmllint = hasXmllint();
  const scanTool = useXmllint ? "xmllint" : "python3-xml-etree";
  const malformedActual = useXmllint
    ? scanBpmnWithXmllint(repoRoot, onDiskBpmn)
    : scanBpmnWithPythonXml(repoRoot, onDiskBpmn);

  const scannedCount = onDiskBpmn.length;
  const malformedCount = malformedActual.length;
  const wellFormedCount = scannedCount - malformedCount;

  const onDiskSet = new Set(onDiskBpmn);
  const malformedSet = new Set(malformedActual);
  const recordedSet = new Set(census.malformedFiles);

  let driftCount = 0;

  if (census.fileCount !== scannedCount) {
    errors.push(`stale BPMN :file-count: record ${census.fileCount}, actual ${scannedCount}`);
    driftCount += 1;
  }
  if (census.wellFormedCount !== wellFormedCount) {
    errors.push(
      `stale BPMN :well-formed-count: record ${census.wellFormedCount}, actual ${wellFormedCount}`,
    );
    driftCount += 1;
  }
  if (census.malformedCount !== malformedCount) {
    errors.push(
      `stale BPMN :malformed-count: record ${census.malformedCount}, actual ${malformedCount}`,
    );
    driftCount += 1;
  }

  const sortedRecorded = [...census.malformedFiles].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  if (census.malformedFiles.some((p, idx) => p !== sortedRecorded[idx])) {
    errors.push("recorded :malformed-files list is not sorted");
    driftCount += 1;
  }
  if (census.malformedFiles.length !== recordedSet.size) {
    errors.push("recorded :malformed-files list contains duplicates");
    driftCount += 1;
  }

  for (const p of census.malformedFiles) {
    if (!onDiskSet.has(p)) {
      errors.push(`recorded BPMN path no longer exists: ${p}`);
      driftCount += 1;
    } else if (!malformedSet.has(p)) {
      errors.push(`recorded BPMN file is now well-formed, remove it from the list: ${p}`);
      driftCount += 1;
    }
  }
  for (const p of malformedActual) {
    if (!recordedSet.has(p)) {
      errors.push(`new malformed BPMN file not on the recorded list: ${p}`);
      driftCount += 1;
    }
  }

  return {
    ok: errors.length === 0,
    blueprint,
    census: {
      countryDirCount: countryDirs.length,
      appviewDirCount: appviewDirs.length,
      ndjsonFileCount: onDiskNdjson.length,
      bpmnFileCount: scannedCount,
    },
    cidManifest: {
      fixedVectorCid: fixedActual,
      fileCount: manifest.files.length,
      ndjsonFileCount: ndjsonCountInManifest,
      totalBytes: sumBytes,
      totalRows: sumRows,
      receiptCount,
      verifiedReceiptCount,
      manifestSha256,
    },
    bpmn: {
      tool: scanTool,
      fileCount: scannedCount,
      wellFormedCount,
      malformedCount,
      driftCount,
      censusSha256,
    },
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await verifyCorpus();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exit(1);
  }
}
