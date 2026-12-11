import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runHygieneCheck } from "../scripts/check-hygiene.mts";
import {
  assertUploadPolicy,
  parseUploadArgs,
  planStateRecordUpload,
  runUploadStateRecords,
} from "../scripts/upload-state-records.mts";
import {
  computeRawCidV1,
  FIXED_VECTOR_CID,
  FIXED_VECTOR_INPUT,
  verifyCorpus,
} from "../scripts/verify-corpus.mts";
import {
  buildPilotPrompt,
  parsePilotArgs,
  planPilotRun,
  renderPilotSummaryMarkdown,
  runAdm2Pilot,
} from "../tools/260303-adm2-pilot-codex-run.mts";

test("hygiene check enforces zero .sh, .mjs, package-lock.json and blueprint.edn parity", async () => {
  const report = await runHygieneCheck();
  assert.equal(report.ok, true, report.errors.join("; "));
  assert.deepEqual(report.shellScripts, []);
  assert.deepEqual(report.mjsFiles, []);
  assert.deepEqual(report.npmLockfiles, []);
  assert.equal(report.blueprint.id, "states");
  assert.equal(report.blueprint.isicRev5, "6390");
  assert.equal(report.blueprint.domain, ":government/organisation-corpus");
});

test("CIDv1 raw vector and full corpus verification pass with zero drift", async () => {
  assert.equal(computeRawCidV1(Buffer.from(FIXED_VECTOR_INPUT, "utf8")), FIXED_VECTOR_CID);
  const summary = await verifyCorpus();
  assert.equal(summary.ok, true, summary.errors.join("; "));
  assert.equal(summary.cidManifest.fileCount, 857);
  assert.equal(summary.cidManifest.ndjsonFileCount, 856);
  assert.equal(summary.cidManifest.totalBytes, 1563431);
  assert.equal(summary.cidManifest.totalRows, 3807);
  assert.equal(summary.cidManifest.verifiedReceiptCount, 857);
  assert.equal(summary.bpmn.fileCount, 3287);
  assert.equal(summary.bpmn.wellFormedCount, 832);
  assert.equal(summary.bpmn.malformedCount, 2455);
  assert.equal(summary.bpmn.driftCount, 0);
});

test("upload-state-records.mts enforces Green-Cross egress off by default, port 8788 isolation, and ADR-0093", async () => {
  // Without --dry-run or --allow-egress, fails closed
  assert.throws(
    () => assertUploadPolicy(parseUploadArgs(["--in", "/tmp/does-not-exist"])),
    /GREEN_CROSS_EGRESS_DENIED/,
  );

  // Forbidden gftd host rejected even with --dry-run
  assert.throws(
    () =>
      assertUploadPolicy(
        parseUploadArgs(["--dry-run", "--endpoint", "https://pds.gftd.co.jp/xrpc/put"]),
      ),
    /GREEN_CROSS_FORBIDDEN_HOST/,
  );

  // Reserved port 8788 rejected
  assert.throws(
    () =>
      assertUploadPolicy(
        parseUploadArgs(["--dry-run", "--endpoint", "http://127.0.0.1:8788/xrpc/put"]),
      ),
    /PORT_8788_ISOLATION_VIOLATION/,
  );

  // Dry-run against temp directory respects .uploaded.log, --only, and --limit
  const workDir = await mkdtemp(join(tmpdir(), "states-upload-test-"));
  try {
    await mkdir(join(workDir, "profile"), { recursive: true });
    await mkdir(join(workDir, "procedure"), { recursive: true });
    await writeFile(join(workDir, "profile", "jpn.json"), JSON.stringify({ iso: "jpn" }), "utf8");
    await writeFile(join(workDir, "profile", "usa.json"), JSON.stringify({ iso: "usa" }), "utf8");
    await writeFile(
      join(workDir, "procedure", "jpn-proc.json"),
      JSON.stringify({ iso: "jpn", kind: "procedure" }),
      "utf8",
    );
    await writeFile(join(workDir, ".uploaded.log"), "profile/jpn.json\n", "utf8");

    const plan = await planStateRecordUpload(
      parseUploadArgs(["--in", workDir, "--dry-run", "--limit", "1"]),
    );
    assert.equal(plan.policy.egressPermitted, false);
    assert.equal(plan.skippedUploaded, 1);
    assert.equal(plan.plannedCount, 1);
    assert.equal(plan.items.find((i) => i.status === "planned")?.key, "profile/usa.json");

    // Mocked authorized execution writes .uploaded.log without touching real network
    let calls = 0;
    const execRes = await runUploadStateRecords(
      parseUploadArgs(["--in", workDir, "--allow-egress", "--only", "profile", "--sleep", "0"]),
      {
        mintToken: () => "ephemeral-test-token",
        fetchFn: async () => {
          calls += 1;
          return new Response("{}", { status: 200 });
        },
        sleepFn: async () => {},
      },
    );
    assert.equal(execRes.dryRun, false);
    assert.equal(execRes.ok, 1);
    assert.equal(execRes.skip, 1);
    assert.equal(calls, 1);
    const uploadedLog = await readFile(join(workDir, ".uploaded.log"), "utf8");
    assert.match(uploadedLog, /profile\/usa\.json/);

    // Secret leak in payload rejected fail-closed
    const syntheticPat = ["ghp", "0".repeat(36)].join("_");
    await writeFile(
      join(workDir, "profile", "leak.json"),
      JSON.stringify({ token: syntheticPat }),
      "utf8",
    );
    await assert.rejects(
      () => planStateRecordUpload(parseUploadArgs(["--in", workDir, "--dry-run"])),
      /CREDENTIAL_CARD_ADR_0093_VIOLATION/,
    );
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("260303-adm2-pilot-codex-run.mts supports --dry-run, enforces fail-closed egress, and renders summary", async () => {
  // Without --dry-run or --allow-egress, fails closed
  await assert.rejects(() => planPilotRun(parsePilotArgs([])), /GREEN_CROSS_EGRESS_DENIED/);

  // Default repo --dry-run succeeds cleanly without mutating files
  const repoDryPlan = await planPilotRun(parsePilotArgs(["--dry-run"]));
  assert.equal(repoDryPlan.policy.dryRun, true);
  assert.equal(repoDryPlan.policy.egressPermitted, false);
  assert.ok(repoDryPlan.existingOutputReports >= 10);

  // Full dry-run & mocked execution against temp JSONL targets
  const workDir = await mkdtemp(join(tmpdir(), "states-pilot-test-"));
  try {
    const targetsPath = join(workDir, "targets.jsonl");
    const outDir = join(workDir, "out");
    const summaryPath = join(workDir, "summary.md");
    const sampleTarget = {
      rank: 7,
      iso: "JPN",
      country: "Japan",
      adm2_total: 1741,
      existing_adm2: 1680,
      gap: 61,
      pilot_shape_name: "Ine",
      pilot_shape_id: "37401071",
      suggested_slug: "org-gov-jpn-dst-37401071-ine",
    };
    await writeFile(targetsPath, `${JSON.stringify(sampleTarget)}\n`, "utf8");

    const plan = await planPilotRun(
      parsePilotArgs([
        "--targets",
        targetsPath,
        "--out-dir",
        outDir,
        "--summary",
        summaryPath,
        "--dry-run",
      ]),
    );
    assert.equal(plan.targetsFileExists, true);
    assert.equal(plan.plannedCount, 1);
    assert.equal(plan.items[0].stem, "7-JPN-org-gov-jpn-dst-37401071-ine");

    const prompt = buildPilotPrompt(sampleTarget);
    assert.match(prompt, /spinapp namespace must be spinkube/);
    assert.match(prompt, /target_shape_name: Ine/);

    const execRes = await runAdm2Pilot(
      parsePilotArgs([
        "--targets",
        targetsPath,
        "--out-dir",
        outDir,
        "--summary",
        summaryPath,
        "--allow-egress",
        "--parallel",
        "1",
      ]),
      {
        execCodex: async (_prompt, item) => {
          await writeFile(item.outFile, "# Blueprint OK\n", "utf8");
          return { stdout: "mocked ok", stderr: "" };
        },
      },
    );
    assert.equal(execRes.ok, 1);
    assert.equal(execRes.ng, 0);
    const summaryText = await readFile(summaryPath, "utf8");
    assert.match(summaryText, /- \[OK\] rank=7 iso=JPN country=Japan/);

    const rendered = renderPilotSummaryMarkdown({
      model: "gpt-5.3-spark",
      parallel: 4,
      rows: [
        {
          target: sampleTarget,
          success: true,
          outFile: join(outDir, "7-JPN-org-gov-jpn-dst-37401071-ine.md"),
          logFile: join(outDir, "7-JPN-org-gov-jpn-dst-37401071-ine.log"),
        },
      ],
    });
    assert.match(rendered, /Success: 1/);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});
