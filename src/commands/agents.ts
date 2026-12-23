import {
  AGENT_REGISTRY,
  type AgentDefinition,
  type AgentRegion,
  type OperatingSystem,
  resolveSkillDirectory,
} from "../core/agents";

export function listAgents(region?: AgentRegion): readonly AgentDefinition[] {
  if (!region) return AGENT_REGISTRY;
  return AGENT_REGISTRY.filter((a) => a.region === region);
}

export function formatAgentsTable(
  agents: readonly AgentDefinition[],
  os: OperatingSystem = "macos",
): string {
  const rows = agents.map((agent) => {
    const userDir = resolveSkillDirectory(agent, "user", os) ?? "(upload ZIP)";
    const projDir = resolveSkillDirectory(agent, "project", os) ?? "—";
    return {
      id: agent.id,
      name: agent.name.en,
      region: agent.region,
      userDir,
      projDir,
      docs: agent.docsUrl,
    };
  });

  const wId = Math.max(2, ...rows.map((r) => r.id.length));
  const wName = Math.max(5, ...rows.map((r) => r.name.length));
  const wReg = 6;
  const wUser = Math.max(14, ...rows.map((r) => r.userDir.length));
  const wProj = Math.max(17, ...rows.map((r) => r.projDir.length));

  const pad = (s: string, n: number) => s.padEnd(n, " ");
  const header = `${pad("ID", wId)}  ${pad("AGENT", wName)}  ${pad("REGION", wReg)}  ${pad("USER SKILL DIR", wUser)}  ${pad("PROJECT SKILL DIR", wProj)}`;
  const sep = "-".repeat(header.length);
  const body = rows.map(
    (r) =>
      `${pad(r.id, wId)}  ${pad(r.name, wName)}  ${pad(r.region, wReg)}  ${pad(r.userDir, wUser)}  ${pad(r.projDir, wProj)}`,
  );

  return [
    header,
    sep,
    ...body,
    "",
    `Total: ${rows.length} verified AI agents (OS paths shown for ${os}).`,
    "Interactive agent guides & install commands: https://skilland.app/agents",
  ].join("\n");
}
