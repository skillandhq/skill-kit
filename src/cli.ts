import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { formatAgentsTable, listAgents } from "./commands/agents";
import {
  checkPath,
  type FailOnLevel,
  formatCheckSarif,
  formatCheckText,
  shouldFail,
} from "./commands/check";
import { initSkill, isTemplateId } from "./commands/init";
import { packSkill } from "./commands/pack";
import type { AgentRegion, OperatingSystem } from "./core/agents";
import { TEMPLATE_IDS } from "./templates";

declare const __SKILL_KIT_VERSION__: string | undefined;
const VERSION = typeof __SKILL_KIT_VERSION__ === "string" ? __SKILL_KIT_VERSION__ : "0.1.0";

const HELP = `skill-kit v${VERSION} — Open-source CLI, security scanner & packager for AI Agent Skills (SKILL.md)

Usage:
  skill-kit check [path] [options]    Validate SKILL.md spec, Claude upload limits & security scan
  skill-kit init [dir] [options]      Scaffold a compliant SKILL.md from built-in templates
  skill-kit pack <dir> [options]      Clean, scan, and package a skill into a deterministic ZIP
  skill-kit agents [options]          List verified AI Agent skill directories (global & China)

Check options:
  --format <text|json|sarif>          Output format (default: text)
  --output, -o <file>                 Write report output to a file (useful for SARIF)
  --fail-on <critical|warning|none>   Exit code 1 threshold (default: critical)
  --allow-domain <host>               Allow an extra domain in scripts (repeatable or comma-separated)

Init options:
  --template, -t <id>                 Template: ${TEMPLATE_IDS.join(" | ")} (default: weekly)
  --lang <en|zh>                      Template language (default: en)
  --name <slug>                       Skill folder / frontmatter name
  --title <text>                      Skill heading title
  --description <text>                Trigger description in frontmatter
  --force                             Overwrite an existing SKILL.md

Pack options:
  --output, -o <file.zip>             Output ZIP path (default: <skill-name>.zip)
  --allow-domain <host>               Allow an extra domain during pre-pack security scan
  --allow-unsafe                      Force packaging even if critical security findings exist

Agents options:
  --region <global|cn>                Filter by region
  --os <macos|linux|windows>          Format paths for OS (default: macos)
  --json                              Output full agent registry as JSON

Global options:
  -h, --help                          Show this help message
  -v, --version                       Print version

Browser offline tools (no install): https://skilland.app/tools
`;

function takeValue(args: string[], i: number, flag: string): [string, number] {
  const val = args[i + 1];
  if (val === undefined || val.startsWith("-")) {
    throw new Error(`Missing value for ${flag}`);
  }
  return [val, i + 1];
}

function splitDomains(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function runCli(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
    process.stdout.write(HELP);
    return 0;
  }
  if (cmd === "-v" || cmd === "--version") {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }

  if (cmd === "check") {
    let target = ".";
    let format: "text" | "json" | "sarif" = "text";
    let failOn: FailOnLevel = "critical";
    let outputFile: string | undefined;
    const allowDomains: string[] = [];
    let positionalSeen = false;

    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i]!;
      if (arg === "-h" || arg === "--help") {
        process.stdout.write(HELP);
        return 0;
      } else if (arg === "--format") {
        const [v, next] = takeValue(rest, i, arg);
        if (v !== "text" && v !== "json" && v !== "sarif") {
          throw new Error(`Invalid --format "${v}". Expected text, json, or sarif.`);
        }
        format = v;
        i = next;
      } else if (arg === "--fail-on") {
        const [v, next] = takeValue(rest, i, arg);
        if (v !== "critical" && v !== "warning" && v !== "none") {
          throw new Error(`Invalid --fail-on "${v}". Expected critical, warning, or none.`);
        }
        failOn = v;
        i = next;
      } else if (arg === "-o" || arg === "--output") {
        const [v, next] = takeValue(rest, i, arg);
        outputFile = v;
        i = next;
      } else if (arg === "--allow-domain" || arg === "--allow-domains") {
        const [v, next] = takeValue(rest, i, arg);
        allowDomains.push(...splitDomains(v));
        i = next;
      } else if (arg.startsWith("-")) {
        throw new Error(`Unknown option: ${arg}`);
      } else if (!positionalSeen) {
        target = arg;
        positionalSeen = true;
      } else {
        throw new Error(`Unexpected extra argument: ${arg}`);
      }
    }

    const summary = await checkPath(target, { allowDomains });
    const rendered =
      format === "json"
        ? JSON.stringify(summary, null, 2)
        : format === "sarif"
          ? JSON.stringify(formatCheckSarif(summary, VERSION), null, 2)
          : formatCheckText(summary);

    if (outputFile) {
      const absOut = resolve(outputFile);
      mkdirSync(dirname(absOut), { recursive: true });
      writeFileSync(absOut, `${rendered}\n`, "utf8");
      if (format !== "text") {
        process.stdout.write(`${formatCheckText(summary)}\n`);
      }
      process.stdout.write(`Wrote ${format.toUpperCase()} report to ${absOut}\n`);
    } else {
      process.stdout.write(`${rendered}\n`);
    }

    return shouldFail(summary, failOn) ? 1 : 0;
  }

  if (cmd === "init") {
    let targetDir: string | undefined;
    let template = "weekly";
    let lang: "en" | "zh" = "en";
    let name: string | undefined;
    let title: string | undefined;
    let description: string | undefined;
    let force = false;

    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i]!;
      if (arg === "-h" || arg === "--help") {
        process.stdout.write(HELP);
        return 0;
      } else if (arg === "-t" || arg === "--template") {
        const [v, next] = takeValue(rest, i, arg);
        template = v;
        i = next;
      } else if (arg === "--lang") {
        const [v, next] = takeValue(rest, i, arg);
        if (v !== "en" && v !== "zh") throw new Error(`Invalid --lang "${v}". Expected en or zh.`);
        lang = v;
        i = next;
      } else if (arg === "--name") {
        const [v, next] = takeValue(rest, i, arg);
        name = v;
        i = next;
      } else if (arg === "--title") {
        const [v, next] = takeValue(rest, i, arg);
        title = v;
        i = next;
      } else if (arg === "--description") {
        const [v, next] = takeValue(rest, i, arg);
        description = v;
        i = next;
      } else if (arg === "--force") {
        force = true;
      } else if (arg.startsWith("-")) {
        throw new Error(`Unknown option: ${arg}`);
      } else if (!targetDir) {
        targetDir = arg;
      } else {
        throw new Error(`Unexpected extra argument: ${arg}`);
      }
    }

    if (!isTemplateId(template)) {
      throw new Error(`Unknown template "${template}". Expected one of: ${TEMPLATE_IDS.join(", ")}`);
    }

    const result = initSkill({ targetDir, template, lang, name, title, description, force });
    process.stdout.write(`Created ${result.skillMdPath} (template: ${result.template}, name: ${result.name})\n`);
    process.stdout.write(`Next: skill-kit check "${result.skillDir}"\n`);
    return 0;
  }

  if (cmd === "pack") {
    let skillDir: string | undefined;
    let outputPath: string | undefined;
    let allowUnsafe = false;
    const allowDomains: string[] = [];

    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i]!;
      if (arg === "-h" || arg === "--help") {
        process.stdout.write(HELP);
        return 0;
      } else if (arg === "-o" || arg === "--output") {
        const [v, next] = takeValue(rest, i, arg);
        outputPath = v;
        i = next;
      } else if (arg === "--allow-unsafe") {
        allowUnsafe = true;
      } else if (arg === "--allow-domain" || arg === "--allow-domains") {
        const [v, next] = takeValue(rest, i, arg);
        allowDomains.push(...splitDomains(v));
        i = next;
      } else if (arg.startsWith("-")) {
        throw new Error(`Unknown option: ${arg}`);
      } else if (!skillDir) {
        skillDir = arg;
      } else {
        throw new Error(`Unexpected extra argument: ${arg}`);
      }
    }

    if (!skillDir) {
      throw new Error("Missing skill directory. Usage: skill-kit pack <dir> [-o out.zip]");
    }

    const res = await packSkill({ skillDir, outputPath, allowUnsafe, allowDomains });
    process.stdout.write(`Packed "${res.rootFolder}" -> ${res.outputPath}\n`);
    process.stdout.write(`  Files included: ${res.includedFiles}\n`);
    process.stdout.write(`  Archive size:   ${res.zipBytes.toLocaleString("en-US")} bytes\n`);
    process.stdout.write(`  SHA-256:        ${res.sha256}\n`);
    if (res.excluded.length > 0) {
      process.stdout.write(
        `  Excluded (${res.excluded.length}): ${res.excluded.map((e) => `${e.path} (${e.reason})`).join(", ")}\n`,
      );
    }
    for (const w of res.warnings) {
      process.stdout.write(`  WARN  ${w}\n`);
    }
    return 0;
  }

  if (cmd === "agents") {
    let region: AgentRegion | undefined;
    let os: OperatingSystem = "macos";
    let asJson = false;

    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i]!;
      if (arg === "-h" || arg === "--help") {
        process.stdout.write(HELP);
        return 0;
      } else if (arg === "--region") {
        const [v, next] = takeValue(rest, i, arg);
        if (v !== "global" && v !== "cn") throw new Error(`Invalid --region "${v}". Expected global or cn.`);
        region = v;
        i = next;
      } else if (arg === "--os") {
        const [v, next] = takeValue(rest, i, arg);
        if (v !== "macos" && v !== "linux" && v !== "windows") {
          throw new Error(`Invalid --os "${v}". Expected macos, linux, or windows.`);
        }
        os = v;
        i = next;
      } else if (arg === "--json") {
        asJson = true;
      } else {
        throw new Error(`Unknown option: ${arg}`);
      }
    }

    const agents = listAgents(region);
    if (asJson) {
      process.stdout.write(`${JSON.stringify(agents, null, 2)}\n`);
    } else {
      process.stdout.write(`${formatAgentsTable(agents, os)}\n`);
    }
    return 0;
  }

  throw new Error(`Unknown command "${cmd}". Run \`skill-kit --help\` for usage.`);
}

// Execute only when invoked directly as CLI entrypoint.
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("cli.mjs") || process.argv[1].endsWith("cli.ts"));

if (isDirectRun) {
  runCli(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      process.stderr.write(`Error: ${message}\n`);
      process.exitCode = 2;
    });
}
