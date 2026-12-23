import type { LocalizedText } from "../i18n";

export const OPERATING_SYSTEMS = ["macos", "linux", "windows"] as const;
export type OperatingSystem = (typeof OPERATING_SYSTEMS)[number];

export const INSTALL_SCOPES = ["user", "project"] as const;
export type InstallScope = (typeof INSTALL_SCOPES)[number];

export const INSTALL_METHODS = [
  "skills-cli",
  "manual-copy",
  "zip-upload",
  "install-prompt",
  "plugin-marketplace",
  "deeplink",
  "mcp",
] as const;
export type InstallMethod = (typeof INSTALL_METHODS)[number];

/**
 * Methods that install one skill, which skill pages offer from Phase 1. Plugin marketplaces, deep
 * links and MCP serve the whole catalog and come in Phase 2.
 */
export const SKILL_INSTALL_METHODS: readonly InstallMethod[] = [
  "skills-cli",
  "manual-copy",
  "zip-upload",
  "install-prompt",
];

/**
 * Methods that put the skill folder into one of the agent's skill directories, so they install at
 * user or project scope; the others, such as uploading a ZIP in the app, have no scope.
 */
export const DIRECTORY_INSTALL_METHODS: readonly InstallMethod[] = [
  "skills-cli",
  "manual-copy",
  "install-prompt",
];

export const AGENT_REGIONS = ["global", "cn"] as const;
export type AgentRegion = (typeof AGENT_REGIONS)[number];

export interface AgentSkillDirectory {
  scope: InstallScope;
  /** `any` applies to every OS that has no OS-specific entry for the same scope. */
  os: OperatingSystem | "any";
  /**
   * `/`-separated. User paths start with `~/` (the home directory, `%USERPROFILE%` on Windows);
   * project paths are relative to the project root.
   */
  path: string;
}

export interface AgentDefinition {
  /** Stable catalog id (kebab-case). */
  id: string;
  name: LocalizedText;
  vendor: string;
  region: AgentRegion;
  /** Ordered by preference: skills are installed into the first entry that matches scope and OS. */
  skillDirectories: AgentSkillDirectory[];
  /** Ways a user can add skills to this agent, in the order they should be offered. */
  installMethods: InstallMethod[];
  /** Agent id for Vercel's `skills` CLI (`npx skills add <source> -a <id>`), or null if unsupported. */
  skillsCliAgentId: string | null;
  docsUrl: string;
  /**
   * True when the skill directories come from a primary source: the vendor's documentation or the
   * `skills` CLI agent table (which installs into exactly these paths).
   */
  verified: boolean;
  notes?: LocalizedText;
}
