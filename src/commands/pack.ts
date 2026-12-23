import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { scanSkillFiles } from "../core/scan";
import {
  checkSkillSize,
  type ClaudeUploadIssue,
  claudeUploadIssues,
  parseSkillMd,
  privateFileAllowed,
  privateFileIgnored,
} from "../core/skill";
import { createDeterministicZip, isValidFolderName, type ZipInputFile } from "../core/zip";

export type ExclusionReason = "hidden" | "local" | "archive" | "unsupported";

export interface ExcludedEntry {
  path: string;
  reason: ExclusionReason;
}

export interface PackOptions {
  skillDir: string;
  outputPath?: string;
  allowUnsafe?: boolean;
  allowDomains?: readonly string[];
}

export interface PackSummary {
  rootFolder: string;
  outputPath: string;
  sha256: string;
  zipBytes: number;
  includedFiles: number;
  excluded: ExcludedEntry[];
  warnings: string[];
  claudeIssues: ClaudeUploadIssue[];
}

const ARCHIVE_EXT = /\.(?:zip|tar|tgz|gz|bz2|xz|rar|7z|jar|zst)$/i;
const LOCAL_SECRET_OR_LOCK =
  /^(?:(?:secrets?|credentials?|service[-_]?account|settings\.local|config\.local)(?:[._-].*)?|id_(?:rsa|ed25519)|.*\.(?:key|pem|p12|pfx|log|bak|lock)|(?:package-lock|npm-shrinkwrap)\.json|pnpm-lock\.yaml|yarn\.lock)$/i;
const LOCAL_DIRS = new Set([
  "node_modules",
  "__pycache__",
  "venv",
  ".venv",
  "__macosx",
  "__pypackages__",
]);

function exclusionReason(relPath: string): ExclusionReason | undefined {
  const parts = relPath.split("/");
  const name = parts.at(-1) ?? "";
  if (parts.some((p) => p.startsWith("."))) return "hidden";
  if (
    privateFileIgnored(relPath) ||
    parts.some((p) => LOCAL_DIRS.has(p.toLowerCase())) ||
    LOCAL_SECRET_OR_LOCK.test(name)
  ) {
    return "local";
  }
  if (ARCHIVE_EXT.test(name)) return "archive";
  if (!privateFileAllowed(relPath)) return "unsupported";
  return undefined;
}

export async function packSkill(options: PackOptions): Promise<PackSummary> {
  const absDir = resolve(options.skillDir);
  if (!statSync(absDir).isDirectory()) {
    throw new Error(`Expected a skill directory, got: ${options.skillDir}`);
  }

  const included: ZipInputFile[] = [];
  const excluded: ExcludedEntry[] = [];

  const collect = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const full = join(dir, entry.name);
      const rel = relative(absDir, full).replaceAll("\\", "/");
      if (entry.isDirectory()) {
        if (entry.name.startsWith(".") || LOCAL_DIRS.has(entry.name.toLowerCase())) {
          excluded.push({
            path: `${rel}/`,
            reason: entry.name.startsWith(".") ? "hidden" : "local",
          });
          continue;
        }
        collect(full);
      } else if (entry.isFile()) {
        const reason = exclusionReason(rel);
        if (reason) {
          excluded.push({ path: rel, reason });
          continue;
        }
        const buf = readFileSync(full);
        const mode = statSync(full).mode;
        included.push({
          path: rel,
          content: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength),
          executable: (mode & 0o111) !== 0 && /\.(?:sh|bash|py)$/i.test(entry.name),
        });
      }
    }
  };
  collect(absDir);

  const skillMdFile = included.find((f) => f.path === "SKILL.md");
  if (!skillMdFile) {
    throw new Error(`No SKILL.md found at the root of ${absDir}.`);
  }

  const skillMdText = new TextDecoder("utf-8").decode(skillMdFile.content);
  const folderName = basename(absDir);
  const parsed = parseSkillMd(skillMdText, { folderName });
  if (!parsed.valid) {
    const msgs = parsed.errors.map((e) => `${e.code}: ${e.message}`).join("; ");
    throw new Error(`SKILL.md failed validation: ${msgs}`);
  }

  const rootFolder = parsed.frontmatter?.name || folderName;
  if (!isValidFolderName(rootFolder)) {
    throw new Error(`Invalid root folder name for ZIP: "${rootFolder}".`);
  }

  const totalBytes = included.reduce((sum, f) => sum + f.content.byteLength, 0);
  const sizeIssues = checkSkillSize({ fileCount: included.length, totalBytes });
  if (sizeIssues.length > 0) {
    throw new Error(sizeIssues.map((i) => i.message).join("; "));
  }

  const scan = await scanSkillFiles(
    included.map((f) => ({ path: f.path, content: f.content })),
    options.allowDomains && options.allowDomains.length > 0
      ? { allowedDomains: options.allowDomains }
      : {},
  );
  if (scan.status === "blocked" && !options.allowUnsafe) {
    const crit = scan.findings
      .filter((f) => f.severity === "critical")
      .map((f) => `[${f.rule}] ${f.file ?? "SKILL.md"}: ${f.message}`)
      .join("\n  ");
    throw new Error(
      `Blocked by security scan (use --allow-unsafe to force):\n  ${crit}`,
    );
  }

  const zipBytes = createDeterministicZip(rootFolder, included);
  const sha256 = createHash("sha256").update(zipBytes).digest("hex");
  const outputPath = resolve(options.outputPath ?? `${rootFolder}.zip`);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, zipBytes);

  const warnings = [
    ...parsed.warnings.map((w) => `[SPEC/${w.code}] ${w.message}`),
    ...scan.findings
      .filter((f) => f.severity === "warning")
      .map((f) => `[${f.rule}] ${f.file ?? "SKILL.md"}${f.line ? `:${f.line}` : ""}: ${f.message}`),
  ];

  return {
    rootFolder,
    outputPath,
    sha256,
    zipBytes: zipBytes.byteLength,
    includedFiles: included.length,
    excluded,
    warnings,
    claudeIssues: parsed.rawFrontmatter ? claudeUploadIssues(parsed.rawFrontmatter) : [],
  };
}
