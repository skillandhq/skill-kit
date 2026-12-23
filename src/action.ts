import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import {
  type CheckSummary,
  checkPath,
  type FailOnLevel,
  formatCheckSarif,
  formatCheckText,
  shouldFail,
} from "./commands/check";

declare const __SKILL_KIT_VERSION__: string | undefined;
const VERSION = typeof __SKILL_KIT_VERSION__ === "string" ? __SKILL_KIT_VERSION__ : "0.1.0";

function escapeCommand(value: string): string {
  return value.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
}

function setOutput(name: string, value: string): void {
  const file = process.env.GITHUB_OUTPUT;
  if (!file) return;
  appendFileSync(file, `${name}=${value}\n`, "utf8");
}

function writeSummary(summary: CheckSummary): void {
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (!file) return;

  const badge =
    summary.verdict === "passed"
      ? "✅ Passed"
      : summary.verdict === "warning"
        ? "⚠️ Warning"
        : "❌ Blocked";

  const rows = summary.skills.map((s) => {
    const crit =
      s.parsed.errors.length + s.scan.findings.filter((f) => f.severity === "critical").length;
    const warn =
      s.parsed.warnings.length +
      s.claudeIssues.length +
      s.scan.findings.filter((f) => f.severity === "warning").length;
    const caps =
      s.scan.capabilities.length > 0
        ? s.scan.capabilities.map((c) => `\`${c.id}\``).join(", ")
        : "none";
    const icon = s.verdict === "passed" ? "✅" : s.verdict === "warning" ? "⚠️" : "❌";
    return `| ${icon} \`${s.folderName}\` | ${s.fileCount} | ${crit} | ${warn} | ${caps} |`;
  });

  const md = [
    `## Skilland Skill Kit — ${badge}`,
    "",
    `Checked **${summary.totalSkills}** skill(s): **${summary.passedSkills}** passed, **${summary.warningSkills}** with warnings, **${summary.blockedSkills}** blocked.`,
    "",
    "| Skill | Files | Critical / Errors | Warnings | Detected Capabilities |",
    "| --- | ---: | ---: | ---: | --- |",
    ...rows,
    "",
    "_Scanned offline with [skillandhq/skill-kit](https://github.com/skillandhq/skill-kit) · Also available in-browser at [skilland.app/tools](https://skilland.app/tools)._",
    "",
  ].join("\n");

  appendFileSync(file, md, "utf8");
}

function emitAnnotations(summary: CheckSummary, cwd: string): void {
  for (const skill of summary.skills) {
    const fileOf = (rel?: string) =>
      relative(cwd, join(skill.skillDir, rel ?? "SKILL.md")).replaceAll("\\", "/") || "SKILL.md";

    for (const err of skill.parsed.errors) {
      process.stdout.write(
        `::error file=${fileOf("SKILL.md")},title=SPEC/${err.code}::${escapeCommand(err.message)}\n`,
      );
    }
    for (const warn of skill.parsed.warnings) {
      process.stdout.write(
        `::warning file=${fileOf("SKILL.md")},title=SPEC/${warn.code}::${escapeCommand(warn.message)}\n`,
      );
    }
    for (const finding of skill.scan.findings) {
      if (finding.severity === "info") continue;
      const level = finding.severity === "critical" ? "error" : "warning";
      const linePart = finding.line ? `,line=${finding.line}` : "";
      process.stdout.write(
        `::${level} file=${fileOf(finding.file)}${linePart},title=${finding.rule}::${escapeCommand(finding.message)}\n`,
      );
    }
  }
}

async function main(): Promise<void> {
  const target = (process.env.INPUT_PATH || ".").trim() || ".";
  const failOnRaw = (process.env["INPUT_FAIL-ON"] || "critical").trim().toLowerCase();
  const failOn: FailOnLevel =
    failOnRaw === "warning" || failOnRaw === "none" ? failOnRaw : "critical";
  const allowDomains = (process.env["INPUT_ALLOW-DOMAINS"] || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const sarifFile = (process.env["INPUT_SARIF-FILE"] || "").trim();

  const summary = await checkPath(target, { allowDomains });
  process.stdout.write(`${formatCheckText(summary)}\n`);
  emitAnnotations(summary, process.cwd());
  writeSummary(summary);

  setOutput("verdict", summary.verdict);
  setOutput("skills-checked", String(summary.totalSkills));
  setOutput("critical-count", String(summary.criticalCount));
  setOutput("warning-count", String(summary.warningCount));

  if (sarifFile) {
    const absSarif = resolve(sarifFile);
    mkdirSync(dirname(absSarif), { recursive: true });
    writeFileSync(absSarif, `${JSON.stringify(formatCheckSarif(summary, VERSION), null, 2)}\n`, "utf8");
    setOutput("sarif-file", absSarif);
    process.stdout.write(`Wrote SARIF 2.1.0 report to ${absSarif}\n`);
  }

  if (shouldFail(summary, failOn)) {
    process.stderr.write(
      `Skill check failed (verdict=${summary.verdict}, fail-on=${failOn}, critical=${summary.criticalCount}, warning=${summary.warningCount}).\n`,
    );
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`::error::${escapeCommand(message)}\n`);
  process.exitCode = 1;
});
