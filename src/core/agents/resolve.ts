import type { AgentDefinition, InstallScope, OperatingSystem } from "./types";

/** Skill directories for a scope and OS, most preferred first. OS-specific entries win over `any`. */
export function listSkillDirectories(
  agent: AgentDefinition,
  scope: InstallScope,
  os: OperatingSystem,
): string[] {
  const forScope = agent.skillDirectories.filter((entry) => entry.scope === scope);
  const specific = forScope.filter((entry) => entry.os === os);
  const source = specific.length > 0 ? specific : forScope.filter((entry) => entry.os === "any");
  return source.map((entry) => entry.path);
}

/** The directory skills are installed into, or null when the agent has none for this scope. */
export function resolveSkillDirectory(
  agent: AgentDefinition,
  scope: InstallScope,
  os: OperatingSystem,
): string | null {
  return listSkillDirectories(agent, scope, os)[0] ?? null;
}
