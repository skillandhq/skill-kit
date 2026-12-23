import { sha256Hex } from "../hash";
import { TEST_FOLDER_NAMES } from "../skill/discover";
import { checkSkillSize } from "../skill/limits";
import { detectExecutable } from "./binary";
import {
  CapabilitySet,
  capabilitiesFromFindings,
  type DetectedCapability,
  MAX_CAPABILITY_EVIDENCE,
  MAX_CAPABILITY_VALUES,
} from "./capabilities";
import { detectFileCapabilities, readsForCapabilities } from "./capability-detectors";
import {
  allowedToolsHit,
  blocklistHits,
  collectEnvironment,
  domainHits,
  environmentUseAt,
  type Hit,
  hiddenContentHits,
  inlineCommandHits,
  listWithMore,
  type NormalizedBlocklist,
  networkContacts,
  obfuscationHits,
  runPatternRule,
  type TextView,
  usesNetwork,
} from "./checks";
import { aliasedFetchExecHits } from "./fetch-aliases";
import { officialInstallerOfCommand } from "./installers";
import {
  DEFAULT_ALLOWED_DOMAINS,
  DEFAULT_BLOCKLIST,
  SCRIPT_RUNTIMES,
  type ScriptRuntime,
} from "./lists";
import { CRITICAL_PATTERN_RULES } from "./patterns";
import {
  decodeText,
  excerptAt,
  fileNameOf,
  isMarkup,
  joinContinuations,
  lineAt,
  lineStarts,
  normalizeDomain,
  normalizePath,
  sanitizeExcerpt,
  scriptRuntimeOf,
} from "./text";
import type {
  ScanBlocklist,
  ScanFile,
  ScanFinding,
  ScanOptions,
  ScanSeverity,
  StaticScanResult,
  StaticScanStatus,
} from "./types";
import { WARNING_PATTERN_RULES } from "./warning-patterns";

export {
  addedCapabilities,
  CAPABILITIES,
  CAPABILITY_FINDING_MAP,
  CAPABILITY_RULES,
  type CapabilityEvidence,
  type CapabilityId,
  type CapabilitySource,
  capabilitiesFromFindings,
  capabilitiesOf,
  capabilityOfFinding,
  type DetectedCapability,
  MAX_CAPABILITY_EVIDENCE,
  MAX_CAPABILITY_VALUES,
} from "./capabilities";
export { PUBLIC_CDNS } from "./capability-detectors";
export { OFFICIAL_INSTALLERS, type OfficialInstaller, officialInstallerFor } from "./installers";
export {
  DEFAULT_ALLOWED_DOMAINS,
  DEFAULT_BLOCKLIST,
  INLINE_COMMAND_ALLOWLIST,
  SCAN_RULES,
} from "./lists";
export { decodeText as decodeScanText, MAX_SCAN_BYTES } from "./text";
export type {
  ScanBlocklist,
  ScanFile,
  ScanFinding,
  ScanOptions,
  ScanRule,
  ScanSeverity,
  StaticScanResult,
  StaticScanStatus,
} from "./types";

export const SCANNER_NAME = "skill-kit-static";
export const SCAN_RULES_VERSIONS = ["3", "4", "5"] as const;
export type ScanRulesVersion = (typeof SCAN_RULES_VERSIONS)[number];

/** The rules in effect while no activation is recorded, as on a fresh database. */
export const SCAN_RULES_VERSION: ScanRulesVersion = "3";

/** The newest rules, offered for a dry run until a curator activates them; null when none is. */
export const CANDIDATE_SCAN_RULES_VERSION: ScanRulesVersion | null = "5";

/** The scan rules each version changed, for the admin's dry run page. */
export const SCAN_RULES_CHANGES: Readonly<Record<ScanRulesVersion, readonly string[]>> = {
  "3": [],
  "4": ["S-H1"],
  "5": ["S-M6"],
};

export function isScanRulesVersion(value: unknown): value is ScanRulesVersion {
  return (SCAN_RULES_VERSIONS as readonly unknown[]).includes(value);
}

const atLeast = (version: ScanRulesVersion, minimum: ScanRulesVersion) =>
  SCAN_RULES_VERSIONS.indexOf(version) >= SCAN_RULES_VERSIONS.indexOf(minimum);

const MAX_FINDINGS_PER_RULE_AND_FILE = 5;
const MAX_FINDINGS = 300;
const LARGE_TEXT_FILE_BYTES = 1024 * 1024;
const PATTERN_RULES = [...CRITICAL_PATTERN_RULES, ...WARNING_PATTERN_RULES];
const SEVERITY_ORDER: Record<ScanSeverity, number> = { critical: 0, warning: 1, info: 2 };

/**
 * `blocked` when there is a critical finding, `warning` when there is a warning, else `passed`.
 * S-H8 (size) is critical but ignored here: it only blocks packaging, and oversized skills are
 * still listed link-only.
 */
export function scanStatusOf(findings: readonly ScanFinding[]): StaticScanStatus {
  if (findings.some((finding) => finding.severity === "critical" && finding.rule !== "S-H8")) {
    return "blocked";
  }
  return findings.some((finding) => finding.severity === "warning") ? "warning" : "passed";
}

function normalizeBlocklist(blocklist: ScanBlocklist): NormalizedBlocklist {
  const ips = blocklist.ips.map((ip) =>
    ip
      .trim()
      .toLowerCase()
      .replace(/^\[|\]$/g, ""),
  );
  return {
    sha256: new Set(blocklist.sha256.map((hash) => hash.trim().toLowerCase()).filter(Boolean)),
    domains: new Set(blocklist.domains.map(normalizeDomain).filter(Boolean)),
    ipv4: new Set(ips.filter((ip) => ip !== "" && !ip.includes(":"))),
    ipv6: ips.filter((ip) => ip.includes(":")),
  };
}

/** A file inside a test, fixture or example folder, the folders skill discovery skips. */
function inTestFolder(path: string): boolean {
  return path
    .split("/")
    .slice(0, -1)
    .some((segment) => TEST_FOLDER_NAMES.has(segment.toLowerCase()));
}

/** The listed vendor installer an S-H1 hit runs, if every URL it fetches is one (S-M9). */
function installerOf(text: string, hit: Hit) {
  if (hit.start === undefined || hit.end === undefined) return null;
  const lineEnd = text.indexOf("\n", hit.end);
  return officialInstallerOfCommand(
    text.slice(hit.start, hit.end),
    text.slice(hit.end, lineEnd === -1 ? text.length : lineEnd),
  );
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Critical, warning, info; then folder-level findings before files, then file, line and rule. */
function compareFindings(a: ScanFinding, b: ScanFinding): number {
  const severity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
  if (severity !== 0) return severity;
  if (a.file !== b.file) {
    if (a.file === undefined) return -1;
    if (b.file === undefined) return 1;
    return compareText(a.file, b.file);
  }
  return (a.line ?? 0) - (b.line ?? 0) || compareText(a.rule, b.rule);
}

/** Findings in report order: critical, warning, info; folder-level first; then file and line. */
export function sortFindings(findings: readonly ScanFinding[]): ScanFinding[] {
  return [...findings].sort(compareFindings);
}

/**
 * Static security scan of a skill folder. Text rules read the first 2 MB of every
 * text file; size, binary and hash rules look at every file. Findings are capped at 5 per rule
 * and file and 300 in total; an `S-CAP` info finding says how many were left out.
 */
export async function scanSkillFiles(
  files: readonly ScanFile[],
  options: ScanOptions = {},
): Promise<StaticScanResult> {
  const rulesVersion = options.rulesVersion ?? SCAN_RULES_VERSION;
  if (!isScanRulesVersion(rulesVersion)) {
    throw new Error(`Unknown scan rules version "${rulesVersion}".`);
  }
  const aliasedFetches = atLeast(rulesVersion, "4");
  const allowedDomains = options.allowedDomains ?? DEFAULT_ALLOWED_DOMAINS;
  const context = { allowedDomains: new Set(allowedDomains.map(normalizeDomain).filter(Boolean)) };
    const blocklist = normalizeBlocklist(options.blocklist ?? DEFAULT_BLOCKLIST);
  const findings: ScanFinding[] = [];
  let omitted = 0;
  const report = (rule: string, severity: ScanSeverity, file: string, hits: readonly Hit[]) => {
    const lines = new Set<number>();
    for (const hit of [...hits].sort((a, b) => a.line - b.line)) {
      if (lines.has(hit.line)) continue;
      lines.add(hit.line);
      if (lines.size > MAX_FINDINGS_PER_RULE_AND_FILE) omitted++;
      else findings.push({ severity, rule, message: hit.message(), file, line: hit.line });
    }
  };

  const runtimes = new Map<ScriptRuntime, number>();
  const networkFiles: string[] = [];
  const environmentNames = new Set<string>();
  let readsEnvironment = false;
  let totalBytes = 0;
  const detected = new CapabilitySet();
  const scriptFiles: string[] = [];
  const networkHosts = new Set<string>();
  const networkEvidence: DetectedCapability["evidence"] = [];
  const environmentEvidence: DetectedCapability["evidence"] = [];
  const evidenceAt = (path: string, view: TextView, offset: number) => ({
    file: path,
    line: lineAt(view.starts, offset),
    excerpt: excerptAt(view.text, offset, offset + 1),
  });

  for (const file of files) {
    const path = normalizePath(file.path);
    const bytes = file.content;
    totalBytes += bytes.length;
    const executable = detectExecutable(path, bytes);
    if (executable) {
      findings.push({
        severity: "critical",
        rule: "S-H5",
        message: `File is ${executable}; skills must not contain executables or nested archives.`,
        file: path,
      });
    }
    if (blocklist.sha256.size > 0 && blocklist.sha256.has(await sha256Hex(bytes))) {
      findings.push({
        severity: "critical",
        rule: "S-H7",
        message: "File matches a blocklisted SHA-256 hash.",
        file: path,
      });
    }

    const text = decodeText(bytes);
    if (text === null) continue;
    if (bytes.length > LARGE_TEXT_FILE_BYTES) {
      findings.push({
        severity: "warning",
        rule: "S-M8",
        message: `Text file is ${bytes.length.toLocaleString("en-US")} bytes; the limit for one text file is 1 MB.`,
        file: path,
      });
    }

    const view: TextView = {
      text,
      code: joinContinuations(text),
      lower: text.toLowerCase(),
      starts: lineStarts(text),
      context,
    };
    for (const rule of PATTERN_RULES) {
      const hits = runPatternRule(rule, view);
      if (rule.rule !== "S-H1") {
        report(rule.rule, rule.severity, path, hits);
        continue;
      }
      const installers: Hit[] = [];
      const blocked: Hit[] = [];
      for (const hit of hits) {
        const installer = installerOf(text, hit);
        if (!installer) {
          blocked.push(hit);
          continue;
        }
        const { tool, vendor } = installer.installer;
        installers.push({
          line: hit.line,
          message: () =>
            `Runs the official ${tool} installer from ${vendor} (${sanitizeExcerpt(installer.url)}): ${hit.message().replace(/^[^:]*: /, "")}`,
        });
      }
      // A Python exec is never a vendor's install command, so these skip the installer check; on
      // a line both find, version 3's finding is the one kept.
      if (aliasedFetches) blocked.push(...aliasedFetchExecHits(view));
      report("S-H1", "critical", path, blocked);
      report("S-M9", "warning", path, installers);
    }
    report("S-H7", "critical", path, blocklistHits(view, blocklist));
    report("S-M3", "warning", path, hiddenContentHits(view, isMarkup(path)));
    if (fileNameOf(path) === "SKILL.md") {
      report("S-H6", "critical", path, inlineCommandHits(view));
      const allowedTools = allowedToolsHit(text);
      if (allowedTools) report("S-I4", "info", path, [allowedTools]);
    }
    const runtime = scriptRuntimeOf(path, text);
    if (runtime || /\.min\.css$/i.test(path)) {
      report("S-M7", "warning", path, obfuscationHits(view));
    }
    // Labels describe the skill, not the test suites and fixtures it ships.
    const describes = !inTestFolder(path) && readsForCapabilities(path);
    if (runtime) {
      runtimes.set(runtime, (runtimes.get(runtime) ?? 0) + 1);
      if (describes) scriptFiles.push(path);
      // Bundled test suites point at fixtures and placeholder servers, not at real services.
      if (!inTestFolder(path)) {
        report("S-M6", "warning", path, domainHits(view));
      }
      if (usesNetwork(text)) {
        networkFiles.push(path);
        options.onNetworkFile?.(file);
        const contacts = describes ? networkContacts(text) : null;
        if (contacts && contacts.at !== -1) {
          for (const host of contacts.hosts) networkHosts.add(host);
          networkEvidence.push(evidenceAt(path, view, contacts.at));
        }
      }
    }
    if (collectEnvironment(text, environmentNames)) readsEnvironment = true;
    const environmentAt = describes ? environmentUseAt(text) : -1;
    if (environmentAt !== -1) environmentEvidence.push(evidenceAt(path, view, environmentAt));
    if (describes) {
      for (const hit of detectFileCapabilities(path, view)) {
        detected.add(hit.id, hit.values, { file: path, ...hit.evidence });
      }
    }
  }

  for (const issue of checkSkillSize({ fileCount: files.length, totalBytes })) {
    findings.push({ severity: "critical", rule: "S-H8", message: issue.message });
  }
  if (runtimes.size > 0) {
    const counts = SCRIPT_RUNTIMES.filter((runtime) => runtimes.has(runtime)).map(
      (runtime) => `${runtime} (${runtimes.get(runtime)})`,
    );
    findings.push({
      severity: "info",
      rule: "S-I1",
      message: `Contains scripts: ${counts.join(", ")}.`,
    });
  }
  if (networkFiles.length > 0) {
    const listed = listWithMore(
      networkFiles.map((path) => sanitizeExcerpt(path)),
      5,
    );
    findings.push({
      severity: "info",
      rule: "S-I2",
      message: `Scripts use the network: ${listed}.`,
    });
  }
  if (environmentNames.size > 0 || readsEnvironment) {
    const names = [...environmentNames].sort(compareText);
    findings.push({
      severity: "info",
      rule: "S-I3",
      message:
        names.length > 0
          ? `Needs API keys or environment variables: ${listWithMore(names, 10)}.`
          : "Reads environment variables.",
    });
  }

  const status = scanStatusOf(findings);
  findings.sort(compareFindings);
  const capabilities = collectCapabilities(findings, detected, {
    scriptFiles,
    networkHosts: [...networkHosts],
    networkEvidence,
    environmentEvidence,
  });
  const limit = omitted > 0 || findings.length > MAX_FINDINGS ? MAX_FINDINGS - 1 : MAX_FINDINGS;
  if (findings.length > limit) {
    omitted += findings.length - limit;
    findings.length = limit;
  }
  if (omitted > 0) {
    findings.push({
      severity: "info",
      rule: "S-CAP",
      message: `${omitted} more ${omitted === 1 ? "finding was" : "findings were"} omitted (at most ${MAX_FINDINGS_PER_RULE_AND_FILE} per rule and file, ${MAX_FINDINGS} in total).`,
    });
  }
  return {
    status,
    scanner: SCANNER_NAME,
    rulesVersion,
    findings,
    capabilities,
  };
}

/**
 * The capabilities of a scanned folder: those the findings show (before the 300-finding cap),
 * network hosts and the files behind scripts and settings, and what the detectors read in files.
 */
function collectCapabilities(
  findings: readonly ScanFinding[],
  detected: CapabilitySet,
  folder: {
    scriptFiles: readonly string[];
    networkHosts: readonly string[];
    networkEvidence: DetectedCapability["evidence"];
    environmentEvidence: DetectedCapability["evidence"];
  },
): DetectedCapability[] {
  const set = new CapabilitySet();
  for (const capability of capabilitiesFromFindings(findings)) set.set(capability);
  // S-I2 counts any URL, XML namespaces included; the capability needs a real contact.
  set.delete("network");
  if (folder.networkEvidence.length > 0) {
    set.set({
      id: "network",
      values: folder.networkHosts.slice(0, MAX_CAPABILITY_VALUES),
      evidence: folder.networkEvidence.slice(0, MAX_CAPABILITY_EVIDENCE),
    });
  }
  if (set.has("runs_scripts")) {
    for (const file of folder.scriptFiles) set.add("runs_scripts", [], { file, excerpt: "" });
  }
  if (set.has("api_keys")) {
    for (const evidence of folder.environmentEvidence) set.add("api_keys", [], evidence);
  }
  for (const capability of detected.list()) {
    for (const evidence of capability.evidence) set.add(capability.id, capability.values, evidence);
    if (capability.evidence.length === 0) set.add(capability.id, capability.values);
  }
  return set.list();
}
