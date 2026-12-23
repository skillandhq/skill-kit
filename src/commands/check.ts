import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { computeSkillContentHash } from "../core/hash";
import {
  DEFAULT_ALLOWED_DOMAINS,
  SCAN_RULES,
  type ScanFile,
  type StaticScanResult,
  scanSkillFiles,
} from "../core/scan";
import {
  type ClaudeUploadIssue,
  claudeUploadIssues,
  type ParsedSkill,
  parseSkillMd,
} from "../core/skill";

export type CheckVerdict = "passed" | "warning" | "blocked";
export type FailOnLevel = "critical" | "warning" | "none";

export interface SkillCheckReport {
  skillDir: string;
  folderName: string;
  contentHash: string;
  fileCount: number;
  totalBytes: number;
  bodyLines: number;
  parsed: ParsedSkill;
  claudeIssues: ClaudeUploadIssue[];
  scan: StaticScanResult;
  verdict: CheckVerdict;
}

export interface CheckSummary {
  skills: SkillCheckReport[];
  verdict: CheckVerdict;
  totalSkills: number;
  passedSkills: number;
  warningSkills: number;
  blockedSkills: number;
  criticalCount: number;
  warningCount: number;
}

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "__pycache__",
  "__pypackages__",
  ".venv",
  "venv",
  "dist",
  ".next",
  ".turbo",
]);

function walkFiles(rootDir: string, currentDir = rootDir, out: ScanFile[] = []): ScanFile[] {
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const full = join(currentDir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      walkFiles(rootDir, full, out);
    } else if (entry.isFile()) {
      if (entry.name === ".DS_Store" || entry.name === "Thumbs.db") continue;
      const rel = relative(rootDir, full).replaceAll("\\", "/");
      const buf = readFileSync(full);
      out.push({ path: rel, content: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) });
    }
  }
  return out;
}

/** Discovers one or more skill directories starting from a file, skill folder, or repo root. */
export function discoverSkillDirs(targetPath: string): string[] {
  const abs = resolve(targetPath);
  const st = statSync(abs);
  if (st.isFile()) {
    if (basename(abs).toLowerCase() !== "skill.md") {
      throw new Error(`Expected a directory or SKILL.md file, got: ${targetPath}`);
    }
    return [dirname(abs)];
  }
  if (!st.isDirectory()) {
    throw new Error(`Path is neither a file nor a directory: ${targetPath}`);
  }

  const found: string[] = [];
  const visit = (dir: string, depth: number) => {
    if (depth > 8) return;
    const entries = readdirSync(dir, { withFileTypes: true });
    const hasSkillMd = entries.some((e) => e.isFile() && e.name === "SKILL.md");
    if (hasSkillMd) {
      found.push(dir);
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      visit(join(dir, entry.name), depth + 1);
    }
  };
  visit(abs, 0);
  found.sort();
  return found;
}

export async function checkSkillDir(
  skillDir: string,
  options: { allowDomains?: readonly string[] } = {},
): Promise<SkillCheckReport> {
  const abs = resolve(skillDir);
  const files = walkFiles(abs);
  const skillMdFile = files.find((f) => f.path === "SKILL.md");
  if (!skillMdFile) {
    throw new Error(`Missing SKILL.md in ${abs}`);
  }
  const skillMdText = new TextDecoder("utf-8").decode(skillMdFile.content);
  const folderName = basename(abs);
  const parsed = parseSkillMd(skillMdText, { folderName });
  const claudeIssues = parsed.rawFrontmatter ? claudeUploadIssues(parsed.rawFrontmatter) : [];
  const allowedDomains =
    options.allowDomains && options.allowDomains.length > 0
      ? [...DEFAULT_ALLOWED_DOMAINS, ...options.allowDomains]
      : undefined;
  const scan = await scanSkillFiles(files, { allowedDomains });
  const contentHash = await computeSkillContentHash(files);
  const totalBytes = files.reduce((sum, f) => sum + f.content.byteLength, 0);
  const bodyLines = parsed.body ? parsed.body.split("\n").length : 0;

  const hasSpecErrors = !parsed.valid;
  const hasSpecWarnings = parsed.warnings.length > 0 || claudeIssues.length > 0;
  let verdict: CheckVerdict = "passed";
  if (hasSpecErrors || scan.status === "blocked") {
    verdict = "blocked";
  } else if (hasSpecWarnings || scan.status === "warning") {
    verdict = "warning";
  }

  return {
    skillDir: abs,
    folderName,
    contentHash,
    fileCount: files.length,
    totalBytes,
    bodyLines,
    parsed,
    claudeIssues,
    scan,
    verdict,
  };
}

export async function checkPath(
  targetPath: string,
  options: { allowDomains?: readonly string[] } = {},
): Promise<CheckSummary> {
  const dirs = discoverSkillDirs(targetPath);
  if (dirs.length === 0) {
    throw new Error(`No SKILL.md files found under: ${targetPath}`);
  }
  const skills: SkillCheckReport[] = [];
  for (const dir of dirs) {
    skills.push(await checkSkillDir(dir, options));
  }
  let passedSkills = 0;
  let warningSkills = 0;
  let blockedSkills = 0;
  let criticalCount = 0;
  let warningCount = 0;
  for (const s of skills) {
    if (s.verdict === "passed") passedSkills++;
    else if (s.verdict === "warning") warningSkills++;
    else blockedSkills++;
    criticalCount +=
      s.parsed.errors.length + s.scan.findings.filter((f) => f.severity === "critical").length;
    warningCount +=
      s.parsed.warnings.length +
      s.claudeIssues.length +
      s.scan.findings.filter((f) => f.severity === "warning").length;
  }
  const verdict: CheckVerdict =
    blockedSkills > 0 ? "blocked" : warningSkills > 0 ? "warning" : "passed";
  return {
    skills,
    verdict,
    totalSkills: skills.length,
    passedSkills,
    warningSkills,
    blockedSkills,
    criticalCount,
    warningCount,
  };
}

export function shouldFail(summary: CheckSummary, failOn: FailOnLevel): boolean {
  if (failOn === "none") return false;
  if (failOn === "warning") return summary.criticalCount > 0 || summary.warningCount > 0;
  return summary.criticalCount > 0;
}

const CLAUDE_ISSUE_LABEL: Record<ClaudeUploadIssue, string> = {
  name_reserved: 'Claude upload: skill name contains a reserved word ("claude" or "anthropic").',
  name_invalid: "Claude upload: skill name must be lowercase letters, numbers, and hyphens (<= 64 chars).",
  description_too_long: "Claude upload: description exceeds Claude's 200-character upload limit.",
};

export function formatCheckText(summary: CheckSummary, cwd = process.cwd()): string {
  const lines: string[] = [];
  for (const skill of summary.skills) {
    const relDir = relative(cwd, skill.skillDir).replaceAll("\\", "/") || ".";
    const tag =
      skill.verdict === "passed"
        ? "[PASS]"
        : skill.verdict === "warning"
          ? "[WARN]"
          : "[FAIL]";
    lines.push(
      `${tag} ${skill.folderName} (${relDir}) — ${skill.fileCount} file(s), sha256:${skill.contentHash.slice(0, 12)}`,
    );

    for (const err of skill.parsed.errors) {
      lines.push(`  ERROR  [SPEC/${err.code}] SKILL.md: ${err.message}`);
    }
    for (const warn of skill.parsed.warnings) {
      lines.push(`  WARN   [SPEC/${warn.code}] SKILL.md: ${warn.message}`);
    }
    for (const issue of skill.claudeIssues) {
      lines.push(`  WARN   [CLAUDE/${issue}] SKILL.md: ${CLAUDE_ISSUE_LABEL[issue]}`);
    }
    for (const finding of skill.scan.findings) {
      if (finding.severity === "info") continue;
      const sev = finding.severity === "critical" ? "CRIT  " : "WARN  ";
      const loc = finding.file
        ? finding.line
          ? `${finding.file}:${finding.line}`
          : finding.file
        : "SKILL.md";
      lines.push(`  ${sev} [${finding.rule}] ${loc}: ${finding.message}`);
    }
    if (skill.scan.capabilities.length > 0) {
      const caps = skill.scan.capabilities
        .map((c) => (c.values.length > 0 ? `${c.id}(${c.values.slice(0, 4).join(", ")})` : c.id))
        .join(", ");
      lines.push(`  CAPS   ${caps}`);
    }
  }
  lines.push("");
  lines.push(
    `Summary: ${summary.totalSkills} skill(s) checked — ${summary.passedSkills} passed, ${summary.warningSkills} warning(s), ${summary.blockedSkills} failed (${summary.criticalCount} critical/error, ${summary.warningCount} warning).`,
  );
  lines.push("Browser offline version: https://skilland.app/tools/skill-validator");
  return lines.join("\n");
}

export function formatCheckSarif(
  summary: CheckSummary,
  version: string,
  cwd = process.cwd(),
): object {
  const rules = [
    ...SCAN_RULES.map((r) => ({
      id: r.id,
      name: r.id,
      shortDescription: { text: r.title },
      defaultConfiguration: {
        level: r.severity === "critical" ? "error" : r.severity === "warning" ? "warning" : "note",
      },
    })),
    {
      id: "SPEC",
      name: "SPEC",
      shortDescription: { text: "SKILL.md specification validation" },
      defaultConfiguration: { level: "error" },
    },
    {
      id: "CLAUDE",
      name: "CLAUDE",
      shortDescription: { text: "Claude web/desktop upload compatibility" },
      defaultConfiguration: { level: "warning" },
    },
  ];

  const results: object[] = [];
  for (const skill of summary.skills) {
    const uriOf = (file?: string) => {
      const full = join(skill.skillDir, file ?? "SKILL.md");
      return relative(cwd, full).replaceAll("\\", "/") || "SKILL.md";
    };

    for (const err of skill.parsed.errors) {
      results.push({
        ruleId: "SPEC",
        level: "error",
        message: { text: `[${err.code}] ${err.message}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }],
      });
    }
    for (const warn of skill.parsed.warnings) {
      results.push({
        ruleId: "SPEC",
        level: "warning",
        message: { text: `[${warn.code}] ${warn.message}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }],
      });
    }
    for (const issue of skill.claudeIssues) {
      results.push({
        ruleId: "CLAUDE",
        level: "warning",
        message: { text: CLAUDE_ISSUE_LABEL[issue] },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }],
      });
    }
    for (const f of skill.scan.findings) {
      if (f.severity === "info") continue;
      results.push({
        ruleId: f.rule,
        level: f.severity === "critical" ? "error" : "warning",
        message: { text: f.message },
        locations: [
          {
            physicalLocation: {
              artifactLocation: { uri: uriOf(f.file) },
              ...(f.line ? { region: { startLine: f.line } } : {}),
            },
          },
        ],
      });
    }
  }

  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "skilland-skill-kit",
            version,
            informationUri: "https://github.com/skillandhq/skill-kit",
            rules,
          },
        },
        results,
      },
    ],
  };
}
