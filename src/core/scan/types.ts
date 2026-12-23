import type { DetectedCapability } from "./capabilities";

export type ScanSeverity = "critical" | "warning" | "info";

export interface ScanFile {
  /** Relative to the skill folder, `/`-separated. */
  path: string;
  content: Uint8Array;
}

/** Same shape as the findings stored in `skill_versions.scan_report`. */
export interface ScanFinding {
  severity: ScanSeverity;
  /** Rule id, for example `S-H1`. */
  rule: string;
  message: string;
  file?: string;
  /** 1-based. */
  line?: number;
}

export type StaticScanStatus = "passed" | "warning" | "blocked";

export interface StaticScanResult {
  status: StaticScanStatus;
  scanner: string;
  rulesVersion: string;
  findings: ScanFinding[];
  /** What the skill does, in `CAPABILITIES` order (rules version 3 on). */
  capabilities: DetectedCapability[];
}

export interface ScanBlocklist {
  /** Hex SHA-256 of whole files. */
  sha256: readonly string[];
  /** Subdomains of a listed domain match too. */
  domains: readonly string[];
  ips: readonly string[];
}

export interface ScanOptions {
  blocklist?: ScanBlocklist;
  /** Hosts that scripts may contact without an S-M6 warning; subdomains are included. */
  allowedDomains?: readonly string[];
  /**
   * The rules to scan with (`SCAN_RULES_VERSIONS`): the active ones, or a candidate's for a dry
   * run. `SCAN_RULES_VERSION` by default.
   */
  rulesVersion?: string;
  /** Reports the source file of each S-I2 match before display truncation. */
  onNetworkFile?: (file: ScanFile) => void;
}

export interface ScanRule {
  id: string;
  severity: ScanSeverity;
  title: string;
}
