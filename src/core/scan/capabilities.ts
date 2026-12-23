import type { ScanFinding } from "./types";
import {
  BROAD_DELETE_LABELS,
  PERSISTENCE_LABELS,
  SECURITY_OFF_LABEL,
  SUDO_LABEL,
} from "./warning-patterns";

/**
 * What a skill does, as the automatic check finds it in a version's files. The first seven are the blocking rules S-H1 to S-H7, so a listed version never
 * has them; the rest are labels, in the order skill pages list them. Ids are part of the public API.
 */
export const CAPABILITIES = [
  "downloads_and_runs",
  "decodes_and_runs",
  "sends_credentials",
  "remote_shell",
  "executables",
  "inline_commands",
  "known_malicious",
  "browser_login",
  "credential_files",
  "uploads_files",
  "other_app_data",
  "agent_settings",
  "web_code",
  "remote_instructions",
  "hidden_text",
  "injection_phrases",
  "persistence",
  "broad_delete",
  "disables_security",
  "admin_rights",
  "unofficial_packages",
  "obfuscated_code",
  "vendor_installer",
  "cdn_code_unpinned",
  "cdn_code_pinned",
  "browser_control",
  "network",
  "api_keys",
  "runs_scripts",
  "installs_packages",
  "allowed_tools",
] as const;

export type CapabilityId = (typeof CAPABILITIES)[number];

export interface CapabilityEvidence {
  /** Relative to the skill folder; absent for what the folder as a whole shows. */
  file?: string;
  /** 1-based. */
  line?: number;
  /** The line, sanitized: for curators only, never on public pages or in the API. */
  excerpt: string;
}

export interface DetectedCapability {
  id: CapabilityId;
  /** Hosts, runtimes, variable names, files or tools it concerns, first seen first. */
  values: string[];
  /** Where it was found, in report order. */
  evidence: CapabilityEvidence[];
}

/** At most this many values and evidence lines are kept per capability. */
export const MAX_CAPABILITY_VALUES = 10;
export const MAX_CAPABILITY_EVIDENCE = 5;

/**
 * Scan rules whose findings are evidence of a capability. S-M4 covers four capabilities, told
 * apart by the label its messages start with. S-H8 (size), S-M8 (a large file) and S-CAP are not
 * about what a skill does.
 */
const FROM_RULES: readonly { rule: string; id: CapabilityId; labels?: readonly string[] }[] = [
  { rule: "S-H1", id: "downloads_and_runs" },
  { rule: "S-H2", id: "decodes_and_runs" },
  { rule: "S-H3", id: "sends_credentials" },
  { rule: "S-H4", id: "remote_shell" },
  { rule: "S-H5", id: "executables" },
  { rule: "S-H6", id: "inline_commands" },
  { rule: "S-H7", id: "known_malicious" },
  { rule: "S-M1", id: "remote_instructions" },
  { rule: "S-M2", id: "injection_phrases" },
  { rule: "S-M3", id: "hidden_text" },
  { rule: "S-M4", id: "persistence", labels: PERSISTENCE_LABELS },
  { rule: "S-M4", id: "broad_delete", labels: BROAD_DELETE_LABELS },
  { rule: "S-M4", id: "disables_security", labels: [SECURITY_OFF_LABEL] },
  { rule: "S-M4", id: "admin_rights", labels: [SUDO_LABEL] },
  { rule: "S-M5", id: "unofficial_packages" },
  { rule: "S-M6", id: "network" },
  { rule: "S-M7", id: "obfuscated_code" },
  { rule: "S-M9", id: "vendor_installer" },
  { rule: "S-I1", id: "runs_scripts" },
  { rule: "S-I2", id: "network" },
  { rule: "S-I3", id: "api_keys" },
  { rule: "S-I4", id: "allowed_tools" },
];

/** The scan rules each capability comes from; capabilities found by reading files have none. */
export const CAPABILITY_RULES: Readonly<Record<CapabilityId, readonly string[]>> = (() => {
  const rules = {} as Record<CapabilityId, readonly string[]>;
  for (const id of CAPABILITIES) {
    rules[id] = [
      ...new Set(FROM_RULES.filter((entry) => entry.id === id).map((entry) => entry.rule)),
    ];
  }
  return Object.freeze(rules);
})();

/** Rule to capability, with S-M4's labels, so the database maps findings the same way. */
export const CAPABILITY_FINDING_MAP: readonly {
  rule: string;
  id: CapabilityId;
  labels?: readonly string[];
}[] = FROM_RULES;

/** The capability a scan finding is evidence of, or null. */
export function capabilityOfFinding(
  finding: Pick<ScanFinding, "rule" | "message">,
): CapabilityId | null {
  for (const entry of FROM_RULES) {
    if (entry.rule !== finding.rule) continue;
    if (!entry.labels || entry.labels.some((label) => finding.message.startsWith(`${label}:`))) {
      return entry.id;
    }
  }
  return null;
}

const SCRIPTS = /^Contains scripts: (.+)\.$/;
const NAMES = /^Needs API keys or environment variables: (.+)\.$/;
const TOOLS = /^Declares allowed-tools: "(.*)"$/;
const INSTALLER = /^Runs the official (.+?) installer from (.+?) \(/;
const SOURCE_HOST = /^[^:(]*\(([^()\s]+)\): /;

/** What the finding's message names, for the capabilities that list values. */
function valuesOf(id: CapabilityId, message: string): string[] {
  switch (id) {
    case "runs_scripts": {
      const listed = SCRIPTS.exec(message)?.[1];
      return listed ? listed.split(", ").map((item) => item.replace(/ \(\d+\)$/, "")) : [];
    }
    case "api_keys": {
      const listed = NAMES.exec(message)?.[1];
      return listed ? listed.replace(/ and \d+ more$/, "").split(", ") : [];
    }
    case "allowed_tools": {
      const declared = TOOLS.exec(message)?.[1];
      return declared ? [declared] : [];
    }
    case "vendor_installer": {
      const match = INSTALLER.exec(message);
      return match ? [`${match[1]} (${match[2]})`] : [];
    }
    case "unofficial_packages": {
      const host = SOURCE_HOST.exec(message)?.[1];
      return host ? [host] : [];
    }
    default:
      return [];
  }
}

/** Collects capabilities, keeping the first values and evidence up to the limits. */
export class CapabilitySet {
  private readonly found = new Map<CapabilityId, DetectedCapability>();

  add(id: CapabilityId, values: readonly string[], evidence?: CapabilityEvidence): void {
    let entry = this.found.get(id);
    if (!entry) {
      entry = { id, values: [], evidence: [] };
      this.found.set(id, entry);
    }
    for (const value of values) {
      if (
        value !== "" &&
        !entry.values.includes(value) &&
        entry.values.length < MAX_CAPABILITY_VALUES
      ) {
        entry.values.push(value);
      }
    }
    if (
      evidence &&
      entry.evidence.length < MAX_CAPABILITY_EVIDENCE &&
      !entry.evidence.some((item) => item.file === evidence.file && item.line === evidence.line)
    ) {
      entry.evidence.push(evidence);
    }
  }

  has(id: CapabilityId): boolean {
    return this.found.has(id);
  }

  /** Replaces what was collected for one capability. */
  set(capability: DetectedCapability): void {
    this.found.set(capability.id, capability);
  }

  delete(id: CapabilityId): void {
    this.found.delete(id);
  }

  /** In `CAPABILITIES` order. */
  list(): DetectedCapability[] {
    return CAPABILITIES.flatMap((id) => {
      const entry = this.found.get(id);
      return entry ? [entry] : [];
    });
  }
}

/**
 * The capabilities a scan report's findings show (rules version 2 and earlier, before the check
 * stored capabilities): every mapped finding is evidence, with what its message lists. Network
 * hosts are left out: the old findings only name hosts outside the allowlist.
 */
export function capabilitiesFromFindings(findings: readonly ScanFinding[]): DetectedCapability[] {
  const set = new CapabilitySet();
  for (const finding of findings) {
    const id = capabilityOfFinding(finding);
    if (!id) continue;
    set.add(
      id,
      valuesOf(id, finding.message),
      finding.file === undefined && finding.line === undefined
        ? undefined
        : {
            ...(finding.file !== undefined && { file: finding.file }),
            ...(finding.line !== undefined && { line: finding.line }),
            excerpt: finding.message,
          },
    );
  }
  return set.list();
}

/** A scan report as far as capabilities go. */
export interface CapabilitySource {
  rulesVersion: string;
  findings: readonly ScanFinding[];
  /** Stored from rules version 3 on. */
  capabilities?: readonly DetectedCapability[] | null;
}

/**
 * What a version does: the capabilities its scan stored, or, for reports from before they were
 * stored, the ones its findings show (`detectedFrom: "findings"`).
 */
export function capabilitiesOf(report: CapabilitySource): {
  capabilities: DetectedCapability[];
  detectedFrom: "files" | "findings";
} {
  return report.capabilities
    ? { capabilities: [...report.capabilities], detectedFrom: "files" }
    : { capabilities: capabilitiesFromFindings(report.findings), detectedFrom: "findings" };
}

/**
 * Capabilities `next` has that `previous` did not, in display order; null when the two reports
 * were made by different rules, which cannot be compared.
 */
export function addedCapabilities(
  previous: CapabilitySource,
  next: CapabilitySource,
): CapabilityId[] | null {
  if (previous.rulesVersion !== next.rulesVersion) return null;
  const before = new Set(capabilitiesOf(previous).capabilities.map((item) => item.id));
  return capabilitiesOf(next)
    .capabilities.map((item) => item.id)
    .filter((id) => !before.has(id));
}
