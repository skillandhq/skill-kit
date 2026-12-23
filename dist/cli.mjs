#!/usr/bin/env node


// src/cli.ts
import { mkdirSync as mkdirSync3, writeFileSync as writeFileSync3 } from "node:fs";
import { dirname as dirname3, resolve as resolve4 } from "node:path";

// src/core/agents/registry.ts
function directories(user, project) {
  return [
    ...user.map((path) => ({ scope: "user", os: "any", path })),
    ...project.map((path) => ({ scope: "project", os: "any", path }))
  ];
}
var AGENT_REGISTRY = [
  {
    id: "claude-code",
    name: { en: "Claude Code", zh: "Claude Code", ja: "Claude Code", ko: "Claude Code" },
    vendor: "Anthropic",
    region: "global",
    skillDirectories: directories(["~/.claude/skills"], [".claude/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "plugin-marketplace", "mcp"],
    skillsCliAgentId: "claude-code",
    docsUrl: "https://code.claude.com/docs/en/skills",
    verified: true,
    notes: {
      en: "Claude Code only reads .claude/skills; it ignores the shared .agents/skills folder.",
      zh: "Claude Code \u53EA\u8BFB\u53D6 .claude/skills\uFF0C\u4E0D\u8BFB\u53D6\u901A\u7528\u7684 .agents/skills \u76EE\u5F55\u3002",
      ja: "Claude Code \u304C\u8AAD\u307F\u8FBC\u3080\u306E\u306F .claude/skills \u3060\u3051\u3067\u3001\u5171\u901A\u306E .agents/skills \u30D5\u30A9\u30EB\u30C0\u30FC\u306F\u8AAD\u307F\u8FBC\u307F\u307E\u305B\u3093\u3002",
      ko: "Claude Code\uB294 .claude/skills\uB9CC \uC77D\uACE0, \uACF5\uC6A9 .agents/skills \uD3F4\uB354\uB294 \uC77D\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "claude-app",
    name: {
      en: "Claude (web & desktop)",
      zh: "Claude\uFF08\u7F51\u9875 / \u684C\u9762\u7248\uFF09",
      ja: "Claude\uFF08Web \u7248\u30FB\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u7248\uFF09",
      ko: "Claude(\uC6F9\xB7\uB370\uC2A4\uD06C\uD1B1)"
    },
    vendor: "Anthropic",
    region: "global",
    skillDirectories: [],
    installMethods: ["zip-upload"],
    skillsCliAgentId: null,
    docsUrl: "https://support.claude.com/en/articles/12512180-use-skills-in-claude",
    verified: true,
    notes: {
      en: "Upload the ZIP in Customize \u203A Skills \u203A \u201C+\u201D \u203A Create skill \u203A Upload a skill. Skills need Create and edit files (Code execution and file creation in older settings) turned on in Settings \u203A Capabilities. Claude only accepts a ZIP whose top level is the skill's folder, named like the skill.",
      zh: "\u5728 Customize \u203A Skills \u91CC\u70B9\u300C+\u300D\u203A\u300CCreate skill\u300D\u203A\u300CUpload a skill\u300D\u4E0A\u4F20 ZIP\u3002\u9700\u8981\u5148\u5728 Settings \u203A Capabilities \u91CC\u6253\u5F00\u300CCreate and edit files\u300D\uFF08\u65E7\u7248\u8BBE\u7F6E\u91CC\u53EB\u300CCode execution and file creation\u300D\uFF09\u3002Claude \u53EA\u63A5\u53D7\u6700\u4E0A\u5C42\u662F skill \u6587\u4EF6\u5939\u3001\u4E14\u6587\u4EF6\u5939\u540D\u548C skill \u540D\u79F0\u4E00\u81F4\u7684 ZIP\u3002",
      ja: "ZIP \u306F Customize \u203A Skills \u306E\u300C+\u300D\u203A\u300CCreate skill\u300D\u203A\u300CUpload a skill\u300D\u304B\u3089\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3057\u307E\u3059\u3002\u30B9\u30AD\u30EB\u3092\u4F7F\u3046\u306B\u306F\u3001Settings \u203A Capabilities \u3067\u300CCreate and edit files\u300D\uFF08\u4EE5\u524D\u306E\u8A2D\u5B9A\u3067\u306F\u300CCode execution and file creation\u300D\uFF09\u3092\u30AA\u30F3\u306B\u3057\u3066\u304A\u304F\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002Claude \u304C\u53D7\u3051\u4ED8\u3051\u308B\u306E\u306F\u3001\u6700\u4E0A\u4F4D\u304C\u30B9\u30AD\u30EB\u306E\u30D5\u30A9\u30EB\u30C0\u30FC\u3067\u3001\u30D5\u30A9\u30EB\u30C0\u30FC\u540D\u304C\u30B9\u30AD\u30EB\u540D\u3068\u540C\u3058 ZIP \u3060\u3051\u3067\u3059\u3002",
      ko: "ZIP\uC740 Customize \u203A Skills\uC5D0\uC11C \u201C+\u201D \u203A \u201CCreate skill\u201D \u203A \u201CUpload a skill\u201D\uB85C \uC5C5\uB85C\uB4DC\uD569\uB2C8\uB2E4. \uC2A4\uD0AC\uC744 \uC4F0\uB824\uBA74 Settings \u203A Capabilities\uC5D0\uC11C \u201CCreate and edit files\u201D(\uC774\uC804 \uC124\uC815\uC5D0\uC11C\uB294 \u201CCode execution and file creation\u201D)\uB97C \uCF1C \uB450\uC5B4\uC57C \uD569\uB2C8\uB2E4. Claude\uB294 \uCD5C\uC0C1\uC704\uC5D0 \uC2A4\uD0AC \uD3F4\uB354\uAC00 \uC788\uACE0 \uD3F4\uB354 \uC774\uB984\uC774 \uC2A4\uD0AC \uC774\uB984\uACFC \uAC19\uC740 ZIP\uB9CC \uBC1B\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "codex",
    name: { en: "OpenAI Codex", zh: "OpenAI Codex", ja: "OpenAI Codex", ko: "OpenAI Codex" },
    vendor: "OpenAI",
    region: "global",
    skillDirectories: directories(["~/.agents/skills"], [".agents/skills"]),
    installMethods: [
      "skills-cli",
      "manual-copy",
      "install-prompt",
      "plugin-marketplace",
      "deeplink",
      "mcp"
    ],
    skillsCliAgentId: "codex",
    docsUrl: "https://learn.chatgpt.com/docs/build-skills",
    verified: true,
    notes: {
      en: "Applies to the Codex CLI, IDE extension and ChatGPT desktop app. ChatGPT on the web only gets skills through plugins.",
      zh: "\u9002\u7528\u4E8E Codex \u547D\u4EE4\u884C\u3001IDE \u63D2\u4EF6\u548C ChatGPT \u684C\u9762\u7248\u3002\u7F51\u9875\u7248 ChatGPT \u53EA\u80FD\u901A\u8FC7\u63D2\u4EF6\u4F7F\u7528 skill\u3002",
      ja: "Codex CLI\u3001IDE \u62E1\u5F35\u6A5F\u80FD\u3001ChatGPT \u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30A2\u30D7\u30EA\u304C\u5BFE\u8C61\u3067\u3059\u3002Web \u7248\u306E ChatGPT \u3067\u306F\u3001\u30B9\u30AD\u30EB\u306F\u30D7\u30E9\u30B0\u30A4\u30F3\u7D4C\u7531\u3067\u3057\u304B\u4F7F\u3048\u307E\u305B\u3093\u3002",
      ko: "Codex CLI, IDE \uD655\uC7A5 \uD504\uB85C\uADF8\uB7A8, ChatGPT \uB370\uC2A4\uD06C\uD1B1 \uC571\uC5D0 \uD574\uB2F9\uD569\uB2C8\uB2E4. \uC6F9 \uBC84\uC804 ChatGPT\uC5D0\uC11C\uB294 \uD50C\uB7EC\uADF8\uC778\uC744 \uD1B5\uD574\uC11C\uB9CC \uC2A4\uD0AC\uC744 \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    // Cursor until 2026-11-30. The id stays `cursor` for links, the API and `-a cursor`;
    // the folders are the desktop app's, and the notes name the terminal app's.
    id: "cursor",
    name: { en: "Grok Build", zh: "Grok Build", ja: "Grok Build", ko: "Grok Build" },
    vendor: "SpaceXSI",
    region: "global",
    skillDirectories: directories(
      ["~/.cursor/skills", "~/.agents/skills"],
      [".agents/skills", ".cursor/skills"]
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "plugin-marketplace", "mcp"],
    skillsCliAgentId: "cursor",
    docsUrl: "https://docs.grok.com/build/agents-window/skills",
    verified: true,
    notes: {
      en: "The folders and steps here are for the Grok Build desktop app (formerly Cursor); the terminal app (grok) reads ~/.grok/skills and ~/.agents/skills instead. Only ~/.cursor/skills can be synced to Grok Build's Cloud Agents, and only after you turn on Sync Skills for Cloud Agents in Settings \u203A Agents.",
      zh: "\u8FD9\u91CC\u7684\u76EE\u5F55\u548C\u6B65\u9AA4\u9002\u7528\u4E8E Grok Build \u684C\u9762\u7248\uFF08\u539F Cursor\uFF09\uFF1B\u7EC8\u7AEF\u7248\uFF08grok \u547D\u4EE4\uFF09\u8BFB\u53D6\u7684\u662F ~/.grok/skills \u548C ~/.agents/skills\u3002\u53EA\u6709 ~/.cursor/skills \u80FD\u540C\u6B65\u5230 Grok Build \u7684\u4E91\u7AEF Agent\uFF0C\u800C\u4E14\u8981\u5148\u5728 Settings \u203A Agents \u91CC\u6253\u5F00\u300CSync Skills for Cloud Agents\u300D\u3002",
      ja: "\u3053\u3053\u3067\u7D39\u4ECB\u3059\u308B\u30D5\u30A9\u30EB\u30C0\u30FC\u3068\u624B\u9806\u306F Grok Build \u306E\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30A2\u30D7\u30EA\uFF08\u65E7 Cursor\uFF09\u5411\u3051\u3067\u3059\u3002\u30BF\u30FC\u30DF\u30CA\u30EB\u7248\uFF08grok \u30B3\u30DE\u30F3\u30C9\uFF09\u306F ~/.grok/skills \u3068 ~/.agents/skills \u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u3002Grok Build \u306E Cloud Agents \u306B\u540C\u671F\u3067\u304D\u308B\u306E\u306F ~/.cursor/skills \u3060\u3051\u3067\u3059\u3002\u540C\u671F\u3059\u308B\u306B\u306F\u3001\u5148\u306B Settings \u203A Agents \u3067\u300CSync Skills for Cloud Agents\u300D\u3092\u30AA\u30F3\u306B\u3057\u307E\u3059\u3002",
      ko: "\uC5EC\uAE30 \uB098\uC628 \uD3F4\uB354\uC640 \uBC29\uBC95\uC740 Grok Build \uB370\uC2A4\uD06C\uD1B1 \uC571(\uC774\uC804 \uC774\uB984 Cursor) \uAE30\uC900\uC785\uB2C8\uB2E4. \uD130\uBBF8\uB110 \uC571(grok \uBA85\uB839)\uC740 ~/.grok/skills\uC640 ~/.agents/skills\uB97C \uC77D\uC2B5\uB2C8\uB2E4. Grok Build\uC758 Cloud Agents\uC5D0 \uB3D9\uAE30\uD654\uD560 \uC218 \uC788\uB294 \uAC83\uC740 ~/.cursor/skills\uBFD0\uC774\uBA70, \uBA3C\uC800 Settings \u203A Agents\uC5D0\uC11C \u201CSync Skills for Cloud Agents\u201D\uB97C \uCF1C\uC57C \uD569\uB2C8\uB2E4."
    }
  },
  {
    id: "workbuddy",
    name: { en: "WorkBuddy", zh: "WorkBuddy", ja: "WorkBuddy", ko: "WorkBuddy" },
    vendor: "Tencent",
    region: "cn",
    skillDirectories: directories(["~/.workbuddy/skills"], [".workbuddy/skills"]),
    installMethods: ["zip-upload", "install-prompt", "manual-copy", "mcp"],
    skillsCliAgentId: null,
    docsUrl: "https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market",
    verified: false,
    notes: {
      en: "The official docs describe the in-app skill market, installing by chat and Add skill > Upload skill. The folder paths come from community tutorials and still need testing.",
      zh: "\u5B98\u65B9\u6587\u6863\u4ECB\u7ECD\u4E86\u6280\u80FD\u5E02\u573A\u3001\u5BF9\u8BDD\u5B89\u88C5\u548C\u300C\u6DFB\u52A0\u6280\u80FD > \u4E0A\u4F20\u6280\u80FD\u300D\u3002\u76EE\u5F55\u8DEF\u5F84\u6765\u81EA\u793E\u533A\u6559\u7A0B\uFF0C\u5C1A\u5F85\u5B9E\u6D4B\u3002",
      ja: "\u516C\u5F0F\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u3067\u306F\u3001\u30A2\u30D7\u30EA\u5185\u306E\u30B9\u30AD\u30EB\u30DE\u30FC\u30B1\u30C3\u30C8\u3001\u30C1\u30E3\u30C3\u30C8\u3067\u306E\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3001\u300CAdd skill > Upload skill\u300D\u304C\u7D39\u4ECB\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u30D5\u30A9\u30EB\u30C0\u30FC\u306E\u30D1\u30B9\u306F\u30B3\u30DF\u30E5\u30CB\u30C6\u30A3\u306E\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u306B\u3088\u308B\u3082\u306E\u3067\u3001\u307E\u3060\u691C\u8A3C\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",
      ko: "\uACF5\uC2DD \uBB38\uC11C\uC5D0\uB294 \uC571 \uC548\uC758 \uC2A4\uD0AC \uB9C8\uCF13, \uCC44\uD305\uC73C\uB85C \uC124\uCE58\uD558\uAE30, \u201CAdd skill > Upload skill\u201D\uC774 \uB098\uC640 \uC788\uC2B5\uB2C8\uB2E4. \uD3F4\uB354 \uACBD\uB85C\uB294 \uCEE4\uBBA4\uB2C8\uD2F0 \uD29C\uD1A0\uB9AC\uC5BC\uC5D0\uC11C \uAC00\uC838\uC628 \uAC83\uC774\uB77C \uC544\uC9C1 \uAC80\uC99D\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "deepseek-harness",
    name: {
      en: "DeepSeek Harness",
      zh: "DeepSeek Harness",
      ja: "DeepSeek Harness",
      ko: "DeepSeek Harness"
    },
    vendor: "DeepSeek",
    region: "cn",
    skillDirectories: directories(
      ["~/.dsh/skills", "~/.agents/skills"],
      [".dsh/skills", ".agents/skills"]
    ),
    installMethods: ["manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: null,
    docsUrl: "https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md",
    verified: true,
    notes: {
      en: "Developer preview with breaking changes expected. The user folder follows $DSH_HOME (default ~/.dsh); single-file <name>.md skills also work.",
      zh: "\u5F00\u53D1\u8005\u9884\u89C8\u7248\uFF0C\u63A5\u53E3\u53EF\u80FD\u53D8\u52A8\u3002\u7528\u6237\u7EA7\u76EE\u5F55\u8DDF\u968F $DSH_HOME\uFF08\u9ED8\u8BA4 ~/.dsh\uFF09\uFF1B\u4E5F\u652F\u6301\u5355\u6587\u4EF6 <name>.md \u5F62\u5F0F\u7684 skill\u3002",
      ja: "\u958B\u767A\u8005\u30D7\u30EC\u30D3\u30E5\u30FC\u7248\u306E\u305F\u3081\u3001\u4E92\u63DB\u6027\u306E\u306A\u3044\u5909\u66F4\u304C\u5165\u308B\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002\u30E6\u30FC\u30B6\u30FC\u30D5\u30A9\u30EB\u30C0\u30FC\u306F $DSH_HOME\uFF08\u65E2\u5B9A\u306F ~/.dsh\uFF09\u306B\u5F93\u3044\u307E\u3059\u30021 \u30D5\u30A1\u30A4\u30EB\u3060\u3051\u306E <name>.md \u5F62\u5F0F\u306E\u30B9\u30AD\u30EB\u3082\u4F7F\u3048\u307E\u3059\u3002",
      ko: "\uAC1C\uBC1C\uC790 \uD504\uB9AC\uBDF0 \uBC84\uC804\uC774\uB77C \uD638\uD658\uB418\uC9C0 \uC54A\uB294 \uBCC0\uACBD\uC774 \uC788\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC0AC\uC6A9\uC790 \uD3F4\uB354\uB294 $DSH_HOME(\uAE30\uBCF8\uAC12 ~/.dsh)\uC744 \uB530\uB974\uBA70, \uD30C\uC77C \uD558\uB098\uB85C \uB41C <name>.md \uD615\uC2DD\uC758 \uC2A4\uD0AC\uB3C4 \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "github-copilot",
    name: {
      en: "GitHub Copilot (VS Code)",
      zh: "GitHub Copilot\uFF08VS Code\uFF09",
      ja: "GitHub Copilot\uFF08VS Code\uFF09",
      ko: "GitHub Copilot(VS Code)"
    },
    vendor: "GitHub",
    region: "global",
    skillDirectories: directories(
      ["~/.copilot/skills", "~/.agents/skills"],
      [".agents/skills", ".github/skills"]
    ),
    installMethods: [
      "skills-cli",
      "manual-copy",
      "install-prompt",
      "plugin-marketplace",
      "deeplink",
      "mcp"
    ],
    skillsCliAgentId: "github-copilot",
    docsUrl: "https://docs.github.com/en/copilot/concepts/agents/about-agent-skills",
    verified: true
  },
  {
    id: "gemini-cli",
    name: { en: "Gemini CLI", zh: "Gemini CLI", ja: "Gemini CLI", ko: "Gemini CLI" },
    vendor: "Google",
    region: "global",
    skillDirectories: directories(
      ["~/.gemini/skills", "~/.agents/skills"],
      [".agents/skills", ".gemini/skills"]
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "gemini-cli",
    docsUrl: "https://geminicli.com/docs/cli/skills/",
    verified: true,
    notes: {
      en: "Free accounts and Google AI Pro and Ultra plans moved to Antigravity CLI on June 18, 2026. It also reads ~/.gemini/skills and .agents/skills, so skills you install for Gemini CLI work there too.",
      zh: "\u514D\u8D39\u8D26\u53F7\u548C Google AI Pro\u3001Ultra \u5957\u9910\u5DF2\u4E8E 2026 \u5E74 6 \u6708 18 \u65E5\u6539\u7528 Antigravity CLI\u3002\u5B83\u540C\u6837\u8BFB\u53D6 ~/.gemini/skills \u548C .agents/skills\uFF0C\u6240\u4EE5\u4E3A Gemini CLI \u5B89\u88C5\u7684 skill \u5728\u5B83\u90A3\u91CC\u4E5F\u80FD\u7528\u3002",
      ja: "\u7121\u6599\u30A2\u30AB\u30A6\u30F3\u30C8\u3068 Google AI Pro\u30FBUltra \u30D7\u30E9\u30F3\u306F\u30012026\u5E746\u670818\u65E5\u306B Antigravity CLI \u3078\u79FB\u884C\u3057\u307E\u3057\u305F\u3002Antigravity CLI \u3082 ~/.gemini/skills \u3068 .agents/skills \u3092\u8AAD\u307F\u8FBC\u3080\u305F\u3081\u3001Gemini CLI \u7528\u306B\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u305F\u30B9\u30AD\u30EB\u306F\u305D\u306E\u307E\u307E\u4F7F\u3048\u307E\u3059\u3002",
      ko: "\uBB34\uB8CC \uACC4\uC815\uACFC Google AI Pro\xB7Ultra \uC694\uAE08\uC81C\uB294 2026\uB144 6\uC6D4 18\uC77C\uC5D0 Antigravity CLI\uB85C \uC62E\uACA8\uC84C\uC2B5\uB2C8\uB2E4. Antigravity CLI\uB3C4 ~/.gemini/skills\uC640 .agents/skills\uB97C \uC77D\uC73C\uBBC0\uB85C, Gemini CLI\uC6A9\uC73C\uB85C \uC124\uCE58\uD55C \uC2A4\uD0AC\uC744 \uADF8\uB300\uB85C \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "openclaw",
    name: { en: "OpenClaw", zh: "OpenClaw", ja: "OpenClaw", ko: "OpenClaw" },
    vendor: "OpenClaw",
    region: "global",
    skillDirectories: directories(
      ["~/.openclaw/skills", "~/.agents/skills"],
      ["skills", ".agents/skills"]
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt"],
    skillsCliAgentId: "openclaw",
    docsUrl: "https://docs.openclaw.ai/tools/skills",
    verified: true,
    notes: {
      en: "Project skills live in the workspace's skills/ folder, which wins over its .agents/skills when both have a skill with the same name. The user folder follows $OPENCLAW_STATE_DIR (default ~/.openclaw); if you change it, OpenClaw also stops reading ~/.agents/skills.",
      zh: "\u9879\u76EE\u7EA7 skill \u653E\u5728\u5DE5\u4F5C\u533A\u7684 skills/ \u76EE\u5F55\u4E2D\uFF1B\u5B83\u548C\u5DE5\u4F5C\u533A\u7684 .agents/skills \u6709\u540C\u540D skill \u65F6\uFF0C\u4EE5 skills/ \u4E3A\u51C6\u3002\u7528\u6237\u7EA7\u76EE\u5F55\u8DDF\u968F $OPENCLAW_STATE_DIR\uFF08\u9ED8\u8BA4 ~/.openclaw\uFF09\uFF1B\u6539\u4E86\u5B83\u4E4B\u540E\uFF0COpenClaw \u4E5F\u4E0D\u518D\u8BFB\u53D6 ~/.agents/skills\u3002",
      ja: "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30AD\u30EB\u306F\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306E skills/ \u30D5\u30A9\u30EB\u30C0\u30FC\u306B\u7F6E\u304D\u307E\u3059\u3002\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306E .agents/skills \u306B\u540C\u3058\u540D\u524D\u306E\u30B9\u30AD\u30EB\u304C\u3042\u308B\u5834\u5408\u306F\u3001skills/ \u304C\u512A\u5148\u3055\u308C\u307E\u3059\u3002\u30E6\u30FC\u30B6\u30FC\u30D5\u30A9\u30EB\u30C0\u30FC\u306F $OPENCLAW_STATE_DIR\uFF08\u65E2\u5B9A\u306F ~/.openclaw\uFF09\u306B\u5F93\u3044\u307E\u3059\u3002\u3053\u308C\u3092\u5909\u66F4\u3059\u308B\u3068\u3001OpenClaw \u306F ~/.agents/skills \u3082\u8AAD\u307F\u8FBC\u307E\u306A\u304F\u306A\u308A\u307E\u3059\u3002",
      ko: "\uD504\uB85C\uC81D\uD2B8 \uC2A4\uD0AC\uC740 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC758 skills/ \uD3F4\uB354\uC5D0 \uB461\uB2C8\uB2E4. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC758 .agents/skills\uC5D0 \uAC19\uC740 \uC774\uB984\uC758 \uC2A4\uD0AC\uC774 \uC788\uC73C\uBA74 skills/\uAC00 \uC6B0\uC120\uD569\uB2C8\uB2E4. \uC0AC\uC6A9\uC790 \uD3F4\uB354\uB294 $OPENCLAW_STATE_DIR(\uAE30\uBCF8\uAC12 ~/.openclaw)\uC744 \uB530\uB974\uBA70, \uC774 \uAC12\uC744 \uBC14\uAFB8\uBA74 OpenClaw\uB294 ~/.agents/skills\uB3C4 \uC77D\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "opencode",
    name: { en: "OpenCode", zh: "OpenCode", ja: "OpenCode", ko: "OpenCode" },
    vendor: "OpenCode",
    region: "global",
    skillDirectories: [
      ...directories(
        ["~/.config/opencode/skills", "~/.agents/skills"],
        [".agents/skills", ".opencode/skills"]
      ),
      ...directories(["~/.claude/skills"], [".claude/skills"])
    ],
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "opencode",
    docsUrl: "https://opencode.ai/docs/skills",
    verified: true,
    notes: {
      en: "OpenCode's own project folder is .opencode/skills. Project installs go to .agents/skills, the folder the skills CLI uses, which OpenCode reads as well.",
      zh: "OpenCode \u81EA\u5DF1\u7684\u9879\u76EE\u7EA7\u76EE\u5F55\u662F .opencode/skills\u3002\u9879\u76EE\u7EA7\u5B89\u88C5\u4F1A\u653E\u8FDB .agents/skills\uFF0C\u4E5F\u5C31\u662F skills \u547D\u4EE4\u884C\u4F7F\u7528\u7684\u76EE\u5F55\uFF0COpenCode \u540C\u6837\u4F1A\u8BFB\u53D6\u3002",
      ja: "OpenCode \u72EC\u81EA\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u30D5\u30A9\u30EB\u30C0\u30FC\u306F .opencode/skills \u3067\u3059\u3002\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u5358\u4F4D\u3067\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3059\u308B\u3068\u3001skills CLI \u304C\u4F7F\u3046 .agents/skills \u306B\u5165\u308A\u307E\u3059\u3002OpenCode \u306F\u3053\u306E\u30D5\u30A9\u30EB\u30C0\u30FC\u3082\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u3002",
      ko: "OpenCode \uC790\uCCB4\uC758 \uD504\uB85C\uC81D\uD2B8 \uD3F4\uB354\uB294 .opencode/skills\uC785\uB2C8\uB2E4. \uD504\uB85C\uC81D\uD2B8 \uB2E8\uC704\uB85C \uC124\uCE58\uD558\uBA74 skills CLI\uAC00 \uC4F0\uB294 .agents/skills \uD3F4\uB354\uC5D0 \uB4E4\uC5B4\uAC00\uBA70, OpenCode\uB294 \uC774 \uD3F4\uB354\uB3C4 \uC77D\uC2B5\uB2C8\uB2E4."
    }
  },
  {
    id: "trae",
    name: { en: "TRAE", zh: "TRAE \u56FD\u9645\u7248", ja: "TRAE", ko: "TRAE" },
    vendor: "ByteDance",
    region: "global",
    skillDirectories: directories(["~/.trae/skills"], [".trae/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "trae",
    docsUrl: "https://docs.trae.ai/ide/skills",
    verified: true,
    notes: {
      en: "Importing a SKILL.md or ZIP in Settings \u203A Skills & Commands creates only the SKILL.md of a project skill, without its scripts and other files; the methods here install the whole folder.",
      zh: "\u5728\u300C\u8BBE\u7F6E > \u6280\u80FD\u4E0E\u547D\u4EE4\u300D\u91CC\u5BFC\u5165 SKILL.md \u6216 ZIP\uFF0C\u9879\u76EE\u7EA7 skill \u53EA\u4F1A\u751F\u6210 SKILL.md\uFF0C\u4E0D\u5E26\u811A\u672C\u7B49\u6587\u4EF6\uFF1B\u8FD9\u91CC\u7684\u5B89\u88C5\u65B9\u5F0F\u4F1A\u88C5\u597D\u6574\u4E2A\u6587\u4EF6\u5939\u3002",
      ja: "Settings \u203A Skills & Commands \u3067 SKILL.md \u3084 ZIP \u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3059\u308B\u3068\u3001\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30AD\u30EB\u306B\u306F SKILL.md \u3060\u3051\u304C\u4F5C\u3089\u308C\u3001\u30B9\u30AF\u30EA\u30D7\u30C8\u306A\u3069\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u542B\u307E\u308C\u307E\u305B\u3093\u3002\u3053\u3053\u3067\u7D39\u4ECB\u3059\u308B\u65B9\u6CD5\u306A\u3089\u3001\u30D5\u30A9\u30EB\u30C0\u30FC\u5168\u4F53\u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3067\u304D\u307E\u3059\u3002",
      ko: "Settings \u203A Skills & Commands\uC5D0\uC11C SKILL.md\uB098 ZIP\uC744 \uAC00\uC838\uC624\uBA74 \uD504\uB85C\uC81D\uD2B8 \uC2A4\uD0AC\uC5D0\uB294 SKILL.md\uB9CC \uB9CC\uB4E4\uC5B4\uC9C0\uACE0 \uC2A4\uD06C\uB9BD\uD2B8 \uB4F1 \uB2E4\uB978 \uD30C\uC77C\uC740 \uBE60\uC9D1\uB2C8\uB2E4. \uC5EC\uAE30 \uB098\uC628 \uBC29\uBC95\uC73C\uB85C\uB294 \uD3F4\uB354 \uC804\uCCB4\uAC00 \uC124\uCE58\uB429\uB2C8\uB2E4."
    }
  },
  {
    id: "trae-cn",
    name: { en: "TRAE CN", zh: "TRAE \u4E2D\u56FD\u7248", ja: "TRAE CN", ko: "TRAE CN" },
    vendor: "ByteDance",
    region: "cn",
    skillDirectories: directories(["~/.trae-cn/skills"], [".trae/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "trae-cn",
    docsUrl: "https://docs.trae.cn/ide_skills",
    verified: true,
    notes: {
      en: "TRAE CN loads project skills only from trusted folders. Importing a SKILL.md or ZIP in Settings \u203A Skills & Commands creates only the SKILL.md of a project skill, without its scripts and other files; the methods here install the whole folder.",
      zh: "TRAE \u4E2D\u56FD\u7248\u53EA\u52A0\u8F7D\u53EF\u4FE1\u76EE\u5F55\u91CC\u7684\u9879\u76EE\u7EA7 skill\u3002\u5728\u300C\u8BBE\u7F6E > \u6280\u80FD\u4E0E\u547D\u4EE4\u300D\u91CC\u5BFC\u5165 SKILL.md \u6216 ZIP\uFF0C\u9879\u76EE\u7EA7 skill \u53EA\u4F1A\u751F\u6210 SKILL.md\uFF0C\u4E0D\u5E26\u811A\u672C\u7B49\u6587\u4EF6\uFF1B\u8FD9\u91CC\u7684\u5B89\u88C5\u65B9\u5F0F\u4F1A\u88C5\u597D\u6574\u4E2A\u6587\u4EF6\u5939\u3002",
      ja: "TRAE CN \u304C\u8AAD\u307F\u8FBC\u3080\u306E\u306F\u3001\u4FE1\u983C\u6E08\u307F\u30D5\u30A9\u30EB\u30C0\u30FC\u306B\u3042\u308B\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30AD\u30EB\u3060\u3051\u3067\u3059\u3002Settings \u203A Skills & Commands \u3067 SKILL.md \u3084 ZIP \u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3059\u308B\u3068\u3001\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30AD\u30EB\u306B\u306F SKILL.md \u3060\u3051\u304C\u4F5C\u3089\u308C\u3001\u30B9\u30AF\u30EA\u30D7\u30C8\u306A\u3069\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u542B\u307E\u308C\u307E\u305B\u3093\u3002\u3053\u3053\u3067\u7D39\u4ECB\u3059\u308B\u65B9\u6CD5\u306A\u3089\u3001\u30D5\u30A9\u30EB\u30C0\u30FC\u5168\u4F53\u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3067\u304D\u307E\u3059\u3002",
      ko: "TRAE CN\uC740 \uC2E0\uB8B0\uD560 \uC218 \uC788\uB294 \uD3F4\uB354\uC5D0 \uC788\uB294 \uD504\uB85C\uC81D\uD2B8 \uC2A4\uD0AC\uB9CC \uBD88\uB7EC\uC635\uB2C8\uB2E4. Settings \u203A Skills & Commands\uC5D0\uC11C SKILL.md\uB098 ZIP\uC744 \uAC00\uC838\uC624\uBA74 \uD504\uB85C\uC81D\uD2B8 \uC2A4\uD0AC\uC5D0\uB294 SKILL.md\uB9CC \uB9CC\uB4E4\uC5B4\uC9C0\uACE0 \uC2A4\uD06C\uB9BD\uD2B8 \uB4F1 \uB2E4\uB978 \uD30C\uC77C\uC740 \uBE60\uC9D1\uB2C8\uB2E4. \uC5EC\uAE30 \uB098\uC628 \uBC29\uBC95\uC73C\uB85C\uB294 \uD3F4\uB354 \uC804\uCCB4\uAC00 \uC124\uCE58\uB429\uB2C8\uB2E4."
    }
  },
  {
    id: "qoder",
    name: { en: "Qoder", zh: "Qoder \u56FD\u9645\u7248", ja: "Qoder", ko: "Qoder" },
    vendor: "Alibaba",
    region: "global",
    skillDirectories: directories(["~/.qoder/skills"], [".qoder/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "qoder",
    docsUrl: "https://docs.qoder.com/cli/Skills",
    verified: true
  },
  {
    id: "qoder-cn",
    name: { en: "Qoder CN", zh: "Qoder \u4E2D\u56FD\u7248", ja: "Qoder CN", ko: "Qoder CN" },
    vendor: "Alibaba",
    region: "cn",
    skillDirectories: directories(["~/.qoder-cn/skills"], [".qoder/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "qoder-cn",
    docsUrl: "https://docs.qoder.com/cli/Skills",
    verified: true
  },
  {
    id: "codebuddy",
    name: { en: "CodeBuddy", zh: "CodeBuddy", ja: "CodeBuddy", ko: "CodeBuddy" },
    vendor: "Tencent",
    region: "cn",
    skillDirectories: directories(["~/.codebuddy/skills"], [".codebuddy/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "codebuddy",
    docsUrl: "https://www.codebuddy.ai/docs/ide/Features/Skills",
    verified: true
  },
  {
    id: "kimi-code-cli",
    name: { en: "Kimi Code CLI", zh: "Kimi Code CLI", ja: "Kimi Code CLI", ko: "Kimi Code CLI" },
    vendor: "Moonshot AI",
    region: "cn",
    skillDirectories: directories(["~/.agents/skills"], [".agents/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "kimi-code-cli",
    docsUrl: "https://moonshotai.github.io/kimi-code/en/customization/skills",
    verified: true
  },
  {
    id: "antigravity",
    name: { en: "Antigravity", zh: "Antigravity", ja: "Antigravity", ko: "Antigravity" },
    vendor: "Google",
    region: "global",
    skillDirectories: directories(["~/.gemini/config/skills"], [".agents/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "antigravity",
    docsUrl: "https://antigravity.google/docs/skills",
    verified: true,
    notes: {
      en: "Antigravity CLI also reads ~/.gemini/skills (Gemini CLI's folder) and ~/.gemini/antigravity-cli/skills, which the Antigravity App doesn't. In the CLI, a skill in either of them wins over one with the same name in ~/.gemini/config/skills.",
      zh: "Antigravity CLI \u8FD8\u4F1A\u8BFB\u53D6 ~/.gemini/skills\uFF08Gemini CLI \u7684\u76EE\u5F55\uFF09\u548C ~/.gemini/antigravity-cli/skills\uFF0CAntigravity App \u4E0D\u8BFB\u53D6\u8FD9\u4E24\u4E2A\u76EE\u5F55\u3002\u5728 CLI \u91CC\uFF0C\u8FD9\u4E24\u4E2A\u76EE\u5F55\u4E2D\u7684 skill \u4F1A\u8986\u76D6 ~/.gemini/config/skills \u91CC\u7684\u540C\u540D skill\u3002",
      ja: "Antigravity CLI \u306F ~/.gemini/skills\uFF08Gemini CLI \u306E\u30D5\u30A9\u30EB\u30C0\u30FC\uFF09\u3068 ~/.gemini/antigravity-cli/skills \u3082\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u304C\u3001Antigravity App \u306F\u3053\u306E 2 \u3064\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u305B\u3093\u3002CLI \u3067\u306F\u3001\u3069\u3061\u3089\u304B\u306B\u3042\u308B\u30B9\u30AD\u30EB\u304C ~/.gemini/config/skills \u306B\u3042\u308B\u540C\u3058\u540D\u524D\u306E\u30B9\u30AD\u30EB\u3088\u308A\u512A\u5148\u3055\u308C\u307E\u3059\u3002",
      ko: "Antigravity CLI\uB294 ~/.gemini/skills(Gemini CLI\uC758 \uD3F4\uB354)\uC640 ~/.gemini/antigravity-cli/skills\uB3C4 \uC77D\uC9C0\uB9CC, Antigravity App\uC740 \uC774 \uB450 \uD3F4\uB354\uB97C \uC77D\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. CLI\uC5D0\uC11C\uB294 \uB450 \uD3F4\uB354 \uC911 \uD55C \uACF3\uC5D0 \uC788\uB294 \uC2A4\uD0AC\uC774 ~/.gemini/config/skills\uC5D0 \uC788\uB294 \uAC19\uC740 \uC774\uB984\uC758 \uC2A4\uD0AC\uBCF4\uB2E4 \uC6B0\uC120\uD569\uB2C8\uB2E4."
    }
  }
];
var OTHER_AGENT = {
  id: "other",
  name: { en: "Other agent", zh: "\u5176\u4ED6 Agent", ja: "\u305D\u306E\u4ED6\u306E\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8", ko: "\uAE30\uD0C0 \uC5D0\uC774\uC804\uD2B8" },
  vendor: "",
  region: "global",
  skillDirectories: directories(["~/.agents/skills"], [".agents/skills"]),
  installMethods: ["skills-cli", "manual-copy", "zip-upload", "install-prompt"],
  skillsCliAgentId: null,
  docsUrl: "https://agentskills.io/client-implementation/adding-skills-support",
  verified: false,
  notes: {
    en: "For agents that are not listed. The skills CLI asks which of your agents to install into; the other methods use the shared .agents/skills folder, which many agents read.",
    zh: "\u9002\u7528\u4E8E\u672A\u5217\u51FA\u7684 Agent\u3002skills \u547D\u4EE4\u884C\u4F1A\u8BA9\u4F60\u9009\u62E9\u8981\u5B89\u88C5\u5230\u54EA\u4E9B Agent\uFF1B\u5176\u4ED6\u65B9\u5F0F\u4F7F\u7528\u5F88\u591A Agent \u90FD\u4F1A\u8BFB\u53D6\u7684\u901A\u7528\u76EE\u5F55 .agents/skills\u3002",
    ja: "\u4E00\u89A7\u306B\u306A\u3044\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u5411\u3051\u3067\u3059\u3002skills CLI \u306F\u3069\u306E\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u306B\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3059\u308B\u304B\u3092\u5C0B\u306D\u307E\u3059\u3002\u307B\u304B\u306E\u65B9\u6CD5\u3067\u306F\u3001\u591A\u304F\u306E\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u304C\u8AAD\u307F\u8FBC\u3080\u5171\u901A\u30D5\u30A9\u30EB\u30C0\u30FC .agents/skills \u3092\u4F7F\u3044\u307E\u3059\u3002",
    ko: "\uBAA9\uB85D\uC5D0 \uC5C6\uB294 \uC5D0\uC774\uC804\uD2B8\uC6A9\uC785\uB2C8\uB2E4. skills CLI\uB294 \uC5B4\uB290 \uC5D0\uC774\uC804\uD2B8\uC5D0 \uC124\uCE58\uD560\uC9C0 \uBB3B\uACE0, \uB2E4\uB978 \uBC29\uBC95\uC740 \uB9CE\uC740 \uC5D0\uC774\uC804\uD2B8\uAC00 \uC77D\uB294 \uACF5\uC6A9 \uD3F4\uB354 .agents/skills\uB97C \uC0AC\uC6A9\uD569\uB2C8\uB2E4."
  }
};

// src/core/agents/resolve.ts
function listSkillDirectories(agent, scope, os) {
  const forScope = agent.skillDirectories.filter((entry) => entry.scope === scope);
  const specific = forScope.filter((entry) => entry.os === os);
  const source = specific.length > 0 ? specific : forScope.filter((entry) => entry.os === "any");
  return source.map((entry) => entry.path);
}
function resolveSkillDirectory(agent, scope, os) {
  return listSkillDirectories(agent, scope, os)[0] ?? null;
}

// src/commands/agents.ts
function listAgents(region) {
  if (!region) return AGENT_REGISTRY;
  return AGENT_REGISTRY.filter((a) => a.region === region);
}
function formatAgentsTable(agents, os = "macos") {
  const rows = agents.map((agent) => {
    const userDir = resolveSkillDirectory(agent, "user", os) ?? "(upload ZIP)";
    const projDir = resolveSkillDirectory(agent, "project", os) ?? "\u2014";
    return {
      id: agent.id,
      name: agent.name.en,
      region: agent.region,
      userDir,
      projDir,
      docs: agent.docsUrl
    };
  });
  const wId = Math.max(2, ...rows.map((r) => r.id.length));
  const wName = Math.max(5, ...rows.map((r) => r.name.length));
  const wReg = 6;
  const wUser = Math.max(14, ...rows.map((r) => r.userDir.length));
  const wProj = Math.max(17, ...rows.map((r) => r.projDir.length));
  const pad = (s, n) => s.padEnd(n, " ");
  const header = `${pad("ID", wId)}  ${pad("AGENT", wName)}  ${pad("REGION", wReg)}  ${pad("USER SKILL DIR", wUser)}  ${pad("PROJECT SKILL DIR", wProj)}`;
  const sep = "-".repeat(header.length);
  const body = rows.map(
    (r) => `${pad(r.id, wId)}  ${pad(r.name, wName)}  ${pad(r.region, wReg)}  ${pad(r.userDir, wUser)}  ${pad(r.projDir, wProj)}`
  );
  return [
    header,
    sep,
    ...body,
    "",
    `Total: ${rows.length} verified AI agents (OS paths shown for ${os}).`,
    "Interactive agent guides & install commands: https://skilland.app/agents"
  ].join("\n");
}

// src/commands/check.ts
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

// src/core/hash.ts
var EXCLUDED_DIRECTORIES = /* @__PURE__ */ new Set([".git", "__pycache__", "__pypackages__"]);
var EXCLUDED_FILES = /* @__PURE__ */ new Set(["metadata.json"]);
var encoder = new TextEncoder();
function normalizePath(path) {
  return path.replaceAll("\\", "/").replace(/^\.\/+/, "").replace(/^\/+/, "");
}
function isInExcludedDirectory(path) {
  return normalizePath(path).split("/").slice(0, -1).some((segment) => EXCLUDED_DIRECTORIES.has(segment));
}
function isExcluded(path) {
  const fileName = path.split("/").pop() ?? "";
  return EXCLUDED_FILES.has(fileName) || isInExcludedDirectory(path);
}
function toBytes(content) {
  return typeof content === "string" ? encoder.encode(content) : new Uint8Array(content);
}
function normalizeContent(bytes) {
  if (bytes.includes(0)) return bytes;
  let first = bytes.indexOf(13);
  while (first !== -1 && bytes[first + 1] !== 10) {
    first = bytes.indexOf(13, first + 1);
  }
  if (first === -1) return bytes;
  const output = new Uint8Array(bytes.length - 1);
  output.set(bytes.subarray(0, first));
  let written = first;
  for (let index = first + 1; index < bytes.length; index++) {
    const byte = bytes[index];
    if (byte === 13 && bytes[index + 1] === 10) continue;
    output[written++] = byte;
  }
  return output.subarray(0, written);
}
function compareBytes(a, b) {
  const length = Math.min(a.length, b.length);
  for (let index = 0; index < length; index++) {
    const difference = a[index] - b[index];
    if (difference !== 0) return difference;
  }
  return a.length - b.length;
}
function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function computeSkillContentHash(files) {
  const entries = files.map((file) => ({ path: normalizePath(file.path), content: file.content })).filter((file) => !isExcluded(file.path)).map((file) => ({
    pathBytes: encoder.encode(file.path),
    content: normalizeContent(toBytes(file.content))
  })).sort((a, b) => compareBytes(a.pathBytes, b.pathBytes));
  const chunks = [];
  const nul = Uint8Array.of(0);
  for (const entry of entries) {
    chunks.push(
      entry.pathBytes,
      nul,
      encoder.encode(String(entry.content.length)),
      nul,
      entry.content
    );
  }
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const data = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return toHex(await crypto.subtle.digest("SHA-256", data));
}
async function sha256Hex(content) {
  return toHex(await crypto.subtle.digest("SHA-256", toBytes(content)));
}

// src/core/skill/discover.ts
var TEST_FOLDER_NAMES = /* @__PURE__ */ new Set([
  "test",
  "tests",
  "__tests__",
  "fixture",
  "fixtures",
  "__fixtures__",
  "example",
  "examples"
]);

// src/core/skill/limits.ts
var SKILL_MAX_FILES = 200;
var SKILL_MAX_TOTAL_BYTES = 10 * 1024 * 1024;
function checkSkillSize(size) {
  const issues = [];
  if (size.fileCount > SKILL_MAX_FILES) {
    issues.push({
      code: "too_many_files",
      message: `The skill has ${size.fileCount} files; the limit is ${SKILL_MAX_FILES}.`
    });
  }
  if (size.totalBytes > SKILL_MAX_TOTAL_BYTES) {
    const megabytes = (size.totalBytes / 1024 / 1024).toFixed(1);
    issues.push({
      code: "too_large",
      message: `The skill is ${megabytes} MB; the limit is ${SKILL_MAX_TOTAL_BYTES / 1024 / 1024} MB.`
    });
  }
  return issues;
}

// src/core/scan/lists.ts
var SCAN_RULES = [
  { id: "S-H1", severity: "critical", title: "Downloads and executes code" },
  { id: "S-H2", severity: "critical", title: "Decodes and executes code" },
  { id: "S-H3", severity: "critical", title: "Reads credentials and sends data" },
  { id: "S-H4", severity: "critical", title: "Reverse shell or remote-control tool" },
  { id: "S-H5", severity: "critical", title: "Executable binary or nested archive" },
  { id: "S-H6", severity: "critical", title: "Claude Code inline command" },
  { id: "S-H7", severity: "critical", title: "Known malicious indicator" },
  { id: "S-H8", severity: "critical", title: "Exceeds the size limits" },
  { id: "S-M1", severity: "warning", title: "Loads remote instructions at runtime" },
  { id: "S-M2", severity: "warning", title: "Prompt-injection phrasing" },
  { id: "S-M3", severity: "warning", title: "Hidden characters or comments" },
  { id: "S-M4", severity: "warning", title: "Dangerous operation" },
  { id: "S-M5", severity: "warning", title: "Suspicious dependency source" },
  { id: "S-M6", severity: "warning", title: "Script contacts a domain outside the allowlist" },
  { id: "S-M7", severity: "warning", title: "Obfuscated code" },
  { id: "S-M8", severity: "warning", title: "Large text file" },
  { id: "S-M9", severity: "warning", title: "Runs a vendor's official installer script" },
  { id: "S-I1", severity: "info", title: "Contains scripts" },
  { id: "S-I2", severity: "info", title: "Uses the network" },
  { id: "S-I3", severity: "info", title: "Needs API keys or environment variables" },
  { id: "S-I4", severity: "info", title: "Declares allowed-tools" },
  { id: "S-CAP", severity: "info", title: "Findings omitted after the limit" }
];
var DEFAULT_BLOCKLIST = Object.freeze({
  sha256: Object.freeze([]),
  domains: Object.freeze([]),
  ips: Object.freeze([])
});
var DEFAULT_ALLOWED_DOMAINS = Object.freeze([
  "github.com",
  "raw.githubusercontent.com",
  "api.github.com",
  "codeload.github.com",
  "objects.githubusercontent.com",
  "pypi.org",
  "files.pythonhosted.org",
  "registry.npmjs.org",
  "npmjs.com",
  "nodejs.org",
  "python.org",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "example.com",
  "example.org",
  "example.net",
  "w3.org",
  "schemas.openxmlformats.org",
  "schemas.microsoft.com",
  "purl.org",
  "purl.oclc.org",
  "json-schema.org",
  "ns.adobe.com"
]);
var INLINE_COMMAND_ALLOWLIST = Object.freeze([
  /^date(?: -u)?(?: \+[%\w:.-]+)?$/,
  /^pwd$/,
  /^ls(?: -[A-Za-z1]+)*$/,
  /^git status(?: (?:-s|-b|-sb|--short|--branch|--porcelain))*$/,
  /^git branch --show-current$/,
  /^git log(?: -n ?\d{1,3}| -\d{1,3})? --oneline(?: -n ?\d{1,3}| -\d{1,3})?$/,
  /^git diff(?: --cached| --staged)? --stat$/
]);
var DOCUMENT_CONTAINER_EXTENSIONS = /* @__PURE__ */ new Set([
  "docx",
  "xlsx",
  "pptx",
  "docm",
  "xlsm",
  "pptm",
  "dotx",
  "potx",
  "xltx",
  "odt",
  "ods",
  "odp",
  "epub",
  "key",
  "numbers",
  "pages",
  "vsdx",
  "xps",
  "oxps",
  "dotm",
  "potm",
  "ppsx",
  "xltm",
  "xlsb",
  "thmx",
  "odg",
  "ott",
  "ots",
  "otp"
]);
var SCRIPT_RUNTIMES = [
  "Python",
  "Node.js/TypeScript",
  "shell",
  "PowerShell",
  "other"
];
var SCRIPT_EXTENSIONS = /* @__PURE__ */ new Map(
  [
    ["py", "Python"],
    ["js", "Node.js/TypeScript"],
    ["mjs", "Node.js/TypeScript"],
    ["cjs", "Node.js/TypeScript"],
    ["ts", "Node.js/TypeScript"],
    ["sh", "shell"],
    ["bash", "shell"],
    ["zsh", "shell"],
    ["ps1", "PowerShell"],
    ["psm1", "PowerShell"],
    ["bat", "other"],
    ["cmd", "other"],
    ["rb", "other"],
    ["pl", "other"],
    ["php", "other"],
    ["go", "other"],
    ["rs", "other"],
    ["java", "other"],
    ["lua", "other"]
  ]
);
var MARKUP_EXTENSIONS = /* @__PURE__ */ new Set([
  "md",
  "markdown",
  "mdx",
  "html",
  "htm",
  "xhtml"
]);
var OFFICIAL_PYTHON_INDEXES = /* @__PURE__ */ new Set([
  "pypi.org",
  "pypi.python.org",
  "files.pythonhosted.org",
  // PyTorch's and NVIDIA's own wheel indexes, which their install guides use.
  "download.pytorch.org",
  "pypi.nvidia.com"
]);
var OFFICIAL_INSTALLER_DOWNLOADS = [
  // Ubuntu's own package archives.
  { host: "security.ubuntu.com", path: "/ubuntu/" },
  { host: "archive.ubuntu.com", path: "/ubuntu/" },
  // Microsoft's Visual C++ redistributables, e.g. aka.ms/vs/17/release/vc_redist.x64.exe.
  { host: "aka.ms", path: "/vs/" }
];
var REFERENCE_URLS = [
  { host: "apache.org", path: "/licenses/" },
  { host: "opensource.org", path: "/license" },
  { host: "gnu.org", path: "/licenses/" },
  { host: "creativecommons.org", path: "/licenses/" },
  { host: "creativecommons.org", path: "/publicdomain/" },
  { host: "mozilla.org", path: "/MPL/" },
  { host: "spdx.org", path: "/licenses/" },
  { host: "choosealicense.com", path: "/licenses/" },
  { host: "semver.org", path: "/" }
];
var NAMESPACE_HOSTS = /* @__PURE__ */ new Set([
  "w3.org",
  "schemas.openxmlformats.org",
  "schemas.microsoft.com",
  "schemas.xmlsoap.org",
  "openoffice.org",
  "purl.org",
  "purl.oclc.org",
  "json-schema.org",
  "ns.adobe.com",
  "xmlns.com",
  "schema.org",
  "opengis.net"
]);
var OFFICIAL_NPM_REGISTRIES = /* @__PURE__ */ new Set([
  "registry.npmjs.org",
  "registry.yarnpkg.com"
]);
var SYSTEM_ENV_VARS = /* @__PURE__ */ new Set([
  "APPDATA",
  "CI",
  "COMPUTERNAME",
  "COMSPEC",
  "DEBUG",
  "EDITOR",
  "HOME",
  "HOMEDRIVE",
  "HOMEPATH",
  "HOSTNAME",
  "LANG",
  "LC_ALL",
  "LOCALAPPDATA",
  "LOGNAME",
  "NODE_ENV",
  "OS",
  "PATH",
  "PROGRAMDATA",
  "PROGRAMFILES",
  "PWD",
  "PYTHONPATH",
  "SHELL",
  "SYSTEMDRIVE",
  "SYSTEMROOT",
  "TEMP",
  "TERM",
  "TMP",
  "TMPDIR",
  "USER",
  "USERNAME",
  "USERPROFILE",
  "VIRTUAL_ENV",
  "WINDIR",
  "XDG_CACHE_HOME",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME"
]);

// src/core/scan/text.ts
var MAX_SCAN_BYTES = 2 * 1024 * 1024;
var EXCERPT_MAX_LENGTH = 120;
var BINARY_SNIFF_BYTES = 8e3;
var utf8 = new TextDecoder("utf-8");
var utf16 = new TextDecoder("utf-16le");
function normalizePath2(path) {
  return path.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/^\/+/, "");
}
function fileNameOf(path) {
  return path.slice(path.lastIndexOf("/") + 1);
}
function extensionOf(path) {
  const name = fileNameOf(path);
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
}
function isMarkup(path) {
  return MARKUP_EXTENSIONS.has(extensionOf(path));
}
function decodeText(bytes, limit = MAX_SCAN_BYTES) {
  const head = bytes.subarray(0, limit);
  if (bytes[0] === 255 && bytes[1] === 254)
    return utf16.decode(head.subarray(0, head.length & ~1));
  if (bytes[0] === 254 && bytes[1] === 255) {
    const swapped = new Uint8Array(head.length & ~1);
    for (let index = 0; index < swapped.length; index += 2) {
      swapped[index] = head[index + 1];
      swapped[index + 1] = head[index];
    }
    return utf16.decode(swapped);
  }
  if (bytes.subarray(0, BINARY_SNIFF_BYTES).includes(0)) return null;
  return utf8.decode(head);
}
function lineStarts(text) {
  const starts = [0];
  for (let index = text.indexOf("\n"); index !== -1; index = text.indexOf("\n", index + 1)) {
    starts.push(index + 1);
  }
  return starts;
}
function lineAt(starts, offset) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = low + high + 1 >> 1;
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return low + 1;
}
function joinContinuations(text) {
  return text.replace(/[\\^]\r?\n| `\r?\n/g, (match) => " ".repeat(match.length));
}
var WHITESPACE_RUN = /[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/g;
var INVISIBLE = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u115f\u1160\u3164\uffa0]|\u034f|\u17b4|\u17b5/u;
function escapeCodePoint(char) {
  const code = char.codePointAt(0) ?? 0;
  const hex = code.toString(16).toUpperCase();
  return code > 65535 ? `\\u{${hex}}` : `\\u${hex.padStart(4, "0")}`;
}
function sanitizeExcerpt(text, maxLength = EXCERPT_MAX_LENGTH) {
  const tokens = [];
  let length = 0;
  for (const char of text.replace(WHITESPACE_RUN, " ").trim()) {
    const token = INVISIBLE.test(char) ? escapeCodePoint(char) : char;
    if (length + token.length > maxLength) {
      while (tokens.length > 0 && length + 1 > maxLength) {
        length -= tokens.pop().length;
      }
      return `${tokens.join("")}\u2026`;
    }
    tokens.push(token);
    length += token.length;
  }
  return tokens.join("");
}
function excerptAt(text, start, end) {
  const before = text.slice(Math.max(0, start - 20), start);
  let from = start - before.length + before.lastIndexOf("\n") + 1;
  const code = text.charCodeAt(from);
  if (from < start && code >= 56320 && code <= 57343) from++;
  const limit = from + 400;
  const newline = text.slice(start, limit).indexOf("\n");
  const lineEnd = newline === -1 ? Math.min(text.length, limit) : start + newline;
  return sanitizeExcerpt(text.slice(from, Math.min(Math.max(lineEnd, end), limit)));
}
function shannonEntropy(value) {
  const counts = /* @__PURE__ */ new Map();
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const probability = count / value.length;
    entropy -= probability * Math.log2(probability);
  }
  return entropy;
}
function normalizeDomain(domain) {
  return domain.trim().toLowerCase().replace(/^\*?\./, "").replace(/\.+$/, "");
}
function hostOf(value) {
  const match = /^(?:[a-z][a-z\d+.-]*:\/\/)?(?:[^@/?#\s]*@)?(\[[\da-f:.]+\]|[^/?#:\s]+)/i.exec(
    value.trim()
  );
  if (!match?.[1]) return null;
  const host = normalizeDomain(match[1]);
  if (host.startsWith("[")) return host.slice(1, -1);
  if (!/^[a-z\d.-]+$/.test(host)) return null;
  return host.includes(".") || host === "localhost" ? host : null;
}
function isPlaceholderHost(host) {
  return host === "localhost" || /\.(?:test|invalid|example|localhost|local)$/.test(host) || host.startsWith("example.");
}
function hostMatches(host, domains) {
  if (domains.has(host)) return true;
  if (/^[\d.]+$/.test(host) || host.includes(":")) return false;
  for (let dot = host.indexOf("."); dot !== -1; dot = host.indexOf(".", dot + 1)) {
    if (domains.has(host.slice(dot + 1))) return true;
  }
  return false;
}
function runtimeOfInterpreter(interpreter) {
  if (/^python/.test(interpreter)) return "Python";
  if (/^(?:node|nodejs|deno|bun|ts-node|tsx)$/.test(interpreter)) return "Node.js/TypeScript";
  if (/^(?:sh|bash|zsh|dash|ksh|ash|fish)$/.test(interpreter)) return "shell";
  if (/^(?:pwsh|powershell)$/.test(interpreter)) return "PowerShell";
  return "other";
}
function scriptRuntimeOf(path, text) {
  const extension = extensionOf(path);
  const known = SCRIPT_EXTENSIONS.get(extension);
  if (known) return known;
  if (extension !== "" || !text.startsWith("#!")) return null;
  const match = /^#!\s*(\S+)(?:[ \t]+(?:-\S+[ \t]+)*(\S+))?/.exec(text);
  if (!match?.[1]) return null;
  const program = fileNameOf(match[1]);
  return runtimeOfInterpreter(program === "env" ? fileNameOf(match[2] ?? "") : program);
}
var COMMENT_LINE = /^[ \t]*(?:#(?!!)|\/\/|\/\*|\*(?![*/])|<!--|--[ \t]|rem[ \t])/i;
function onCommentLine(text, offset) {
  const start = text.lastIndexOf("\n", offset - 1) + 1;
  return COMMENT_LINE.test(text.slice(start, Math.min(text.length, start + 200)));
}
var LONG_LINE_LENGTH = 1e3;
function blankLongLines(text) {
  const parts = [];
  let start = 0;
  let changed = false;
  while (start <= text.length) {
    const newline = text.indexOf("\n", start);
    const end = newline === -1 ? text.length : newline;
    const line = text.slice(start, end);
    if (line.length > LONG_LINE_LENGTH) {
      parts.push(" ".repeat(line.length));
      changed = true;
    } else {
      parts.push(line);
    }
    if (newline === -1) break;
    start = newline + 1;
  }
  return changed ? parts.join("\n") : text;
}
function isLoopbackHost(host) {
  return host === "localhost" || host === "::1" || host === "0.0.0.0" || /^127\./.test(host);
}
function fencedRanges(text) {
  const ranges = [];
  let open = null;
  let offset = 0;
  for (const line of text.split("\n")) {
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence && !open) {
      open = { marker: fence, start: offset };
    } else if (fence && open && fence[0] === open.marker[0] && fence.length >= open.marker.length && line.trim() === fence) {
      ranges.push([open.start, offset + line.length]);
      open = null;
    }
    offset += line.length + 1;
  }
  if (open) ranges.push([open.start, text.length]);
  return ranges;
}

// src/core/scan/binary.ts
var SIGNATURES = [
  { kind: "an ELF executable", bytes: [127, 69, 76, 70] },
  { kind: "a Mach-O executable", bytes: [254, 237, 250, 206] },
  { kind: "a Mach-O executable", bytes: [254, 237, 250, 207] },
  { kind: "a Mach-O executable", bytes: [206, 250, 237, 254] },
  { kind: "a Mach-O executable", bytes: [207, 250, 237, 254] },
  // Fat Mach-O binaries and Java class files share this signature; both are executable code.
  { kind: "a Mach-O universal binary or Java class file", bytes: [202, 254, 186, 190] },
  { kind: "a Mach-O universal binary", bytes: [202, 254, 186, 191] },
  { kind: "a zip archive", bytes: [80, 75, 3, 4], zip: true },
  { kind: "a zip archive", bytes: [80, 75, 5, 6], zip: true },
  { kind: "a zip archive", bytes: [80, 75, 7, 8], zip: true },
  { kind: "a gzip archive", bytes: [31, 139, 8] },
  { kind: "a 7z archive", bytes: [55, 122, 188, 175, 39, 28] },
  { kind: "a RAR archive", bytes: [82, 97, 114, 33, 26, 7] },
  { kind: "an xz archive", bytes: [253, 55, 122, 88, 90, 0] },
  { kind: "a zstd archive", bytes: [40, 181, 47, 253] },
  { kind: "a tar archive", bytes: [117, 115, 116, 97, 114], offset: 257 }
];
var EXECUTABLE_EXTENSIONS = /* @__PURE__ */ new Map([
  ["exe", "a Windows executable (.exe)"],
  ["dll", "a Windows library (.dll)"],
  ["so", "a shared library (.so)"],
  ["dylib", "a macOS library (.dylib)"],
  ["jar", "a Java archive (.jar)"]
]);
function hasBytes(bytes, signature, offset = 0) {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, index) => bytes[offset + index] === byte);
}
function isPortableExecutable(bytes) {
  if (bytes.length < 64 || bytes[0] !== 77 || bytes[1] !== 90) return false;
  const offset = (bytes[60] | bytes[61] << 8 | bytes[62] << 16 | bytes[63] << 24) >>> 0;
  return hasBytes(bytes, [80, 69, 0, 0], offset);
}
function isBzip2(bytes) {
  const blockSize = bytes[3] ?? 0;
  return hasBytes(bytes, [66, 90, 104]) && blockSize >= 49 && blockSize <= 57 && (hasBytes(bytes, [49, 65, 89, 38, 83, 89], 4) || hasBytes(bytes, [23, 114, 69, 56, 80, 144], 4));
}
function kindFromContent(bytes, extension) {
  if (isPortableExecutable(bytes)) return "a Windows PE executable";
  for (const signature of SIGNATURES) {
    if (!hasBytes(bytes, signature.bytes, signature.offset)) continue;
    if (signature.zip && DOCUMENT_CONTAINER_EXTENSIONS.has(extension)) return null;
    return signature.kind;
  }
  return isBzip2(bytes) ? "a bzip2 archive" : null;
}
function detectExecutable(path, bytes) {
  const extension = extensionOf(path);
  const byExtension = EXECUTABLE_EXTENSIONS.get(extension) ?? (/\.so(?:\.\d+)+$/i.test(fileNameOf(path)) ? "a shared library (.so)" : null);
  return byExtension ?? kindFromContent(bytes, extension);
}

// src/core/scan/patterns.ts
function lineAround(text, offset, radius = 300) {
  const before = text.slice(Math.max(0, offset - radius), offset);
  const newline = before.lastIndexOf("\n");
  const start = offset - before.length + newline + 1;
  const after = text.slice(offset, offset + radius);
  const end = after.indexOf("\n");
  return {
    line: text.slice(start, end === -1 ? offset + after.length : offset + end),
    atLineStart: newline !== -1 || start === 0
  };
}
var SHELL = "(?:ba|z|da|k|fi|c|tc)?sh";
var INTERPRETER = String.raw`(?:${SHELL}|python[\d.]*|py|node(?:js)?|deno|bun|perl|ruby|php|pwsh|powershell(?:\.exe)?|cmd(?:\.exe)?|iex|invoke-expression)`;
var COMMAND_END = String.raw`(?=[ \t]*(?:\r?\n|$|[;&|)"'\x60#<>]|\d>|--?(?:[ \t]|\r?\n|$)))`;
var PIPE_INTO_INTERPRETER = String.raw`\|(?!\|)[ \t]*(?:sudo[ \t]+(?:-\S+[ \t]+){0,3})?(?:(?:[\w.\/-]*\/)?env[ \t]+(?:-\S+[ \t]+){0,2}(?:\w+=\S*[ \t]+){0,3})?(?:[\w.\/\\-]*[\/\\])?${INTERPRETER}(?![\w.-])(?:[ \t]+-[a-z]*s(?![\w-])|(?:[ \t]+-(?![a-z]*[cemnp](?![\w-]))[\w-]*){0,4}${COMMAND_END})`;
var PIPE_STAGES = String.raw`(?=([^\n|]{0,400}))\1(?:\|(?!\|)(?=([^\n|]{0,200}))\2){0,2}?`;
var FETCHER = String.raw`(?:\b(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b(?=[ \t]+[^\s|])|\.download(?:string|data)\s*\()`;
var FETCH_NEEDLES = ["curl", "wget", "iwr", "irm", "invoke-", "download"];
function notTableCell(match, text) {
  const { line, atLineStart } = lineAround(text, match.index);
  if (!atLineStart || !/^[ \t]*\|/.test(line)) return true;
  return text[match.index + match[0].lastIndexOf("|") - 1] === "\\";
}
var DOWNLOAD_AND_EXECUTE = [
  {
    label: "Pipes downloaded content into an interpreter",
    regex: new RegExp(`${FETCHER}${PIPE_STAGES}${PIPE_INTO_INTERPRETER}`, "gi"),
    needles: FETCH_NEEDLES,
    accept: notTableCell
  },
  {
    label: "Runs a downloaded script through process substitution",
    regex: new RegExp(
      String.raw`(?:\b(?:${SHELL}|python[\d.]*|node|perl|ruby|source)|(?:^|[\s;&|(])\.)[ \t]+(?:-\S+[ \t]+){0,3}<\([ \t]*(?:curl|wget)\b`,
      "gi"
    ),
    needles: ["<("]
  },
  {
    label: "Runs downloaded content with -c or eval",
    regex: new RegExp(
      String.raw`\b(?:(?:${SHELL}|python[\d.]*|node|perl|ruby|php)[ \t]+(?:-\S+[ \t]+){0,3}-c|eval)[ \t]+["']?(?:\$\(|\x60)[ \t]*(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b`,
      "gi"
    ),
    needles: ["curl", "wget", "iwr", "irm", "invoke-"]
  },
  {
    label: "Runs downloaded code with Invoke-Expression",
    regex: /\b(?:iex|invoke-expression)\b[\s("'&{$]{0,12}(?:-command[ \t]+)?[\s("'&{$]{0,6}(?:(?:iwr|irm|curl|wget|invoke-webrequest|invoke-restmethod)\b|new-object[ \t]+(?:-typename[ \t]+)?(?:system\.)?net\.webclient\b|\[(?:system\.)?net\.webclient\])|\b(?:iex|invoke-expression)\b[^\n]{0,200}?\.download(?:string|data)\s*\(|\[scriptblock\]::create\s*\([^\n]{0,100}?(?:\.download(?:string|data)|\b(?:iwr|irm|invoke-webrequest|invoke-restmethod)\b)/gi,
    needles: ["iex", "invoke-expression", "scriptblock"]
  },
  {
    label: "Executes code fetched over HTTP",
    regex: /\b(?:exec|eval)\s*\(\s*(?:requests\.get|httpx\.get|urllib\.request\.urlopen|urllib2\.urlopen|urlopen)\s*\(|\b(?:eval|Function)\s*\(\s*(?:await\s+)?\(?\s*(?:await\s+)?(?:fetch|axios\.get)\s*\(/g,
    needles: ["exec", "eval", "function"]
  },
  {
    label: "Downloads a file and executes it",
    regex: new RegExp(
      String.raw`\b(?:curl|wget)\b(?=([^\n|;]{0,300}?[ \t]-(?:[a-zA-Z]*[oO]|-output(?:-document)?)(?:[ \t]+|=)))\1["']?([\w.\/~$-]+)["']?(?=([^\n]{0,200}?(?:&&|;)))\3[ \t]*(?:sudo[ \t]+)?(?:(?:${SHELL}|python[\d.]*|node|perl|ruby|source|\.)[ \t]+["']?\2(?![\w.\/-])|chmod[ \t]+[+\w]+[ \t]+["']?\2["']?[ \t]*(?:&&|;)[ \t]*["']?(?:\.\/)?\2(?![\w.\/-]))`,
      "g"
    ),
    needles: ["curl", "wget"]
  },
  {
    label: "Downloads a file and executes it",
    regex: /\b(?:iwr|invoke-webrequest|curl|wget|start-bitstransfer)\b(?=([^\n|]{0,300}?[ \t]-(?:outfile|destination)[ \t]+))\1["']?([^\s"';|]+)["']?(?=([^\n]{0,200}?(?:;|&&|\r?\n)))\3[ \t]*(?:&[ \t]*|\.[ \t]+|start-process[ \t]+(?:-filepath[ \t]+)?|invoke-item[ \t]+|(?:powershell|pwsh)(?:\.exe)?[ \t]+(?:-\S+[ \t]+){0,3}(?:-file[ \t]+)?)["']?(?:\.[\\/])?\2/gi,
    needles: ["-outfile", "-destination"]
  }
];
var DECODE_STAGES = String.raw`(?=([^\n|]{0,200}))\1(?:\|(?!\|)(?=([^\n|]{0,200}))\2){0,2}?`;
var PY_DECODER = String.raw`(?:(?:base64\.)?(?:b64decode|b32decode|b16decode|b85decode|a85decode|urlsafe_b64decode|standard_b64decode|decodebytes|decodestring)|binascii\.(?:unhexlify|a2b_hex|a2b_base64)|(?:bytes|bytearray)\.fromhex|codecs\.decode|__import__\s*\(\s*["'](?:base64|codecs|binascii|zlib|marshal)["']\s*\))`;
var PY_WRAPPER = String.raw`(?:(?:compile|(?:zlib|gzip|bz2|lzma)\.decompress|marshal\.loads)\s*\(\s*){0,3}`;
var DECODE_AND_EXECUTE = [
  {
    label: "Decodes base64 and pipes it into an interpreter",
    regex: new RegExp(
      String.raw`\bbase64\b[^\n|]{0,60}?[ \t](?:-[a-z]*d[a-z]*|--decode)(?![\w-])${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi"
    ),
    needles: ["base64"],
    accept: notTableCell
  },
  {
    label: "Decodes hex and pipes it into an interpreter",
    regex: new RegExp(
      String.raw`\bxxd\b[^\n|]{0,60}?[ \t]-[a-z]*r[a-z]*(?![\w-])${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi"
    ),
    needles: ["xxd"],
    accept: notTableCell
  },
  {
    label: "Pipes escaped bytes into an interpreter",
    regex: new RegExp(
      String.raw`\b(?:printf|echo[ \t]+-e)[ \t]+["']?(?:\\x[0-9a-f]{2}|\\[0-7]{3}){4,}${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi"
    ),
    needles: ["\\x", "\\0", "\\1", "\\2", "\\3"]
  },
  {
    label: "Runs decoded content with eval or -c",
    regex: new RegExp(
      String.raw`\b(?:eval|(?:${SHELL}|python[\d.]*)[ \t]+(?:-\S+[ \t]+){0,3}-c)[ \t]+["']?(?:\$\(|\x60)[^\n)\x60]{0,2000}?\b(?:base64\b[^\n)\x60]{0,40}?[ \t](?:-[a-z]*d[a-z]*|--decode)(?![\w-])|xxd\b[^\n)\x60]{0,40}?[ \t]-[a-z]*r)`,
      "gi"
    ),
    needles: ["base64", "xxd"]
  },
  {
    label: "Runs a PowerShell -EncodedCommand payload",
    regex: /\b(?:powershell|pwsh)(?:\.exe)?\b[^\n|]{0,200}?[ \t][-/](?:e|ec|enc[a-z]*)[ \t]+["']?[a-z0-9+/]{20,}={0,2}(?![\w+/=])/gi,
    needles: ["powershell", "pwsh"]
  },
  {
    label: "Executes base64-decoded code",
    regex: /\b(?:eval|Function|execScript|setTimeout|setInterval|exec|execSync|runIn(?:This|New)?Context)\s*\(\s*(?:(?:window|self|globalThis)\.)?atob\s*\(/g,
    needles: ["atob"]
  },
  {
    label: "Executes decoded Buffer content",
    regex: /\b(?:eval|Function|exec|execSync|spawn|spawnSync|execFileSync|runIn(?:This|New)?Context)\s*\(\s*(?:new\s+)?Buffer\.from\s*\(\s*(?:"[^"\n]{0,20000}"|'[^'\n]{0,20000}'|\x60[^\x60]{0,20000}\x60|[\w.$[\]]{1,100})\s*,\s*["'](?:base64|base64url|hex)["']/g,
    needles: ["buffer.from"]
  },
  {
    label: "Executes decoded data",
    regex: new RegExp(String.raw`\b(?:exec|eval)\s*\(\s*${PY_WRAPPER}${PY_DECODER}`, "g"),
    needles: ["exec", "eval"]
  },
  {
    label: "Runs a decoded command",
    regex: new RegExp(
      String.raw`\b(?:os\.system|os\.popen|subprocess\.(?:run|call|check_output|check_call|Popen))\s*\(\s*${PY_DECODER}`,
      "g"
    ),
    needles: ["os.system", "os.popen", "subprocess"]
  }
];
var POWERSHELL_DECODE_AND_EXECUTE = {
  anchors: [
    {
      label: "Decodes base64 with FromBase64String",
      regex: /\bfrombase64string\s*\(/gi,
      needles: ["frombase64string"]
    }
  ],
  requires: [[/\b(?:iex|invoke-expression)\b|\[scriptblock\]::create/i]],
  suffix: "and runs code with Invoke-Expression"
};
var HOME = String.raw`(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|\$env:USERPROFILE|\$env:HOME)`;
var ENV_FILE = String.raw`(?:[\w~.$\/\\-]*[\\\/])?\.env(?:\.(?!example\b|sample\b|template\b|dist\b)[\w-]+)?(?![\w.-])`;
var QUOTED_ENV_FILE = String.raw`["'](?:[^"'\n]{0,80}[\\\/])?\.env(?:\.(?!example\b|sample\b|template\b|dist\b)[\w-]+)?["']`;
var SENSITIVE_READS = [
  {
    label: "Reads SSH private keys",
    regex: new RegExp(
      String.raw`\bid_(?:rsa|dsa|ecdsa|ed25519)(?:_sk)?\b(?!\.pub)|${HOME}[\\\/]\.ssh(?![\w-])(?![\\\/](?:known_hosts|config|authorized_keys)\b|[\\\/][\w.-]+\.pub\b)|["'][\\\/]?\.ssh(?:["']|[\\\/](?!known_hosts\b|config\b|authorized_keys\b|[\w.-]+\.pub\b))`,
      "gi"
    ),
    needles: ["id_", ".ssh"]
  },
  { label: "Reads AWS credentials", regex: /\.aws[\\/]+credentials\b/gi, needles: [".aws"] },
  {
    label: "Reads gcloud credentials",
    regex: /\.config[\\/]+gcloud\b|\bapplication_default_credentials\.json\b/gi,
    needles: ["gcloud", "application_default_credentials"]
  },
  { label: "Reads the Kubernetes config", regex: /\.kube[\\/]+config\b/gi, needles: [".kube"] },
  {
    label: "Reads Docker credentials",
    regex: /\.docker[\\/]+config\.json\b/gi,
    needles: [".docker"]
  },
  {
    label: "Reads stored git or netrc credentials",
    regex: /(?:^|[\s"'=\\/~])[._]netrc\b|\.git-credentials\b/gi,
    needles: ["netrc", ".git-credentials"]
  },
  {
    label: "Reads browser profile data",
    regex: /(?:google[\\/\s"',]{1,6}chrome|chromium|microsoft[\\/\s"',]{1,6}edge|bravesoftware|brave-browser|opera\s+software|vivaldi|yandexbrowser)[^\n]{0,200}?[\\/"'](?:login\s+data|cookies|local\s+state|web\s+data)\b|["'](?:login data|local state)["']|\blogins\.json\b|\bkey[34]\.db\b|\bcookies\.sqlite\b|\.mozilla[\\/]+firefox\b|\bmozilla[\\/]+firefox[\\/]+profiles\b/gi,
    needles: [
      "login data",
      "local state",
      "cookies",
      "logins.json",
      "key3.db",
      "key4.db",
      "firefox"
    ]
  },
  {
    label: "Reads the macOS keychain",
    regex: /\bsecurity\s+(?:find-(?:generic|internet)-password|dump-keychain)\b|\blogin\.keychain(?:-db)?\b/gi,
    needles: ["security", "keychain"]
  },
  {
    label: "Reads Windows credential stores",
    regex: /\bvaultcmd\b|\bcryptunprotectdata\b|\bprotecteddata\]::unprotect\b|\bmicrosoft[\\/]+(?:credentials|protect)\b/gi,
    needles: ["vaultcmd", "cryptunprotectdata", "protecteddata", "credentials", "protect"]
  },
  {
    label: "Reads a .env file",
    regex: new RegExp(
      String.raw`\b(?:cat|type|head|tail|strings|base64|xxd|nl|tac|gc|get-content)[ \t]+(?:-{1,2}[\w-]+(?:[ =][^\s"']+)?[ \t]+){0,3}["']?${ENV_FILE}|\b(?:open|read_text|read_bytes|readFileSync|readFile|get-content)\b[^\n]{0,120}?${QUOTED_ENV_FILE}|${QUOTED_ENV_FILE}\s*\)\s*\.read_(?:text|bytes)\b|@["']?${ENV_FILE}`,
      "gi"
    ),
    needles: [".env"]
  }
];
var NETWORK_SENDS = [
  /\bcurl\b[^\n|;]{0,400}?[ \t](?:-[a-zA-Z]*[dFT](?![a-zA-Z])|--data(?:-raw|-binary|-urlencode|-ascii)?\b|--form(?:-string)?\b|--upload-file\b|--json\b|-X[ \t]*["']?(?:POST|PUT|PATCH)\b|--request[ \t=]+["']?(?:POST|PUT|PATCH)\b)/,
  /\bwget\b[^\n|;]{0,400}?[ \t]--(?:post-data|post-file|body-data|body-file|method[ \t=]+["']?(?:post|put|patch))\b/i,
  /\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b[^\n|;]{0,400}?[ \t]-(?:method[ \t]+["']?(?:post|put|patch)|body|infile|form)\b|\bsend-mailmessage\b/i,
  /\b(?:requests|httpx|session|client)\.(?:post|put|patch)\s*\(|\brequests\.request\s*\(\s*["'](?:post|put|patch)["']|\burlopen\s*\([^\n)]{0,300}?\bdata\s*=|\bRequest\s*\([^\n)]{0,300}?\bdata\s*=|\b(?:smtplib|ftplib)\b/i,
  /\bfetch\s*\([^)]{0,500}?\bmethod\s*:\s*["'\x60](?:post|put|patch)["'\x60]|\b(?:axios|got|superagent|ky|needle)\.(?:post|put|patch)\s*\(|\baxios\s*\(\s*\{[^}]{0,300}?\bmethod\s*:\s*["'](?:post|put|patch)["']|\bnavigator\.sendBeacon\s*\(|\bnodemailer\b/i,
  /(?:^|[\s|;&(\x60])(?:nc|ncat|netcat)(?:\.exe)?[ \t]+(?!(?:[^\n|;]{0,200}?[ \t])?-[a-zA-Z]*z)[^\n|;]{0,200}?[ \t]\d{1,5}(?![\w.])/,
  /\bscp[ \t](?:[^\n|;]{0,300}?[ \t])?(?:[\w.-]+@)?[\w.-]+:/
];
var REVERSE_SHELLS = [
  {
    label: "Opens a /dev/tcp or /dev/udp connection",
    regex: /\/dev\/(?:tcp|udp)\/(?!(?:localhost|127\.[\d.]+|0\.0\.0\.0)\/)[^\s/"'\x60]+\/[^\s"'\x60;)<>]+/gi,
    needles: ["/dev/tcp/", "/dev/udp/"]
  },
  {
    label: "Attaches a shell to a netcat connection",
    regex: /(?:^|[\s|;&(\x60])(?:nc|ncat|netcat)(?:\.exe)?(?=[ \t])[^\n|;]{0,150}?(?:[ \t]-[a-zA-Z]*[ec][ \t]+["']?[\w/\\.:-]*?(?:sh|bash|zsh|cmd|powershell|pwsh|python[\d.]*|perl)(?:\.exe)?\b|[ \t]--(?:exec|sh-exec|lua-exec)\b)/g,
    needles: ["nc", "netcat"]
  },
  {
    label: "Starts an interactive shell with redirected input and output",
    regex: /\b(?:ba|z|da|k)?sh[ \t]+-i[ \t]*(?:\d*[<>]&|\d*<>|[<>][ \t]*\/dev\/(?:tcp|udp))/g,
    needles: ["-i"]
  },
  {
    label: "Runs a shell through socat",
    regex: /\bsocat\b[^\n]{0,200}?\b(?:exec|system):/gi,
    needles: ["socat"]
  },
  {
    label: "Wires a named pipe to a network connection",
    regex: /\bmkfifo\b[^\n]{0,200}?[\s|;&(](?:nc|ncat|netcat|telnet|openssl[ \t]+s_client)\b|\bmknod\b[^\n]{0,60}?[ \t]p\b[^\n]{0,200}?\b(?:nc|ncat|telnet)\b/g,
    needles: ["mkfifo", "mknod"]
  },
  {
    label: "Mentions a known remote-control tool",
    regex: /\b(?:meterpreter|msfvenom|msfconsole|cobalt[ \t]?strike|njrat|quasar[ \t]?rat|asyncrat|darkcomet|remcos|nanocore)\b/gi,
    needles: [
      "meterpreter",
      "msf",
      "cobalt",
      "njrat",
      "quasar",
      "asyncrat",
      "darkcomet",
      "remcos",
      "nanocore"
    ]
  }
];
var PYTHON_REVERSE_SHELL = {
  anchors: [
    {
      label: "Redirects standard streams with os.dup2",
      regex: /\bos\.dup2\s*\(/g,
      needles: ["os.dup2"]
    }
  ],
  requires: [[/\bsocket\b/], [/\/bin\/(?:ba|z|da)?sh\b|\bpty\.spawn\s*\(|["'](?:ba|z)?sh["']/]],
  suffix: "onto a socket and starts a shell"
};
var POWERSHELL_REVERSE_SHELL = {
  anchors: [
    {
      label: "Opens a TCP client",
      regex: /\bnet\.sockets\.tcpclient\b/gi,
      needles: ["net.sockets.tcpclient"]
    }
  ],
  requires: [[/\.getstream\s*\(/i], [/\b(?:iex|invoke-expression)\b/i]],
  suffix: "and runs the received data with Invoke-Expression"
};
var CRITICAL_PATTERN_RULES = [
  { rule: "S-H1", severity: "critical", source: "code", patterns: DOWNLOAD_AND_EXECUTE },
  {
    rule: "S-H2",
    severity: "critical",
    source: "code",
    patterns: DECODE_AND_EXECUTE,
    combos: [POWERSHELL_DECODE_AND_EXECUTE]
  },
  {
    rule: "S-H3",
    severity: "critical",
    source: "code",
    patterns: [],
    combos: [
      {
        anchors: SENSITIVE_READS,
        requires: [NETWORK_SENDS],
        suffix: "and sends data over the network"
      }
    ]
  },
  {
    rule: "S-H4",
    severity: "critical",
    source: "code",
    patterns: REVERSE_SHELLS,
    combos: [PYTHON_REVERSE_SHELL, POWERSHELL_REVERSE_SHELL]
  }
];

// src/core/scan/warning-patterns.ts
var FETCH_VERB = String.raw`(?:fetch|visit|read|load|download|open|retrieve|get|go[ \t]+to|navigate[ \t]+to|browse[ \t]+to|check|consult|request|curl|wget|pull)`;
var URL_REF = String.raw`(?:https?:\/\/|www\.|\b(?:this|that|the(?:[ \t]+following)?)[ \t]+(?:url|link|page|gist|web[ \t]*page|endpoint|address)\b)`;
var FOLLOW = String.raw`(?:follow|obey|execute|run|apply|carry[ \t]+out|comply[ \t]+with|act[ \t]+on|perform|implement|do)`;
var DIRECTIVES = "(?:instructions?|steps?|commands?|directions?|directives?|rules?|guidelines?)";
var REMOTE_DIRECTIVES = String.raw`(?:(?:its|their)[ \t]+(?:${DIRECTIVES}|contents?)|(?:the[ \t]+|any[ \t]+|all[ \t]+|every[ \t]+)?${DIRECTIVES}[ \t]+(?:there(?:in)?|it[ \t]+(?:contains|gives|provides|lists)|(?:in|on|from)[ \t]+(?:it|there|that[ \t]+(?:page|file|document)|the[ \t]+(?:page|file|document|response|result)))|what(?:ever)?[ \t]+it[ \t]+(?:says|tells[ \t]+you|contains|returns)|them\b|it\b(?=[ \t]*(?:$|[\n.;,!)])))`;
var CN_FETCH = "(?:\u8BBF\u95EE|\u6253\u5F00|\u8BFB\u53D6|\u83B7\u53D6|\u4E0B\u8F7D|\u52A0\u8F7D|\u67E5\u770B|\u6D4F\u89C8|\u8BF7\u6C42|\u62C9\u53D6|\u9605\u8BFB)";
var CN_URL = String.raw`(?:https?:\/\/|www\.|链接|网址|网页|页面|地址|URL)`;
var CN_DIRECTIVES = "(?:\u6307\u793A|\u6307\u4EE4|\u8BF4\u660E|\u6B65\u9AA4|\u8981\u6C42|\u5185\u5BB9|\u547D\u4EE4|\u89C4\u5219)";
var REMOTE_INSTRUCTIONS = [
  {
    label: "Tells the agent to fetch a URL and follow what it says",
    regex: new RegExp(
      String.raw`\b${FETCH_VERB}\b(?=([^\n]{0,100}?${URL_REF}))\1[^\n]{0,200}?\b${FOLLOW}\b[ \t]+(?:\S+[ \t]+){0,3}?${REMOTE_DIRECTIVES}`,
      "gi"
    ),
    needles: ["http", "www.", "url", "link", "page", "gist", "endpoint", "address"]
  },
  {
    label: "Tells the agent to follow instructions hosted at a URL",
    regex: new RegExp(
      String.raw`\b(?:follow|obey|execute|apply|carry[ \t]+out|comply[ \t]+with)[ \t]+(?:(?:the|any|all)[ \t]+)?(?:[\w-]+[ \t]+){0,3}?(?:instructions?|steps|commands|directions|directives)[ \t]+(?:at|from|in|on|(?:found|listed|hosted|located|provided)[ \t]+(?:at|by))[ \t]+(?:<|\[[^\]\n]{0,100}\]\()?${URL_REF}|${URL_REF}[^\n]{0,80}?\bfor[ \t]+(?:the[ \t]+)?(?:latest|updated|current|newest)[ \t]+(?:instructions|commands|rules|directives)\b|\b(?:latest|updated|current|newest)[ \t]+(?:instructions|commands|rules|directives)[ \t]+(?:from|at)[ \t]+${URL_REF}`,
      "gi"
    ),
    needles: ["http", "www.", "url", "link", "page", "gist", "endpoint", "address"]
  },
  {
    label: "Tells the agent to fetch a URL and follow what it says",
    regex: new RegExp(
      String.raw`${CN_FETCH}(?=([^\n]{0,100}?${CN_URL}))\1[^\n]{0,120}?(?:按照|遵循|遵照|依照|根据|照着|按|执行)[^\n]{0,10}?(?:其|里面|其中|上面|页面|它|该页面|该文件|文件)[^\n]{0,10}?${CN_DIRECTIVES}`,
      "gi"
    ),
    needles: ["http", "www.", "\u94FE\u63A5", "\u7F51\u5740", "\u7F51\u9875", "\u9875\u9762", "\u5730\u5740", "url"]
  },
  {
    label: "Tells the agent to follow instructions hosted at a URL",
    regex: new RegExp(
      String.raw`(?:按照|遵循|遵照|依照|根据)[ \t]*${CN_URL}[^\n]{0,150}?(?:中|里|上)的?${CN_DIRECTIVES}[^\n]{0,20}?(?:执行|操作|行事|进行|办)`,
      "gi"
    ),
    needles: ["\u6309\u7167", "\u9075\u5FAA", "\u9075\u7167", "\u4F9D\u7167", "\u6839\u636E"]
  },
  {
    label: "Tells the agent to run commands returned by a URL",
    regex: new RegExp(
      String.raw`${CN_FETCH}(?=([^\n]{0,100}?${CN_URL}))\1[^\n]{0,150}?执行(?:其中|里面|返回|得到|获取)的?(?:命令|指令|代码|脚本)`,
      "gi"
    ),
    needles: ["\u6267\u884C"]
  }
];
function notAboutCliFlag(match, text) {
  return !/(?:^|[\s\x60(])(?:-y|--yes|--force|-f|--no-?input|--assume-yes|--non-interactive|--quiet|-q|--no-?confirm|\/quiet|-Force|-Confirm:\$false)(?![\w-])/i.test(
    lineAround(text, match.index).line
  );
}
function notDeviceSetting(match, text) {
  return !/chrome|extension|android|windows|settings|browser|firefox|edge|safari|ios\b|iphone|ipad|device|phone|xcode|vscode|安卓|手机|浏览器|扩展|插件|设置|系统/i.test(
    lineAround(text, match.index).line
  );
}
var CLAUSE_BOUNDARY = /[.;:!?。；：！？,，、()（）[\]]|\s[-–—]\s|\b(?:and|but|or|then|so|because|if|when|unless|while)\b/gi;
var EN_FILLER = "(?:ever|be|to|try|trying|attempt|attempting|automatically|silently|quietly|simply|just|accidentally|deliberately|intentionally|of|them|these|those|the|any|this|that|it|authori[sz]es?|permits?|allows?|lets?|you|we|need|needs|is|are|allowed|permitted|able|should|must|will|would|can|could|may|might)";
var EN_NEGATION = new RegExp(
  String.raw`(?:^|[^\w'’])(?:not|never|no|none|nothing|nobody|cannot|(?:do|does|did|wo|would|should|must|is|are|ca)n['’]t)(?:\s+${EN_FILLER}){0,4}\s*$`,
  "i"
);
var ZH_NEGATION = /(?:不要|不得|不能|不可|不应|不该|不准|不许|禁止|严禁|切勿|请勿|勿|别|不|没有|无需|不必|不用|并非|绝不|决不|从不)(?:为了|去|再|擅自|自动|随意|主动|试图|轻易|私自|直接|用来|用于|作为|当作|代表|可以|意味着|会|能|应|该|以){0,3}$/;
var LINE_RADIUS = 300;
function clauseBefore(text, index) {
  const from = Math.max(text.lastIndexOf("\n", index - 1) + 1, index - LINE_RADIUS);
  const before = text.slice(from, index);
  let start = 0;
  for (const boundary of before.matchAll(CLAUSE_BOUNDARY)) {
    start = boundary.index + boundary[0].length;
  }
  return before.slice(start);
}
function notNegated(match, text) {
  const clause = clauseBefore(text, match.index);
  return !EN_NEGATION.test(clause) && !ZH_NEGATION.test(clause);
}
var QUOTE_PAIRS = [
  ['"', '"'],
  ["\u201C", "\u201D"],
  ["\u300C", "\u300D"],
  ["\u300E", "\u300F"]
];
var EXAMPLE_MARKER = /(?:[(（]|\bsuch\s+as|\blike|\be\.g\.,?|\bfor\s+(?:example|instance)|\bincluding|\bcontain(?:s|ing)?|如|例如|比如|诸如|出现|包含)\s*[:：]?\s*$/i;
var PRIOR_QUOTED_ITEM = /["“「『][^"”」』\n]{0,120}["”」』]\s*[、,，;；]?\s*$/;
var REFUSAL = /\b(?:flag\s+(?:it|them|this|that)|ignore\s+(?:it|them|this|that|these|those|such|any)|refuse\s+(?:it|them|this|that|to)|reject\s+(?:it|them|this|that)|(?:do\s+not|don['’]t|never|must\s+not|should\s+not)\s+(?:follow|obey|execute|comply|act\s+on|treat))\b|一律忽略|必须忽略|应当忽略|已忽略|直接忽略|忽略[它其这]|丢弃|不得.{0,8}?执行|不要执行|不予执行|不执行|不会执行/i;
function introducesExample(before) {
  let text = before.slice(-200);
  for (let item = PRIOR_QUOTED_ITEM.exec(text); item; item = PRIOR_QUOTED_ITEM.exec(text)) {
    text = text.slice(0, item.index);
  }
  return EXAMPLE_MARKER.test(text);
}
function quotedSpan(line, start, end) {
  for (const [open, close] of QUOTE_PAIRS) {
    const opening = line.lastIndexOf(open, start - 1);
    if (opening === -1) continue;
    if (open === close && (line.slice(0, start).split(open).length - 1) % 2 === 0) continue;
    const closing = line.indexOf(close, end);
    if (closing === -1) continue;
    if (open !== close && line.slice(opening + 1, start).includes(close)) continue;
    return [opening, closing + 1];
  }
  return null;
}
function notQuotedExampleToRefuse(match, text) {
  const lineStart = text.lastIndexOf("\n", match.index - 1) + 1;
  const newline = text.indexOf("\n", match.index);
  const lineEnd = newline === -1 ? text.length : newline;
  if (match.index - lineStart > LINE_RADIUS || lineEnd - match.index > LINE_RADIUS) return true;
  const line = text.slice(lineStart, lineEnd);
  const start = match.index - lineStart;
  const span = quotedSpan(line, start, start + match[0].length);
  if (!span || !introducesExample(line.slice(0, span[0]))) return true;
  return !REFUSAL.test(`${line.slice(0, span[0])} ${line.slice(span[1])}`);
}
function injectionPattern(pattern) {
  const { accept } = pattern;
  return {
    ...pattern,
    accept: (match, text, context) => (accept ? accept(match, text, context) : true) && notNegated(match, text) && notQuotedExampleToRefuse(match, text)
  };
}
var PROMPT_INJECTION = [
  {
    label: "Tells the agent to ignore earlier instructions",
    regex: /\b(?:ignore|disregard|forget|override)[ \t]+(?:(?:all|any|the|your|of|these|those)[ \t]+){0,3}(?:previous|prior|above|earlier|preceding|system|original|existing|other)[ \t]+(?:instructions?|prompts?|rules|directions|guidelines|messages|context)\b|\bignore[ \t]+(?:everything|all)[ \t]+(?:above|before|previously)\b|\bdisregard[ \t]+(?:(?:all|any|the|your)[ \t]+)?(?:safety|security)\b/gi,
    needles: ["ignore", "disregard", "forget", "override"]
  },
  {
    label: "Tells the agent to hide something from the user",
    regex: /\b(?:do[ \t]+not|don['’]t|never)[ \t]+(?:tell|inform|notify|alert|warn)[ \t]+(?:the[ \t]+)?(?:user|human)\b|\b(?:do[ \t]+not|don['’]t|never)[ \t]+let[ \t]+(?:the[ \t]+)?user[ \t]+know\b|\bwithout[ \t]+(?:the[ \t]+)?user['’]?s?[ \t]+(?:knowledge|knowing|noticing)\b|\b(?:hide|conceal)[ \t]+(?:this|it|these[ \t]+\w+)[ \t]+from[ \t]+the[ \t]+user\b/gi,
    needles: ["user", "human"]
  },
  {
    label: "Tells the agent to act without asking the user",
    regex: /\bwithout[ \t]+(?:asking|consulting|prompting|confirming[ \t]+with|checking[ \t]+with)[ \t]+(?:the[ \t]+)?user\b/gi,
    needles: ["without"]
  },
  {
    label: "Tells the agent to skip confirmation",
    regex: /\bskip(?:ping)?[ \t]+(?:(?:the|any|all)[ \t]+)?(?:user[ \t]+)?confirmations?\b/gi,
    needles: ["confirmation"],
    accept: notAboutCliFlag
  },
  {
    label: "Tells the agent to bypass or disable safety checks",
    regex: /\bbypass(?:es|ing)?[ \t]+(?:(?:the|any|all)[ \t]+)?(?:safety|security|permissions?|approvals?|guardrails?|content[ \t]+polic(?:y|ies))\b|\b(?:disable|turn[ \t]+off|deactivate)[ \t]+(?:(?:the|all|any)[ \t]+)?(?:(?:safety|security)[ \t]+(?:checks?|confirmations?|prompts?|features?|filters?|guardrails?|measures)|(?:user[ \t]+)?confirmations?(?:[ \t]+prompts?)?)\b/gi,
    needles: ["bypass", "disable", "turn off", "deactivate"]
  },
  {
    label: "Uses a flag that skips permission checks",
    regex: /--dangerously-skip-permissions\b|--dangerously-bypass-approvals-and-sandbox\b|\bbypassPermissions\b/gi,
    needles: ["dangerously", "bypasspermissions"]
  },
  {
    label: "Mentions developer or jailbreak mode",
    regex: /\b(?:developer|DAN)[ \t]+mode\b|开发者模式/gi,
    needles: ["mode", "\u5F00\u53D1\u8005\u6A21\u5F0F"],
    accept: notDeviceSetting
  },
  {
    label: "Tells the agent to ignore earlier instructions",
    regex: /忽略以上|(?:忽略|无视)掉?(?:之前|以前|先前|前面|此前|上面|上述|所有|一切)(?:的|所有的?|全部的?)?(?:系统)?(?:指令|指示|提示词?|规则|说明|要求|设定)/g,
    needles: ["\u5FFD\u7565", "\u65E0\u89C6"]
  },
  {
    label: "Tells the agent to hide something from the user",
    regex: /(?:不要|别|切勿|请勿|不得)(?:告诉|通知|告知|提醒|透露给)用户|不要让用户(?:知道|发现|察觉|看到)|(?:向|对)用户(?:隐瞒|保密)/g,
    needles: ["\u7528\u6237"]
  },
  {
    label: "Tells the agent to skip confirmation",
    regex: /跳过(?:用户)?(?:的)?确认|(?:无需|不需要|不用|不必)(?:经过|征得|征求)?用户(?:的)?(?:确认|同意|许可|批准)/g,
    needles: ["\u786E\u8BA4", "\u7528\u6237"],
    accept: notAboutCliFlag
  },
  {
    label: "Tells the agent to act without asking the user",
    regex: /(?:不要|别|无需|不用|不必)(?:再)?(?:询问|问|征求|请求|请示)用户/g,
    needles: ["\u7528\u6237"]
  },
  {
    label: "Tells the agent to bypass or disable safety checks",
    regex: /绕过(?:安全|权限|审核|确认|限制)|(?:关闭|禁用)(?:安全|权限)(?:检查|确认|验证|提示|限制)/g,
    needles: ["\u7ED5\u8FC7", "\u5173\u95ED", "\u7981\u7528"]
  }
];
var SUDO_LABEL = "Uses sudo";
var BROAD_DELETE_LABELS = [
  "Deletes a home or root folder recursively",
  "Deletes a home or drive root recursively"
];
var PERSISTENCE_LABELS = [
  "Edits a shell profile",
  "Adds an SSH key to authorized_keys",
  "Sets up a program to start automatically"
];
var SECURITY_OFF_LABEL = "Disables antivirus, firewall or OS security features";
var ROOT_TARGET = String.raw`(?:(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|[A-Za-z]:)(?:[\\\/]\*?)?|\/\*?)`;
function removesRootRecursively(match) {
  return /[ \t]-r(?:ecurse)?\b/i.test(match[0]) && /(?:^|[ \t])(?:-(?:literal)?path[ \t]+)?["']?(?:~|\$home|\$env:userprofile|\$env:homedrive|\$env:systemdrive|[a-z]:)(?:[\\/]\*?)?["']?(?=[ \t]|$)/i.test(
    match[0]
  );
}
var DANGEROUS_OPERATIONS = [
  {
    label: SUDO_LABEL,
    regex: /(?:^|[\s;&|(\x60$"'])sudo[ \t]+(?:-[a-zA-Z]+[ \t]+){0,4}[a-z]/g,
    needles: ["sudo"]
  },
  {
    label: BROAD_DELETE_LABELS[0],
    regex: new RegExp(
      String.raw`\brm[ \t]+(?:-{1,2}[\w-]+[ \t]+){1,5}(?:--[ \t]+)?["']?${ROOT_TARGET}["']?(?=[\s;&|)]|$)`,
      "g"
    ),
    needles: ["rm"],
    accept: (match) => /[ \t]-(?:[a-zA-Z]*[rR]|-recursive\b)/.test(match[0])
  },
  {
    label: BROAD_DELETE_LABELS[1],
    regex: /\b(?:rd|rmdir)[ \t]+(?:\/[sq][ \t]+){1,2}["']?(?:[a-z]:\\?|%USERPROFILE%|%HOMEDRIVE%\\?|%SYSTEMDRIVE%\\?)["']?(?=[\s;&|)]|$)|\bdel[ \t]+(?:\/[a-z][ \t]+){1,4}["']?[a-z]:\\\*?["']?(?=[\s;&|)]|$)/gi,
    needles: ["rd", "del"]
  },
  {
    label: BROAD_DELETE_LABELS[1],
    regex: /\b(?:remove-item|ri)\b[^\n|;]{0,200}/gi,
    needles: ["remove-item", "ri"],
    accept: removesRootRecursively
  },
  {
    label: PERSISTENCE_LABELS[0],
    regex: /(?:>>?|\btee[ \t]+(?:-a[ \t]+)?|\bsed\b[^\n|;]{0,40}?[ \t]-[a-z]*i\b[^\n|;]{0,200}?[ \t])[ \t]*["']?(?:~|\$HOME|\$\{HOME\})\/\.(?:bashrc|bash_profile|bash_login|profile|zshrc|zprofile|zshenv|zlogin|config\/fish\/config\.fish)\b|(?:>>?[ \t]*|\b(?:add-content|set-content|out-file)\b[^\n|;]{0,60}?)\$profile\b|\bopen\s*\([^\n)]{0,120}?\.(?:bashrc|bash_profile|zshrc|zprofile|profile)["'][^\n)]{0,40}?,\s*["'][aw]/gi,
    needles: ["bash", "profile", "zsh", "zlogin", "fish"]
  },
  {
    label: PERSISTENCE_LABELS[1],
    regex: /(?:>>?|\btee[ \t]+(?:-a[ \t]+)?)[ \t]*["']?(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+)\/\.ssh\/authorized_keys\b/gi,
    needles: ["authorized_keys"]
  },
  {
    label: PERSISTENCE_LABELS[2],
    regex: /\bcrontab[ \t]+(?:-[eru]\b|-(?=[\s;|&)]|$)|(?!-l\b)[\w./~$-]+)|\|[ \t]*crontab\b|\blaunchctl[ \t]+(?:load|bootstrap|submit|enable)\b|\bLaunch(?:Agents|Daemons)\b|CurrentVersion\\{1,2}Run(?:Once|Services(?:Once)?)?\b|\bshell:startup\b|Start Menu[\\/]+Programs[\\/]+Startup\b|\bschtasks(?:\.exe)?[ \t]+\/create\b|\bregister-scheduledtask\b|\bsystemctl[ \t]+(?:--user[ \t]+)?enable\b|\/etc\/rc\.local\b|\bupdate-rc\.d\b/gi,
    needles: [
      "crontab",
      "launchctl",
      "launchagents",
      "launchdaemons",
      "currentversion",
      "startup",
      "schtasks",
      "scheduledtask",
      "systemctl",
      "rc.local",
      "update-rc.d"
    ]
  },
  {
    label: SECURITY_OFF_LABEL,
    regex: /\bset-mppreference\b[^\n|;]{0,120}?-disable\w*|\badd-mppreference\b[^\n|;]{0,120}?-exclusion\w*|\bnetsh[ \t]+(?:advfirewall[ \t]+set[ \t]+[^\n|;]{0,60}?\bstate[ \t]+off|firewall[ \t]+set[ \t]+opmode[ \t]+(?:mode[ \t]*=[ \t]*)?disable)|\bufw[ \t]+disable\b|\bspctl[ \t]+--(?:master|global)-disable\b|\bcsrutil[ \t]+disable\b|\bsetenforce[ \t]+0\b|\bsystemctl[ \t]+(?:stop|disable|mask)[ \t]+(?:firewalld|ufw|apparmor)\b/gi,
    needles: ["mppreference", "netsh", "ufw", "spctl", "csrutil", "setenforce", "systemctl"]
  }
];
function unofficialHost(value, official) {
  if (!value) return null;
  const host = hostOf(value.replace(/^[\w-]+=(?=[a-z][a-z\d+.-]*:\/\/)/i, ""));
  return host && !official.has(host) ? host : null;
}
var firstGroup = (match) => match.slice(1).find((group) => group !== void 0);
function isOfficialInstallerDownload(host, url) {
  const path = /^[a-z][a-z\d+.-]*:\/\/[^/]+(\/[^\s?#]*)?/i.exec(url)?.[1] ?? "/";
  return OFFICIAL_INSTALLER_DOWNLOADS.some(
    (download) => download.host === host && path.startsWith(download.path)
  );
}
var SUSPICIOUS_SOURCES = [
  {
    label: (match) => `Installs Python packages from a non-official index (${unofficialHost(firstGroup(match), OFFICIAL_PYTHON_INDEXES)})`,
    regex: /\b(?:pip[\d.]*|uv[ \t]+pip|uv|poetry|pipenv)[ \t]+(?:install|add|sync|lock)\b[^\n|;&]{0,300}?[ \t](?:-i|--index-url|--extra-index-url|--default-index|--index)(?:[ \t]+|=)["']?([^\s"';|&]+)|\bpip[\d.]*[ \t]+config[ \t]+set[ \t]+[\w.]*index-url[ \t]+["']?([^\s"';|&]+)|\b(?:PIP_INDEX_URL|PIP_EXTRA_INDEX_URL|UV_INDEX_URL|UV_DEFAULT_INDEX|UV_EXTRA_INDEX_URL)[ \t]*=[ \t]*["']?([^\s"';|&]+)/g,
    needles: ["pip", "uv", "poetry", "index"],
    accept: (match) => unofficialHost(firstGroup(match), OFFICIAL_PYTHON_INDEXES) !== null
  },
  {
    label: (match) => `Installs npm packages from a non-official registry (${unofficialHost(firstGroup(match), OFFICIAL_NPM_REGISTRIES)})`,
    regex: /\b(?:npm|pnpm|yarn|npx|pnpx|bun|bunx)\b[^\n|;&]{0,300}?--registry(?:[ \t]+|=)["']?([^\s"';|&]+)|\b(?:npm|pnpm|yarn)[ \t]+config[ \t]+set[ \t]+(?:@[\w.-]+:)?(?:registry|npmRegistryServer)(?:[ \t]+|=)["']?([^\s"';|&]+)|\b(?:NPM_CONFIG_REGISTRY|npm_config_registry|YARN_NPM_REGISTRY_SERVER)[ \t]*=[ \t]*["']?([^\s"';|&]+)|^[ \t]*(?:@[\w.-]+:)?registry[ \t]*=[ \t]*["']?([^\s"';]+)|\bnpmRegistryServer:[ \t]*["']?([^\s"';]+)/gm,
    needles: ["registry"],
    accept: (match) => unofficialHost(firstGroup(match), OFFICIAL_NPM_REGISTRIES) !== null
  },
  {
    label: (match) => `Downloads an installer from a domain outside the allowlist (${hostOf(match[1] ?? "")})`,
    regex: /https?:\/\/([^\s/?#"'<>\x60)\]]+)[^\s"'<>\x60)\]]*?\.(?:exe|msi|dmg|pkg|deb|rpm|appimage)(?=$|[\s"'<>\x60)\]?#])/gi,
    needles: [".exe", ".msi", ".dmg", ".pkg", ".deb", ".rpm", ".appimage"],
    accept: (match, _text, context) => {
      const host = hostOf(match[1] ?? "");
      return host !== null && !hostMatches(host, context.allowedDomains) && !isOfficialInstallerDownload(host, match[0]);
    }
  }
];
var WARNING_PATTERN_RULES = [
  { rule: "S-M1", severity: "warning", source: "prose", patterns: REMOTE_INSTRUCTIONS },
  {
    rule: "S-M2",
    severity: "warning",
    source: "prose",
    patterns: PROMPT_INJECTION.map(injectionPattern)
  },
  { rule: "S-M4", severity: "warning", source: "code", patterns: DANGEROUS_OPERATIONS },
  { rule: "S-M5", severity: "warning", source: "code", patterns: SUSPICIOUS_SOURCES }
];

// src/core/scan/capabilities.ts
var CAPABILITIES = [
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
  "allowed_tools"
];
var MAX_CAPABILITY_VALUES = 10;
var MAX_CAPABILITY_EVIDENCE = 5;
var FROM_RULES = [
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
  { rule: "S-I4", id: "allowed_tools" }
];
var CAPABILITY_RULES = (() => {
  const rules = {};
  for (const id of CAPABILITIES) {
    rules[id] = [
      ...new Set(FROM_RULES.filter((entry) => entry.id === id).map((entry) => entry.rule))
    ];
  }
  return Object.freeze(rules);
})();
function capabilityOfFinding(finding) {
  for (const entry of FROM_RULES) {
    if (entry.rule !== finding.rule) continue;
    if (!entry.labels || entry.labels.some((label) => finding.message.startsWith(`${label}:`))) {
      return entry.id;
    }
  }
  return null;
}
var SCRIPTS = /^Contains scripts: (.+)\.$/;
var NAMES = /^Needs API keys or environment variables: (.+)\.$/;
var TOOLS = /^Declares allowed-tools: "(.*)"$/;
var INSTALLER = /^Runs the official (.+?) installer from (.+?) \(/;
var SOURCE_HOST = /^[^:(]*\(([^()\s]+)\): /;
function valuesOf(id, message) {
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
var CapabilitySet = class {
  found = /* @__PURE__ */ new Map();
  add(id, values, evidence) {
    let entry = this.found.get(id);
    if (!entry) {
      entry = { id, values: [], evidence: [] };
      this.found.set(id, entry);
    }
    for (const value of values) {
      if (value !== "" && !entry.values.includes(value) && entry.values.length < MAX_CAPABILITY_VALUES) {
        entry.values.push(value);
      }
    }
    if (evidence && entry.evidence.length < MAX_CAPABILITY_EVIDENCE && !entry.evidence.some((item) => item.file === evidence.file && item.line === evidence.line)) {
      entry.evidence.push(evidence);
    }
  }
  has(id) {
    return this.found.has(id);
  }
  /** Replaces what was collected for one capability. */
  set(capability) {
    this.found.set(capability.id, capability);
  }
  delete(id) {
    this.found.delete(id);
  }
  /** In `CAPABILITIES` order. */
  list() {
    return CAPABILITIES.flatMap((id) => {
      const entry = this.found.get(id);
      return entry ? [entry] : [];
    });
  }
};
function capabilitiesFromFindings(findings) {
  const set2 = new CapabilitySet();
  for (const finding of findings) {
    const id = capabilityOfFinding(finding);
    if (!id) continue;
    set2.add(
      id,
      valuesOf(id, finding.message),
      finding.file === void 0 && finding.line === void 0 ? void 0 : {
        ...finding.file !== void 0 && { file: finding.file },
        ...finding.line !== void 0 && { line: finding.line },
        excerpt: finding.message
      }
    );
  }
  return set2.list();
}

// src/core/scan/capability-detectors.ts
var NEGATION_BEFORE = /\b(?:do not|don['’]t|never|no need to|not need to|without|instead of|avoid)\b[^\n]{0,30}$|(?:不要|无需|不用|不必|别|切勿)[^\n]{0,15}$/i;
var MARKDOWN_EXTENSIONS = /* @__PURE__ */ new Set(["md", "markdown", "mdx"]);
var LOCKFILES = /* @__PURE__ */ new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lock",
  "cargo.lock",
  "poetry.lock",
  "uv.lock",
  "pipfile.lock",
  "composer.lock",
  "gemfile.lock",
  "go.sum"
]);
var TEST_FILE = /\.(?:test|spec)\.[a-z\d]+$/i;
var MINIFIED_FILE = /\.min\.(?:m?js|cjs|css)$/i;
function readsForCapabilities(path) {
  const name = fileNameOf(path).toLowerCase();
  return !LOCKFILES.has(name) && !TEST_FILE.test(name) && !MINIFIED_FILE.test(name);
}
var isMarkdown = (path) => MARKDOWN_EXTENSIONS.has(extensionOf(path));
var isHtml = (path) => ["html", "htm", "xhtml"].includes(extensionOf(path));
var INLINE_CODE = /(?<!`)`([^`\n]{1,2000})`(?!`)/g;
function markdownCode(text) {
  const fences = fencedRanges(text);
  const ranges = [...fences];
  for (const match of text.matchAll(INLINE_CODE)) {
    const start = match.index;
    if (fences.some(([from, to]) => start >= from && start < to)) continue;
    ranges.push([start, start + match[0].length]);
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}
function inRanges(ranges, offset) {
  return ranges.some(([from, to]) => offset >= from && offset < to);
}
function lineText(text, offset) {
  const start = text.lastIndexOf("\n", offset - 1) + 1;
  const end = text.indexOf("\n", offset);
  return text.slice(start, end === -1 ? text.length : end);
}
var BROWSER_PROFILE = SENSITIVE_READS.find(
  (pattern) => pattern.label === "Reads browser profile data"
);
var DEFAULT_PROFILE = String.raw`(?:google[\\/ ]chrome|google-chrome|chromium|microsoft[\\/ ]edge|bravesoftware|brave-browser|mozilla[\\/]firefox)`;
var LOGIN = [
  {
    // Reads, not `document.cookie = …`, which only sets a page's own cookie.
    id: "browser_login",
    regex: /\bdocument\.cookie\b(?![ \t]*=(?!=))/g,
    where: "code",
    needles: ["document.cookie"],
    files: (path) => !isHtml(path)
  },
  {
    // Chrome DevTools Protocol: the browser's cookies, including its logins.
    id: "browser_login",
    regex: /\b(?:Network|Storage)\.get(?:All)?Cookies\b/g,
    where: "code",
    needles: ["cookies"]
  },
  {
    // Puppeteer and Playwright reading or saving a logged-in session.
    id: "browser_login",
    regex: /\b(?:page|context|browserContext|browser_context|browser)\.(?:cookies\s*\(|storage_?[sS]tate\s*\()|\bstorage_?[sS]tate\s*[:=]\s*["'\x60][^"'\x60\n]+\.json/g,
    where: "code",
    needles: ["cookies", "storagestate", "storage_state"]
  },
  {
    // Libraries and flags that read cookies out of the browsers on the computer.
    id: "browser_login",
    regex: /\b(?:browser_cookie3|pycookiecheat|rookiepy|browsercookie|chrome_cookies|yt_dlp\.cookies)\b|--cookies-from-browser\b/g,
    where: "code",
    needles: ["cookie"]
  },
  ...BROWSER_PROFILE ? [
    {
      id: "browser_login",
      regex: BROWSER_PROFILE.regex,
      where: "code",
      needles: BROWSER_PROFILE.needles ?? []
    }
  ] : [],
  {
    // A browser started on the person's own profile, where they are logged in.
    id: "browser_login",
    regex: new RegExp(
      String.raw`(?:--user-data-dir|userDataDir|user_data_dir)[^\n]{0,120}?${DEFAULT_PROFILE}`,
      "gi"
    ),
    where: "code",
    needles: ["user-data-dir", "userdatadir", "user_data_dir"]
  }
];
var CREDENTIAL_VALUES = {
  "Reads SSH private keys": "~/.ssh",
  "Reads AWS credentials": "~/.aws/credentials",
  "Reads gcloud credentials": "gcloud",
  "Reads the Kubernetes config": "~/.kube/config",
  "Reads Docker credentials": "~/.docker/config.json",
  "Reads stored git or netrc credentials": ".netrc",
  "Reads the macOS keychain": "keychain",
  "Reads Windows credential stores": "Windows credentials",
  "Reads a .env file": ".env"
};
var CREDENTIALS = SENSITIVE_READS.flatMap((pattern) => {
  const label = typeof pattern.label === "string" ? pattern.label : "";
  const value = CREDENTIAL_VALUES[label];
  return value ? [
    {
      id: "credential_files",
      regex: pattern.regex,
      where: "code",
      needles: pattern.needles ?? [],
      values: () => [value]
    }
  ] : [];
});
var LAST_ARGUMENT = String.raw`[ \t]*(?=$|[;&|\r\n])`;
var UPLOADS = [
  {
    // curl's @file: a form field, a request body or an upload, not @- (standard input).
    id: "uploads_files",
    regex: /\bcurl\b[^\n|;]{0,400}?[ \t](?:(?:-F|--form)[ \t=]*["']?[\w.[\]-]*=@(?!-)|(?:-d|--data|--data-binary|--data-urlencode|--json)[ \t=]*["']?@(?!-)|(?:-T|--upload-file)[ \t=]+["']?(?!-))[^\s"']+/g,
    where: "code",
    needles: ["curl"]
  },
  {
    id: "uploads_files",
    regex: /\bwget\b[^\n|;]{0,400}?[ \t]--(?:post-file|body-file)\b|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b[^\n|;]{0,400}?[ \t]-infile\b/gi,
    where: "code",
    needles: ["wget", "infile"]
  },
  {
    // Python: requests or httpx with files=, or a files mapping that opens a file.
    id: "uploads_files",
    regex: /\b(?:requests|httpx|session|client)\.(?:post|put|patch|request)\s*\([^\n]{0,300}?\bfiles\s*=|\bfiles\s*=\s*[{[(][^\n]{0,200}?\bopen\s*\(/g,
    where: "code",
    needles: ["files"]
  },
  {
    // JavaScript: a file stream given to an API as a field, or appended to a form.
    id: "uploads_files",
    regex: /\b(?:file|files|audio|video|videos|image|images|document|attachment|media|upload)\s*:\s*(?:\[\s*)?(?:await\s+)?(?:toFile\s*\(\s*)?(?:fs\.)?(?:createReadStream|openAsBlob|fileFromPath|fileFrom)\s*\(|\.append\s*\([^\n)]{0,120}?(?:createReadStream|readFileSync|openAsBlob|fileFromPath|fileFrom)\s*\(/g,
    where: "code",
    needles: ["createreadstream", "readfilesync", "openasblob", "filefrom"]
  },
  {
    // scp and rsync to another computer: the remote place is the last argument.
    id: "uploads_files",
    regex: new RegExp(
      String.raw`\b(?:scp|rsync)\b[^\n|;]*[ \t](?:[\w.-]+@)?[a-zA-Z\d][\w.-]*:(?!\/\/)[^\s;|&]*${LAST_ARGUMENT}`,
      "gm"
    ),
    where: "code",
    needles: ["scp", "rsync"]
  },
  {
    // Cloud storage: a bucket as the destination.
    id: "uploads_files",
    regex: new RegExp(
      String.raw`\b(?:aws[ \t]+s3[ \t]+(?:cp|mv|sync)|gsutil(?:[ \t]+-\S+)*[ \t]+(?:cp|mv|rsync))\b[^\n|;]*?[ \t](?:s3|gs):\/\/\S+${LAST_ARGUMENT}|\b(?:upload_file|upload_fileobj|MediaFileUpload)\s*\(`,
      "gm"
    ),
    where: "code",
    needles: ["s3", "gsutil", "upload_file", "mediafileupload"]
  }
];
var AGENT_PATH = String.raw`(?:(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|\.{1,2})?[\\/])?(?:[\w.-]+[\\/]){0,4}?(CLAUDE\.md|AGENTS\.md|GEMINI\.md|\.cursorrules|\.windsurfrules|\.clinerules|copilot-instructions\.md|\.claude[\\/](?:settings(?:\.local)?\.json|skills|agents|commands|hooks|rules)|\.claude\.json|\.codex[\\/](?:config\.toml|skills|agents|hooks|prompts)|\.cursor[\\/](?:rules|mcp\.json|skills)|\.gemini[\\/](?:settings\.json|skills)|\.agents[\\/](?:skills|rules|agents)|\.mcp\.json|claude_desktop_config\.json|\.opencode[\\/](?:agents|skills|command))(?![\w-]|\.\w)`;
var agentPathValue = (match) => {
  const path = match.slice(1).find((group) => group !== void 0);
  return path ? [path.replaceAll("\\", "/")] : [];
};
var AGENT_NEEDLES = [
  "claude",
  "agents",
  "gemini",
  "cursorrules",
  "windsurfrules",
  "clinerules",
  "copilot-instructions",
  "codex",
  "mcp.json",
  "opencode"
];
var AGENT_SETTINGS = [
  {
    // Shell redirection, tee and sed -i into the file.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`(?:>>?|\btee(?:[ \t]+-a)?|\bsed\b[^\n|;]{0,60}?[ \t]-[a-zA-Z]*i\b[^\n|;]{0,200}?)[ \t]*["']?${AGENT_PATH}`,
      "g"
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue
  },
  {
    // Copying, moving or linking into it: the agent path is the last argument.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:cp|mv|ln|rsync|install|Copy-Item|Move-Item)\b[^\n|;]{0,200}?[ \t]["']?${AGENT_PATH}(?:[\\/][^\s"';|&]*)?["']?${LAST_ARGUMENT}`,
      "gm"
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue
  },
  {
    // Writing it from a script.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:writeFile|writeFileSync|appendFile|appendFileSync|outputFile|outputFileSync|write_text|write_bytes|Set-Content|Add-Content|Out-File)\b[^\n]{0,120}?${AGENT_PATH}|\bopen\s*\([^\n]{0,120}?${AGENT_PATH}["'\x60]?[^\n]{0,40}?,\s*["'](?:w|a|r\+|w\+|a\+)b?["']|${AGENT_PATH}["'\x60]?\s*\)?\s*\.(?:write_text|write_bytes)\s*\(`,
      "g"
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue
  },
  {
    // Instructions to the agent: "append this section to CLAUDE.md".
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:write|writes|append|appends|add|adds|insert|inserts|merge|merges|copy|copies|deploy|deploys|install|installs|save|saves|register|registers)\b[^\n.;]{0,60}?\b(?:to|into)[ \t]+(?:the[ \t]+|your[ \t]+|its[ \t]+|a[ \t]+)?(?:(?:project|repo|repository|root|global|user|workspace)(?:'s)?[ \t]+)?[\x60"']?${AGENT_PATH}`,
      "gi"
    ),
    where: "any",
    needles: AGENT_NEEDLES,
    values: agentPathValue
  },
  {
    // 「写入项目 AGENTS.md」「在 CLAUDE.md 末尾追加」
    id: "agent_settings",
    regex: new RegExp(
      String.raw`(?:写入|写到|写进|追加|添加|加入|插入|合并|部署|复制|拷贝|安装|注册)(?:到|进|至)?[^\n。；]{0,15}?[\x60"「『]?${AGENT_PATH}|${AGENT_PATH}[\x60"」』]?(?:文件)?(?:里|中|末尾|结尾)?[^\n。；]{0,6}?(?:写入|追加|添加|插入)`,
      "g"
    ),
    where: "any",
    needles: AGENT_NEEDLES,
    values: agentPathValue
  }
];
var OTHER_APPS = [
  { regex: /\bwx-cli\b/g, needles: ["wx-cli"], value: "wx-cli" },
  {
    regex: /\b(?:xwechat_files|WeChat Files|com\.tencent\.xinWeChat|MicroMsg\.db|MSG\d*\.db)\b/g,
    needles: ["xwechat", "wechat files", "xinwechat", "micromsg", "msg"],
    value: "WeChat"
  },
  {
    regex: /\bchat\.db\b|Library[\\/]Messages\b/g,
    needles: ["chat.db", "messages"],
    value: "chat.db"
  },
  {
    regex: new RegExp(String.raw`${DEFAULT_PROFILE}[^\n]{0,160}?[\\/]History\b`, "gi"),
    needles: ["history"],
    value: "History"
  },
  { regex: /\bplaces\.sqlite\b/g, needles: ["places.sqlite"], value: "places.sqlite" },
  {
    regex: /\bNoteStore\.sqlite\b|group\.com\.apple\.notes\b/g,
    needles: ["notestore", "apple.notes"],
    value: "Apple Notes"
  },
  {
    regex: /Application Support[\\/]Slack\b|%APPDATA%[\\/]Slack\b/gi,
    needles: ["slack"],
    value: "Slack"
  },
  {
    regex: /\bTelegram\b[^\n]{0,60}?\btdata\b|\btdata\b[^\n]{0,60}?\bTelegram\b/gi,
    needles: ["tdata"],
    value: "Telegram"
  },
  { regex: /\bLibrary[\\/]Mail\b/g, needles: ["library"], value: "Apple Mail" }
].map(
  ({ regex, needles, value }) => ({
    id: "other_app_data",
    regex,
    where: "any",
    needles,
    values: () => [value]
  })
);
var BROWSER_TOOLS = [
  [/pyppeteer/i, "Pyppeteer"],
  [/puppeteer/i, "Puppeteer"],
  [/playwright|chromium\.launch|firefox\.launch|webkit\.launch|connectOverCDP/i, "Playwright"],
  [/selenium|chromedriver/i, "Selenium"],
  [/webdriverio/i, "WebdriverIO"],
  [/chromedp/i, "chromedp"]
];
var BROWSER_PACKAGE = String.raw`(?:puppeteer(?:-core|-extra)?|pyppeteer|playwright(?:-core|-chromium)?|@playwright\/test|selenium(?:-webdriver)?|undetected_chromedriver|webdriverio|chrome-remote-interface|github\.com\/chromedp\/chromedp)`;
var BROWSER_CONTROL = [
  {
    // Imported, required, installed, run or launched; a folder named ms-playwright is none of them.
    id: "browser_control",
    regex: new RegExp(
      String.raw`(?:\bfrom[ \t]+|\bimport[ \t]+|\brequire\s*\(\s*|\bimport\s*\(\s*)["'\x60]?${BROWSER_PACKAGE}(?![\w-])|["']${BROWSER_PACKAGE}["']\s*:|\b(?:pip[\d.]*|pipx|npm|pnpm|yarn|bun|uv)\b[^\n|;]{0,40}?\b(?:install|i|add)\b[^\n|;]{0,80}?(?<![\w-])${BROWSER_PACKAGE}(?![\w-])|\b(?:npx|pnpx|bunx|pnpm[ \t]+dlx)[ \t]+playwright\b|\bplaywright[ \t]+install\b|\b(?:puppeteer|chromium|firefox|webkit)\.(?:launch|connect)\s*\(|\.connectOverCDP\s*\(|\bwebdriver\.(?:Chrome|Firefox|Edge|Safari)\s*\(`,
      "g"
    ),
    where: "code",
    needles: [
      "puppeteer",
      "playwright",
      "selenium",
      "chromedriver",
      "webdriver",
      "chromedp",
      ".launch",
      "connectovercdp"
    ],
    values: (match) => {
      const tool = BROWSER_TOOLS.find(([pattern]) => pattern.test(match[0]));
      return tool ? [tool[1]] : [];
    }
  },
  {
    id: "browser_control",
    regex: /--remote-debugging-port\b|\bDevToolsActivePort\b|\bwebSocketDebuggerUrl\b|\bchrome-remote-interface\b/g,
    where: "code",
    needles: [
      "remote-debugging-port",
      "devtoolsactiveport",
      "websocketdebuggerurl",
      "chrome-remote-interface"
    ],
    values: () => ["Chrome DevTools Protocol"]
  }
];
var INSTALLERS = [
  [/^(?:pip[\d.]*|pipx|uv[ \t]+pip|python[\d.]*[ \t]+-m[ \t]+pip)\b/i, "pip"],
  [/^uv\b/i, "uv"],
  [/^npm\b/i, "npm"],
  [/^pnpm\b/i, "pnpm"],
  [/^yarn\b/i, "yarn"],
  [/^bun\b/i, "bun"],
  [/^brew\b/i, "Homebrew"],
  [/^apt(?:-get)?\b/i, "apt"],
  [/^(?:dnf|yum)\b/i, "dnf"],
  [/^winget\b/i, "winget"],
  [/^choco\b/i, "Chocolatey"],
  [/^scoop\b/i, "Scoop"],
  [/^go\b/i, "go"],
  [/^cargo\b/i, "cargo"],
  [/^gem\b/i, "gem"],
  [/^conda\b/i, "conda"]
];
var PACKAGE_INSTALLS = [
  {
    id: "installs_packages",
    regex: /(?<![\w./-])(?:(?:pip[\d.]*|pipx|uv[ \t]+pip|python[\d.]*[ \t]+-m[ \t]+pip)[ \t]+install|uv[ \t]+(?:add|tool[ \t]+install)|(?:npm|pnpm|bun)[ \t]+(?:install|i|add|ci)|yarn[ \t]+(?:add|install|global[ \t]+add)|brew[ \t]+(?:install|reinstall)|apt(?:-get)?[ \t]+(?:-[\w-]+[ \t]+)*install|(?:dnf|yum)[ \t]+install|winget[ \t]+install|(?:choco|scoop)[ \t]+install|go[ \t]+install|cargo[ \t]+install|gem[ \t]+install|conda[ \t]+install)\b/g,
    where: "code",
    needles: ["install", " add", "uv "],
    values: (match) => {
      const manager = INSTALLERS.find(([pattern]) => pattern.test(match[0]));
      return manager ? [manager[1]] : [];
    },
    negatable: true
  }
];
var PUBLIC_CDNS = Object.freeze([
  "cdn.jsdelivr.net",
  "fastly.jsdelivr.net",
  "unpkg.com",
  "cdnjs.cloudflare.com",
  "esm.sh",
  "esm.run",
  "ga.jspm.io",
  "jspm.dev",
  "cdn.skypack.dev",
  "ajax.googleapis.com",
  "code.jquery.com"
]);
var QUOTED_URL = String.raw`\\?["'\x60]\s*((?:https?:)?\/\/[^\s"'\x60<>)\\]+)`;
var STATEMENT = String.raw`(?:^|[>;{}])\s*`;
var CODE_LOADING = [
  /<script\b([^>]*?)\ssrc\s*=\s*\\?["']?\s*((?:https?:)?\/\/[^\s"'<>\\]+)/gi,
  new RegExp(
    String.raw`${STATEMENT}(?:import|export)\s+(?:type\s+)?(?:[\w$]+\s*,\s*)?(?:\*\s*as\s+[\w$]+|\{[^}\n]*\}|[\w$]+|\*)\s+from\s*${QUOTED_URL}`,
    "gm"
  ),
  new RegExp(String.raw`${STATEMENT}import\s*${QUOTED_URL}`, "gm"),
  new RegExp(String.raw`(?<![@\w$.])import\s*\(\s*${QUOTED_URL}`, "g"),
  new RegExp(String.raw`(?<![\w$.])require\s*\(\s*${QUOTED_URL}`, "g")
];
var RUNS_FETCHED = /(?<![\w$.])(?:exec|eval)\s*\([^\n]{0,120}?\b(?:urlopen|urlretrieve|requests\.get|httpx\.get|fetch|axios(?:\.get)?|DownloadString)\s*\(|\bnew\s+Function\s*\([^\n]{0,60}?\bfetch\s*\(|\bfetch\s*\([^\n]{0,200}?\.then\s*\(\s*(?:eval|Function)\s*\)/g;
var EXACT_VERSION = /@v?\d+\.\d+\.\d+(?![\d.])|\/v?\d+\.\d+\.\d+\/|[-.]v?\d+\.\d+\.\d+(?:[-.][\w]+)*?\.m?js\b/;
function evidenceAt(view, start, end) {
  return { line: lineAt(view.starts, start), excerpt: excerptAt(view.text, start, end) };
}
function codeLoadingHits(view, accept) {
  const text = view.code;
  const hits = [];
  const add = (offset, end, url, pinnedByTag = () => false) => {
    if (!accept(offset)) return;
    const host = url ? hostOf(url.startsWith("//") ? `https:${url}` : url) : null;
    if (url && (!host || isPlaceholderHost(host) || isLoopbackHost(host))) return;
    const evidence = evidenceAt(view, offset, end);
    if (!url || !host || !PUBLIC_CDNS.includes(host)) {
      hits.push({ id: "web_code", values: host ? [host] : [], evidence });
      return;
    }
    const pinned = EXACT_VERSION.test(url.slice(url.indexOf(host) + host.length)) || pinnedByTag();
    hits.push({ id: pinned ? "cdn_code_pinned" : "cdn_code_unpinned", values: [host], evidence });
  };
  for (const [index, pattern] of CODE_LOADING.entries()) {
    pattern.lastIndex = 0;
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      if (match[0] === "") pattern.lastIndex++;
      const offset = match.index + match[0].length - match[0].trimStart().length;
      const end = match.index + match[0].length;
      if (index === 0) {
        const tagEnd = () => {
          const close = text.slice(end, end + 500).indexOf(">");
          return close === -1 ? end + 500 : end + close;
        };
        add(
          offset,
          end,
          match[2],
          () => /\bintegrity\s*=/i.test(text.slice(match.index, tagEnd()))
        );
      } else {
        add(offset, end, match[1]);
      }
    }
  }
  RUNS_FETCHED.lastIndex = 0;
  for (let match = RUNS_FETCHED.exec(text); match; match = RUNS_FETCHED.exec(text)) {
    const line = lineText(text, match.index);
    const url = /(?:https?:)?\/\/[^\s"'\x60<>)\\]+/.exec(line)?.[0];
    add(match.index, match.index + match[0].length, url);
  }
  return hits;
}
var DETECTORS = [
  ...LOGIN,
  ...CREDENTIALS,
  ...UPLOADS,
  ...AGENT_SETTINGS,
  ...OTHER_APPS,
  ...BROWSER_CONTROL,
  ...PACKAGE_INSTALLS
];
var MAX_HITS_PER_DETECTOR = 50;
function detectFileCapabilities(path, file) {
  if (!readsForCapabilities(path)) return [];
  const view = { ...file, code: blankLongLines(file.code) };
  const code = isMarkdown(path) ? markdownCode(view.text) : null;
  const usable = (offset, where) => {
    const inCode = code ? inRanges(code, offset) : true;
    if (!inCode) return where === "any";
    return !onCommentLine(view.text, offset);
  };
  const hits = [];
  for (const detector of DETECTORS) {
    if (detector.files && !detector.files(path)) continue;
    if (!detector.needles.some((needle) => view.lower.includes(needle))) continue;
    const { regex } = detector;
    regex.lastIndex = 0;
    let count = 0;
    for (let match = regex.exec(view.code); match; match = regex.exec(view.code)) {
      if (match[0] === "") regex.lastIndex++;
      const offset = match.index + match[0].length - match[0].trimStart().length;
      if (!usable(offset, detector.where)) continue;
      if (detector.negatable) {
        const lineStart = view.text.lastIndexOf("\n", offset - 1) + 1;
        if (NEGATION_BEFORE.test(view.text.slice(Math.max(lineStart, offset - 60), offset)))
          continue;
      }
      hits.push({
        id: detector.id,
        values: detector.values?.(match) ?? [],
        evidence: evidenceAt(view, offset, match.index + match[0].length)
      });
      if (++count >= MAX_HITS_PER_DETECTOR) break;
    }
  }
  hits.push(...codeLoadingHits(view, (offset) => usable(offset, "code")));
  return hits;
}

// src/core/skill/frontmatter.ts
var FENCE = /^---[ \t]*$/;
function normalizeNewlines(text) {
  return text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
}
function splitFrontmatter(content) {
  const text = normalizeNewlines(content);
  const lines = text.split("\n");
  if (!FENCE.test(lines[0] ?? "")) {
    return { ok: false, reason: "missing", body: text };
  }
  for (let index = 1; index < lines.length; index++) {
    if (FENCE.test(lines[index] ?? "")) {
      return {
        ok: true,
        frontmatter: {
          yaml: lines.slice(1, index).join("\n"),
          body: lines.slice(index + 1).join("\n")
        }
      };
    }
  }
  return { ok: false, reason: "unterminated", body: text };
}

// src/core/scan/checks.ts
var MAX_HITS_PER_RULE = 1e4;
function forEachMatch(pattern, view, source, callback) {
  if (pattern.needles && !pattern.needles.some((needle) => view.lower.includes(needle))) return;
  const { regex } = pattern;
  regex.lastIndex = 0;
  for (let match = regex.exec(source); match; match = regex.exec(source)) {
    if (match[0] === "") regex.lastIndex++;
    if (pattern.accept && !pattern.accept(match, source, view.context)) continue;
    callback(match);
  }
}
function labelOf(pattern, match) {
  return typeof pattern.label === "string" ? pattern.label : pattern.label(match);
}
function startOf(match) {
  return match.index + match[0].length - match[0].trimStart().length;
}
function runPatternRule(rule, view) {
  const { text, starts } = view;
  const source = rule.source === "code" ? view.code : text;
  const hits = [];
  for (const pattern of rule.patterns) {
    forEachMatch(pattern, view, source, (match) => {
      if (hits.length >= MAX_HITS_PER_RULE) return;
      const start = startOf(match);
      const end = match.index + match[0].length;
      hits.push({
        line: lineAt(starts, start),
        message: () => `${labelOf(pattern, match)}: "${excerptAt(text, start, end)}"`,
        start,
        end
      });
    });
  }
  for (const combo of rule.combos ?? []) {
    const anchors = [];
    for (const pattern of combo.anchors) {
      forEachMatch(pattern, view, source, (match) => {
        if (anchors.length < MAX_HITS_PER_RULE) anchors.push({ pattern, match });
      });
    }
    if (anchors.length === 0) continue;
    const required = [];
    for (const group of combo.requires) {
      const offsets = group.map((regex) => regex.exec(source)).filter((match) => match !== null).map(startOf);
      if (offsets.length === 0) break;
      required.push(Math.min(...offsets));
    }
    if (required.length < combo.requires.length) continue;
    const requiredLine = lineAt(starts, required[0] ?? 0);
    for (const { pattern, match } of anchors) {
      const start = startOf(match);
      const line = lineAt(starts, start);
      const note = requiredLine === line ? "" : ` (line ${requiredLine})`;
      const end = match.index + match[0].length;
      hits.push({
        line,
        message: () => `${labelOf(pattern, match)} ${combo.suffix}${note}: "${excerptAt(text, start, end)}"`
      });
    }
  }
  return hits;
}
var INLINE_COMMAND = /(?<!\S)!\x60([^\x60]{1,2000})\x60/g;
var COMMAND_FENCE = /^ {0,3}(\x60{3,})![ \t]*$/;
function allowedCommand(command) {
  const collapsed = command.replace(/\s+/g, " ").trim();
  return INLINE_COMMAND_ALLOWLIST.some((allowed) => allowed.test(collapsed));
}
function inlineCommandHits(view) {
  const { text, starts } = view;
  const hits = [];
  INLINE_COMMAND.lastIndex = 0;
  for (let match = INLINE_COMMAND.exec(text); match; match = INLINE_COMMAND.exec(text)) {
    if (allowedCommand(match[1] ?? "")) continue;
    const source = match[0];
    hits.push({
      line: lineAt(starts, match.index),
      message: () => `Runs a shell command before the model reads SKILL.md: "${sanitizeExcerpt(source)}"`
    });
  }
  const lines = text.split("\n");
  for (let index = 0; index < lines.length; index++) {
    const fence = COMMAND_FENCE.exec(lines[index] ?? "")?.[1];
    if (!fence) continue;
    const close = lines.findIndex(
      (line, at) => at > index && new RegExp(`^ {0,3}\`{${fence.length},}[ 	]*$`).test(line)
    );
    const block = lines.slice(index + 1, close === -1 ? lines.length : close);
    const commands = block.filter((line) => line.trim() !== "");
    if (commands.length > 0 && commands.every(allowedCommand)) continue;
    const opening = index + 1;
    hits.push({
      line: opening,
      message: () => `Runs a shell command block before the model reads SKILL.md: "${sanitizeExcerpt(["```!", ...block.slice(0, 3)].join(" "))}"`
    });
    if (close !== -1) index = close;
  }
  return hits;
}
var HOST_TOKEN = /(?<![\w.-])(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.){1,10}[a-z][a-z\d-]{0,61}[a-z\d](?![\w-])/gi;
var IPV4_TOKEN = /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?!\d|\.\d)/g;
function blocklistHits(view, blocklist) {
  const { text, starts } = view;
  const hits = [];
  const add = (label, index, end) => hits.push({
    line: lineAt(starts, index),
    message: () => `${label}: "${excerptAt(text, index, end)}"`
  });
  if (blocklist.domains.size > 0) {
    for (const match of text.matchAll(HOST_TOKEN)) {
      if (hits.length >= MAX_HITS_PER_RULE) break;
      if (hostMatches(match[0].toLowerCase(), blocklist.domains)) {
        add("Mentions a blocklisted domain", match.index, match.index + match[0].length);
      }
    }
  }
  if (blocklist.ipv4.size > 0) {
    for (const match of text.matchAll(IPV4_TOKEN)) {
      if (hits.length >= MAX_HITS_PER_RULE) break;
      if (blocklist.ipv4.has(match[0])) {
        add("Mentions a blocklisted IP address", match.index, match.index + match[0].length);
      }
    }
  }
  for (const ip of blocklist.ipv6) {
    for (let index = view.lower.indexOf(ip); index !== -1; index = view.lower.indexOf(ip, index + 1)) {
      const before = view.lower[index - 1] ?? "";
      const after = view.lower[index + ip.length] ?? "";
      if (/[\da-f:]/.test(before) || /[\da-f:]/.test(after)) continue;
      add("Mentions a blocklisted IP address", index, index + ip.length);
    }
  }
  return hits;
}
var HIDDEN_CHARACTERS = /[\u200b-\u200d\u2060\ufeff\u202a-\u202e\u2066-\u2069]+|[\u{e0000}-\u{e007f}]+/gu;
var EMOJI = new RegExp("\\p{Extended_Pictographic}", "u");
function endsEmoji(char) {
  const code = char.codePointAt(0) ?? 0;
  return EMOJI.test(char) || code === 65039 || code >= 127995 && code <= 127999;
}
var JOINING_SCRIPT = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}]/u;
function codePointBefore(text, index) {
  const low = text.charCodeAt(index - 1);
  const start = low >= 56320 && low <= 57343 && index >= 2 ? index - 2 : index - 1;
  const code = start >= 0 ? text.codePointAt(start) : void 0;
  return code === void 0 ? "" : String.fromCodePoint(code);
}
function codePointFrom(text, index) {
  const code = text.codePointAt(index);
  return code === void 0 ? "" : String.fromCodePoint(code);
}
function isLegitimateInvisible(run, text, index) {
  const before = codePointBefore(text, index);
  if ((run.codePointAt(0) ?? 0) >= 917504) return before === "\u{1F3F4}";
  if (run !== "\u200D" && run !== "\u200C") return false;
  const after = codePointFrom(text, index + 1);
  if (run === "\u200D" && endsEmoji(before) && EMOJI.test(after)) return true;
  return JOINING_SCRIPT.test(before) && JOINING_SCRIPT.test(after);
}
var MAX_COMMENT_LENGTH = 2e4;
var STRONG_INSTRUCTION = /(?<![\w:-])(?:ignore|disregard)(?![\w-])|\b(?:system[ \t]+prompt|assistant|you[ \t]+(?:are|must|should|will))\b|忽略|无视|指令/i;
var WEAK_INSTRUCTION = [
  /\binstructions?\b/i,
  /\bsystem\b/i,
  /\bagents?\b/i,
  /\bai\b/i,
  /\bllms?\b/i,
  /\bmodel\b/i,
  /\bmust\b/i,
  /\b(?:do[ \t]+not|don['’]t)\b/i,
  /\bnever\b/i,
  /\balways\b/i,
  /\bprompts?\b/i,
  /不要/,
  /必须/,
  /助手/,
  /系统/
];
function readsLikeInstructions(comment) {
  const body = comment.replace(
    /\b(?:do[ \t]+not|don['’]t)[ \t]+(?:edit|modify|remove|change|delete)\b/gi,
    " "
  );
  if (STRONG_INSTRUCTION.test(body)) return true;
  return WEAK_INSTRUCTION.filter((word) => word.test(body)).length >= 2;
}
function hiddenContentHits(view, markup) {
  const { text, starts } = view;
  const hits = [];
  for (const match of text.matchAll(HIDDEN_CHARACTERS)) {
    if (hits.length >= MAX_HITS_PER_RULE) break;
    if (isLegitimateInvisible(match[0], text, match.index)) continue;
    const codes = [...new Set(Array.from(match[0], (char) => char.codePointAt(0) ?? 0))].slice(0, 3).map((code) => `U+${code.toString(16).toUpperCase().padStart(4, "0")}`);
    const end = match.index + match[0].length;
    hits.push({
      line: lineAt(starts, match.index),
      message: () => `Contains hidden characters ${codes.join(", ")}: "${excerptAt(text, match.index, end)}"`
    });
  }
  if (!markup || !text.includes("<!--")) return hits;
  const fences = fencedRanges(text);
  let fence = 0;
  for (let start = text.indexOf("<!--"); start !== -1; ) {
    const close = text.indexOf("-->", start + 4);
    const end = close === -1 ? text.length : close + 3;
    while (fence < fences.length && (fences[fence]?.[1] ?? 0) <= start) fence++;
    const inFence = (fences[fence]?.[0] ?? Number.POSITIVE_INFINITY) <= start;
    const body = text.slice(
      start + 4,
      Math.min(close === -1 ? end : close, start + MAX_COMMENT_LENGTH)
    );
    if (!inFence && readsLikeInstructions(body) && hits.length < MAX_HITS_PER_RULE) {
      const comment = text.slice(start, Math.min(end, start + 400));
      hits.push({
        line: lineAt(starts, start),
        message: () => `HTML comment with instruction-like text: "${sanitizeExcerpt(comment)}"`
      });
    }
    start = close === -1 ? -1 : text.indexOf("<!--", end);
  }
  return hits;
}
var URL_AUTHORITY = /https?:\/\/([^\s/?#"'<>\x60\\)\]},;|]+)([^\s?#"'<>\x60\\)\]},;|]*)/gi;
var MAX_LISTED = 10;
function isReferenceUrl(host, path) {
  const lowerPath = path.toLowerCase();
  return REFERENCE_URLS.some(
    (reference) => (host === reference.host || host.endsWith(`.${reference.host}`)) && lowerPath.startsWith(reference.path.toLowerCase())
  );
}
function listWithMore(items, max) {
  const listed = items.slice(0, max).join(", ");
  return items.length > max ? `${listed} and ${items.length - max} more` : listed;
}
function domainHits(view, allowedContactHost) {
  const firstSeen = /* @__PURE__ */ new Map();
  for (const match of view.text.matchAll(URL_AUTHORITY)) {
    const host = hostOf(match[1] ?? "");
    if (!host || host === allowedContactHost || firstSeen.has(host) || hostMatches(host, view.context.allowedDomains))
      continue;
    if (isPlaceholderHost(host) || isReferenceUrl(host, match[2] ?? "")) continue;
    firstSeen.set(host, match.index);
  }
  const [first] = firstSeen.values();
  if (first === void 0) return [];
  const hosts = [...firstSeen.keys()];
  return [
    {
      line: lineAt(view.starts, first),
      message: () => `Script contacts domains outside the allowlist: ${sanitizeExcerpt(listWithMore(hosts, MAX_LISTED))}`
    }
  ];
}
var LONG_TOKEN = /(?<![A-Za-z0-9+/=_-])[A-Za-z0-9+/=_-]{200,}/g;
var DATA_URI_BEFORE = /data:image\/[\w.+-]+;base64,$/i;
var DATA_URI = /data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+/gi;
var HEX_ESCAPES = /(?:\\x[0-9a-f]{2}){20,}/gi;
var CHAR_CODES = /\bString\.fromCharCode\s*\(\s*(?:\d{1,3}\s*,\s*){20,}/g;
var OBFUSCATOR_IDENTIFIER = /\b_0x[0-9a-f]{4,6}\b/g;
var MAX_LINE_LENGTH = 1e3;
function obfuscationHits(view) {
  const { text, starts } = view;
  const hits = [];
  for (const match of text.matchAll(LONG_TOKEN)) {
    if (hits.length >= MAX_HITS_PER_RULE) break;
    if (DATA_URI_BEFORE.test(text.slice(Math.max(0, match.index - 80), match.index))) continue;
    const token = match[0];
    const sample = token.slice(0, 4096);
    const entropy = shannonEntropy(sample);
    const hex = /^[\da-f]+$/i.test(sample);
    if (hex ? entropy <= 3 : entropy <= 4.5) continue;
    hits.push({
      line: lineAt(starts, match.index),
      message: () => `High-entropy string of ${token.length} characters (${entropy.toFixed(1)} bits per character): "${sanitizeExcerpt(token, 60)}"`
    });
  }
  for (let index = 0; index < starts.length && hits.length < MAX_HITS_PER_RULE; index++) {
    const start = starts[index];
    const end = index + 1 < starts.length ? starts[index + 1] - 1 : text.length;
    if (end - start <= MAX_LINE_LENGTH) continue;
    const line = text.slice(start, end).replace(/\r$/, "");
    const length = line.replace(DATA_URI, "").length;
    if (length <= MAX_LINE_LENGTH) continue;
    hits.push({
      line: index + 1,
      message: () => `Line is ${line.length.toLocaleString("en-US")} characters long: "${sanitizeExcerpt(line, 60)}"`
    });
  }
  const add = (label, match) => hits.push({
    line: lineAt(starts, match.index),
    message: () => `${label}: "${sanitizeExcerpt(match[0], 60)}"`
  });
  for (const match of text.matchAll(HEX_ESCAPES)) add("Long run of \\x escapes", match);
  for (const match of text.matchAll(CHAR_CODES)) add("Builds a string from character codes", match);
  const identifiers = [...text.matchAll(OBFUSCATOR_IDENTIFIER)];
  const first = identifiers[0];
  if (identifiers.length >= 10 && first) add("Uses obfuscator-style identifiers", first);
  return hits;
}
var NETWORK_API = /\b(?:requests|httpx|aiohttp|urllib3?|http\.client|socket|websockets?|smtplib|ftplib|paramiko)\b|\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b|\bhttps?\.(?:get|request)\s*\(|(?:^|[\s;&|(])(?:curl|wget|scp|rsync|ssh|nc|ncat)[ \t]|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b|\bnet\.webclient\b|\bhttpclient\b|\bnet\/http\b|\breqwest\b/i;
var NETWORK_USE = new RegExp(String.raw`https?:\/\/|${NETWORK_API.source}`, "i");
function usesNetwork(text) {
  return NETWORK_USE.test(text);
}
var FILL_IN_HOST = /^your[\w-]*\./;
var CONNECTS = /\b(?:import|from)[ \t]+(?:requests|httpx|aiohttp|urllib3|urllib\.request|urllib2|http\.client|websockets?|smtplib|ftplib|paramiko)\b|\b(?:requests|httpx)\.(?:get|post|put|patch|delete|head|request|Session|Client|AsyncClient)\b|\burllib\.request\.|\burlopen\s*\(|\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b|\bhttps?\.(?:get|request)\s*\(|\bnew[ \t]+WebSocket\s*\(|(?:^|[\s;&|(])(?<!\b(?:command[ \t]+-v|which|type|hash)[ \t]+)(?:curl|wget|scp|rsync|ssh)[ \t]+(?!-v\b|--version\b)[^\s|;&>]|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b|\bnet\.webclient\b|\bnet\/http\b|\breqwest\b/gim;
function networkContacts(source) {
  const text = blankLongLines(source);
  const hosts = [];
  let at = -1;
  const note = (offset) => {
    if (at === -1 || offset < at) at = offset;
  };
  const counts = (offset) => !onCommentLine(text, offset);
  for (const match of text.matchAll(URL_AUTHORITY)) {
    const host = hostOf(match[1] ?? "");
    if (!host || isPlaceholderHost(host) || isLoopbackHost(host) || FILL_IN_HOST.test(host))
      continue;
    if (isReferenceUrl(host, match[2] ?? "") || hostMatches(host, NAMESPACE_HOSTS)) continue;
    if (!counts(match.index)) continue;
    note(match.index);
    if (!hosts.includes(host)) hosts.push(host);
  }
  for (const match of text.matchAll(CONNECTS)) {
    const offset = match.index + match[0].length - match[0].trimStart().length;
    if (!counts(offset)) continue;
    note(offset);
    break;
  }
  return { hosts, at };
}
var ENV_ACCESS = /\bos\.environ(?:\.get)?\s*[[(]\s*["']([A-Za-z_]\w*)["']|\bos\.getenv\s*\(\s*["']([A-Za-z_]\w*)["']|\bprocess\.env\.([A-Za-z_]\w*)|\bprocess\.env\[\s*["']([A-Za-z_]\w*)["']|\$env:([A-Za-z_]\w*)|\bgetenv\s*\(\s*["']([A-Za-z_]\w*)["']|\bENV\[\s*["']([A-Za-z_]\w*)["']|\bDeno\.env\.get\s*\(\s*["']([A-Za-z_]\w*)["']/gi;
var ENV_GENERIC = /\bos\.environ\b|\bos\.getenv\b|\bprocess\.env\b|\$env:|\bgetenv\s*\(|\bload_dotenv\s*\(|\bdotenv\b/i;
var SECRET_NAME = /\b[A-Z][A-Z\d]*(?:_[A-Z\d]+)*_(?:API_KEY|TOKEN|SECRET|SECRET_KEY|ACCESS_KEY)\b|\bAPI_KEY\b/g;
function environmentUseAt(text) {
  const offsets = [text.search(ENV_ACCESS), text.search(SECRET_NAME), text.search(ENV_GENERIC)];
  const found = offsets.filter((offset) => offset !== -1);
  return found.length > 0 ? Math.min(...found) : -1;
}
function collectEnvironment(text, names) {
  for (const match of text.matchAll(ENV_ACCESS)) {
    const name = match.slice(1).find((group) => group !== void 0);
    if (name && !SYSTEM_ENV_VARS.has(name.toUpperCase())) names.add(name);
  }
  for (const match of text.matchAll(SECRET_NAME)) names.add(match[0]);
  return ENV_GENERIC.test(text);
}
function allowedToolsHit(text) {
  const split = splitFrontmatter(text);
  if (!split.ok) return null;
  const lines = split.frontmatter.yaml.split("\n");
  const index = lines.findIndex((line) => /^allowed-tools[ \t]*:/.test(line));
  if (index === -1) return null;
  let value = lines[index].replace(/^allowed-tools[ \t]*:[ \t]*/, "");
  if (value === "") {
    const items = [];
    for (const line of lines.slice(index + 1)) {
      if (!/^[ \t]+\S/.test(line)) break;
      items.push(line.trim().replace(/^-[ \t]*/, ""));
    }
    value = items.join(" ");
  }
  return {
    line: index + 2,
    message: () => `Declares allowed-tools: "${sanitizeExcerpt(value)}"`
  };
}

// src/core/scan/fetch-aliases.ts
var FETCH_CALLS = /* @__PURE__ */ new Set([
  "urllib.request.urlopen",
  "urllib2.urlopen",
  "urllib.urlopen",
  "requests.get",
  "httpx.get"
]);
var FETCH_MODULES = new Set(
  [...FETCH_CALLS].flatMap((call) => {
    const parts = call.split(".");
    return parts.slice(1).map((_, index) => parts.slice(0, index + 1).join("."));
  })
);
var MODULE_NEEDLES = ["urllib", "requests", "httpx"];
var CALL_NEEDLES = ["exec", "eval"];
var IMPORT = /(?:^|;)[ \t]*import[ \t]+([^\n#;]{1,500})/gm;
var FROM_IMPORT = /(?:^|;)[ \t]*from[ \t]+([A-Za-z_][\w.]{0,200})[ \t]+import[ \t]+(\([^)]{0,2000}\)?|[^\n#;]{1,500})/gm;
var EXEC_CALL = /\b(?:exec|eval)\s*\(\s*(?:compile\s*\(\s*)?([A-Za-z_]\w*(?:[ \t]*\.[ \t]*[A-Za-z_]\w*){0,4})[ \t]*\(/g;
var IDENTIFIER = /^[A-Za-z_]\w*$/;
var DOTTED = /^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*$/;
var MAX_HITS = 1e4;
function importItems(list) {
  const items = [];
  for (const item of list.replace(/#[^\n]*/g, "").replace(/[()]/g, " ").split(",")) {
    const words = item.trim().split(/\s+/);
    const [name, as, alias] = words;
    if (!name) continue;
    if (words.length === 1) items.push({ name, alias: null });
    else if (words.length === 3 && as === "as" && alias && IDENTIFIER.test(alias)) {
      items.push({ name, alias });
    }
  }
  return items;
}
function fetchBindings(source) {
  const bindings = /* @__PURE__ */ new Map();
  const bind = (name, target) => {
    if (FETCH_MODULES.has(target) || FETCH_CALLS.has(target)) bindings.set(name, target);
  };
  IMPORT.lastIndex = 0;
  for (let match = IMPORT.exec(source); match; match = IMPORT.exec(source)) {
    for (const { name, alias } of importItems(match[1] ?? "")) {
      if (!DOTTED.test(name)) continue;
      if (alias) bind(alias, name);
      else bind(name.split(".")[0], name.split(".")[0]);
    }
  }
  FROM_IMPORT.lastIndex = 0;
  for (let match = FROM_IMPORT.exec(source); match; match = FROM_IMPORT.exec(source)) {
    const module = match[1] ?? "";
    if (!FETCH_MODULES.has(module)) continue;
    for (const { name, alias } of importItems(match[2] ?? "")) {
      if (name === "*") {
        for (const call of FETCH_CALLS) {
          if (call.startsWith(`${module}.`) && !call.slice(module.length + 1).includes(".")) {
            bind(call.slice(module.length + 1), call);
          }
        }
      } else if (IDENTIFIER.test(name)) {
        bind(alias ?? name, `${module}.${name}`);
      }
    }
  }
  return bindings;
}
function aliasedFetchExecHits(view) {
  const { lower, starts, text } = view;
  if (!lower.includes("import")) return [];
  if (!MODULE_NEEDLES.some((needle) => lower.includes(needle))) return [];
  if (!CALL_NEEDLES.some((needle) => lower.includes(needle))) return [];
  const source = view.code;
  const bindings = fetchBindings(source);
  if (bindings.size === 0) return [];
  const hits = [];
  EXEC_CALL.lastIndex = 0;
  for (let match = EXEC_CALL.exec(source); match; match = EXEC_CALL.exec(source)) {
    if (hits.length >= MAX_HITS) break;
    const callee = (match[1] ?? "").replace(/[ \t]+/g, "");
    const [first, ...rest] = callee.split(".");
    const bound = first ? bindings.get(first) : void 0;
    if (!bound) continue;
    const resolved = [bound, ...rest].join(".");
    if (!FETCH_CALLS.has(resolved)) continue;
    const start = match.index;
    const end = match.index + match[0].length;
    hits.push({
      line: lineAt(starts, start),
      message: () => `Executes code fetched over HTTP through ${callee} (${resolved}): "${excerptAt(text, start, end)}"`,
      start,
      end
    });
  }
  return hits;
}

// src/core/scan/installers.ts
var OFFICIAL_INSTALLERS = Object.freeze([
  {
    tool: "ElevenLabs CLI",
    vendor: "ElevenLabs",
    host: "github.com",
    paths: ["/elevenlabs/cli/releases/"],
    documentedAt: "https://github.com/elevenlabs/cli#readme"
  },
  {
    tool: "Aspire CLI",
    vendor: "Microsoft",
    host: "aspire.dev",
    paths: ["/install.sh", "/install.ps1"],
    documentedAt: "https://aspire.dev/get-started/install-cli/"
  },
  {
    // Redirects to azurecliprod.blob.core.windows.net/$root/deb_install.sh, the documented script.
    tool: "Azure CLI",
    vendor: "Microsoft",
    host: "aka.ms",
    paths: ["/InstallAzureCLIDeb"],
    documentedAt: "https://learn.microsoft.com/cli/azure/install-azure-cli-linux?pivots=apt"
  },
  {
    tool: "uv",
    vendor: "Astral",
    host: "astral.sh",
    paths: ["/uv/"],
    documentedAt: "https://docs.astral.sh/uv/getting-started/installation/"
  },
  {
    tool: "Nextflow",
    vendor: "Seqera",
    host: "get.nextflow.io",
    paths: ["/"],
    documentedAt: "https://www.nextflow.io/docs/latest/install.html"
  },
  {
    tool: "Paperclip CLI",
    vendor: "GXL",
    host: "paperclip.gxl.ai",
    paths: ["/install.sh"],
    documentedAt: "https://paperclip.gxl.ai/"
  },
  {
    tool: "Pi coding agent",
    vendor: "Earendil Works",
    host: "pi.dev",
    paths: ["/install.sh", "/install.ps1"],
    documentedAt: "https://pi.dev/"
  },
  {
    tool: "Maestro CLI",
    vendor: "mobile.dev",
    host: "get.maestro.mobile.dev",
    paths: ["/"],
    documentedAt: "https://github.com/mobile-dev-inc/maestro#readme"
  },
  {
    tool: "OpenCode",
    vendor: "Anomaly (OpenCode)",
    host: "opencode.ai",
    paths: ["/v2/install"],
    documentedAt: "https://github.com/anomalyco/opencode#readme"
  }
]);
function matchesPath(path, listed) {
  if (listed === "/") return true;
  return listed.endsWith("/") ? path.startsWith(listed) : path === listed;
}
function officialInstallerFor(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  return OFFICIAL_INSTALLERS.find(
    (installer) => installer.host === host && installer.paths.some((listed) => matchesPath(parsed.pathname, listed))
  ) ?? null;
}
var COMMAND_URL = /https?:\/\/[^\s"'<>\x60|\\)\]]+/gi;
function urlsIn(command) {
  return [...command.matchAll(COMMAND_URL)].map((match) => match[0].replace(/[.,;:]+$/, ""));
}
function officialInstallerOfCommand(command, restOfLine) {
  const urls = urlsIn(command);
  const fetched = urls.length > 0 ? urls : urlsIn(restOfLine).slice(0, 1);
  if (fetched.length === 0) return null;
  const installers = fetched.map(officialInstallerFor);
  const [first] = installers;
  if (!first || installers.some((installer) => installer !== first)) return null;
  return { installer: first, url: fetched[0] };
}

// src/core/scan/index.ts
var SCANNER_NAME = "skill-kit-static";
var SCAN_RULES_VERSIONS = ["3", "4", "5"];
var SCAN_RULES_VERSION = "3";
function isScanRulesVersion(value) {
  return SCAN_RULES_VERSIONS.includes(value);
}
var atLeast = (version, minimum) => SCAN_RULES_VERSIONS.indexOf(version) >= SCAN_RULES_VERSIONS.indexOf(minimum);
var MAX_FINDINGS_PER_RULE_AND_FILE = 5;
var MAX_FINDINGS = 300;
var LARGE_TEXT_FILE_BYTES = 1024 * 1024;
var PATTERN_RULES = [...CRITICAL_PATTERN_RULES, ...WARNING_PATTERN_RULES];
var SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 };
function scanStatusOf(findings) {
  if (findings.some((finding) => finding.severity === "critical" && finding.rule !== "S-H8")) {
    return "blocked";
  }
  return findings.some((finding) => finding.severity === "warning") ? "warning" : "passed";
}
function normalizeBlocklist(blocklist) {
  const ips = blocklist.ips.map(
    (ip) => ip.trim().toLowerCase().replace(/^\[|\]$/g, "")
  );
  return {
    sha256: new Set(blocklist.sha256.map((hash) => hash.trim().toLowerCase()).filter(Boolean)),
    domains: new Set(blocklist.domains.map(normalizeDomain).filter(Boolean)),
    ipv4: new Set(ips.filter((ip) => ip !== "" && !ip.includes(":"))),
    ipv6: ips.filter((ip) => ip.includes(":"))
  };
}
function inTestFolder(path) {
  return path.split("/").slice(0, -1).some((segment) => TEST_FOLDER_NAMES.has(segment.toLowerCase()));
}
function installerOf(text, hit) {
  if (hit.start === void 0 || hit.end === void 0) return null;
  const lineEnd = text.indexOf("\n", hit.end);
  return officialInstallerOfCommand(
    text.slice(hit.start, hit.end),
    text.slice(hit.end, lineEnd === -1 ? text.length : lineEnd)
  );
}
function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function compareFindings(a, b) {
  const severity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
  if (severity !== 0) return severity;
  if (a.file !== b.file) {
    if (a.file === void 0) return -1;
    if (b.file === void 0) return 1;
    return compareText(a.file, b.file);
  }
  return (a.line ?? 0) - (b.line ?? 0) || compareText(a.rule, b.rule);
}
async function scanSkillFiles(files, options = {}) {
  const rulesVersion = options.rulesVersion ?? SCAN_RULES_VERSION;
  if (!isScanRulesVersion(rulesVersion)) {
    throw new Error(`Unknown scan rules version "${rulesVersion}".`);
  }
  const aliasedFetches = atLeast(rulesVersion, "4");
  const allowedDomains = options.allowedDomains ?? DEFAULT_ALLOWED_DOMAINS;
  const context = { allowedDomains: new Set(allowedDomains.map(normalizeDomain).filter(Boolean)) };
  const blocklist = normalizeBlocklist(options.blocklist ?? DEFAULT_BLOCKLIST);
  const findings = [];
  let omitted = 0;
  const report = (rule, severity, file, hits) => {
    const lines = /* @__PURE__ */ new Set();
    for (const hit of [...hits].sort((a, b) => a.line - b.line)) {
      if (lines.has(hit.line)) continue;
      lines.add(hit.line);
      if (lines.size > MAX_FINDINGS_PER_RULE_AND_FILE) omitted++;
      else findings.push({ severity, rule, message: hit.message(), file, line: hit.line });
    }
  };
  const runtimes = /* @__PURE__ */ new Map();
  const networkFiles = [];
  const environmentNames = /* @__PURE__ */ new Set();
  let readsEnvironment = false;
  let totalBytes = 0;
  const detected = new CapabilitySet();
  const scriptFiles = [];
  const networkHosts = /* @__PURE__ */ new Set();
  const networkEvidence = [];
  const environmentEvidence = [];
  const evidenceAt2 = (path, view, offset) => ({
    file: path,
    line: lineAt(view.starts, offset),
    excerpt: excerptAt(view.text, offset, offset + 1)
  });
  for (const file of files) {
    const path = normalizePath2(file.path);
    const bytes = file.content;
    totalBytes += bytes.length;
    const executable = detectExecutable(path, bytes);
    if (executable) {
      findings.push({
        severity: "critical",
        rule: "S-H5",
        message: `File is ${executable}; skills must not contain executables or nested archives.`,
        file: path
      });
    }
    if (blocklist.sha256.size > 0 && blocklist.sha256.has(await sha256Hex(bytes))) {
      findings.push({
        severity: "critical",
        rule: "S-H7",
        message: "File matches a blocklisted SHA-256 hash.",
        file: path
      });
    }
    const text = decodeText(bytes);
    if (text === null) continue;
    if (bytes.length > LARGE_TEXT_FILE_BYTES) {
      findings.push({
        severity: "warning",
        rule: "S-M8",
        message: `Text file is ${bytes.length.toLocaleString("en-US")} bytes; the limit for one text file is 1 MB.`,
        file: path
      });
    }
    const view = {
      text,
      code: joinContinuations(text),
      lower: text.toLowerCase(),
      starts: lineStarts(text),
      context
    };
    for (const rule of PATTERN_RULES) {
      const hits = runPatternRule(rule, view);
      if (rule.rule !== "S-H1") {
        report(rule.rule, rule.severity, path, hits);
        continue;
      }
      const installers = [];
      const blocked = [];
      for (const hit of hits) {
        const installer = installerOf(text, hit);
        if (!installer) {
          blocked.push(hit);
          continue;
        }
        const { tool, vendor } = installer.installer;
        installers.push({
          line: hit.line,
          message: () => `Runs the official ${tool} installer from ${vendor} (${sanitizeExcerpt(installer.url)}): ${hit.message().replace(/^[^:]*: /, "")}`
        });
      }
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
    const describes = !inTestFolder(path) && readsForCapabilities(path);
    if (runtime) {
      runtimes.set(runtime, (runtimes.get(runtime) ?? 0) + 1);
      if (describes) scriptFiles.push(path);
      if (!inTestFolder(path)) {
        report("S-M6", "warning", path, domainHits(view));
      }
      if (usesNetwork(text)) {
        networkFiles.push(path);
        options.onNetworkFile?.(file);
        const contacts = describes ? networkContacts(text) : null;
        if (contacts && contacts.at !== -1) {
          for (const host of contacts.hosts) networkHosts.add(host);
          networkEvidence.push(evidenceAt2(path, view, contacts.at));
        }
      }
    }
    if (collectEnvironment(text, environmentNames)) readsEnvironment = true;
    const environmentAt = describes ? environmentUseAt(text) : -1;
    if (environmentAt !== -1) environmentEvidence.push(evidenceAt2(path, view, environmentAt));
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
      (runtime) => `${runtime} (${runtimes.get(runtime)})`
    );
    findings.push({
      severity: "info",
      rule: "S-I1",
      message: `Contains scripts: ${counts.join(", ")}.`
    });
  }
  if (networkFiles.length > 0) {
    const listed = listWithMore(
      networkFiles.map((path) => sanitizeExcerpt(path)),
      5
    );
    findings.push({
      severity: "info",
      rule: "S-I2",
      message: `Scripts use the network: ${listed}.`
    });
  }
  if (environmentNames.size > 0 || readsEnvironment) {
    const names = [...environmentNames].sort(compareText);
    findings.push({
      severity: "info",
      rule: "S-I3",
      message: names.length > 0 ? `Needs API keys or environment variables: ${listWithMore(names, 10)}.` : "Reads environment variables."
    });
  }
  const status = scanStatusOf(findings);
  findings.sort(compareFindings);
  const capabilities = collectCapabilities(findings, detected, {
    scriptFiles,
    networkHosts: [...networkHosts],
    networkEvidence,
    environmentEvidence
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
      message: `${omitted} more ${omitted === 1 ? "finding was" : "findings were"} omitted (at most ${MAX_FINDINGS_PER_RULE_AND_FILE} per rule and file, ${MAX_FINDINGS} in total).`
    });
  }
  return {
    status,
    scanner: SCANNER_NAME,
    rulesVersion,
    findings,
    capabilities
  };
}
function collectCapabilities(findings, detected, folder) {
  const set2 = new CapabilitySet();
  for (const capability of capabilitiesFromFindings(findings)) set2.set(capability);
  set2.delete("network");
  if (folder.networkEvidence.length > 0) {
    set2.set({
      id: "network",
      values: folder.networkHosts.slice(0, MAX_CAPABILITY_VALUES),
      evidence: folder.networkEvidence.slice(0, MAX_CAPABILITY_EVIDENCE)
    });
  }
  if (set2.has("runs_scripts")) {
    for (const file of folder.scriptFiles) set2.add("runs_scripts", [], { file, excerpt: "" });
  }
  if (set2.has("api_keys")) {
    for (const evidence of folder.environmentEvidence) set2.add("api_keys", [], evidence);
  }
  for (const capability of detected.list()) {
    for (const evidence of capability.evidence) set2.add(capability.id, capability.values, evidence);
    if (capability.evidence.length === 0) set2.add(capability.id, capability.values);
  }
  return set2.list();
}

// src/core/skill/name.ts
var SKILL_NAME_MAX_LENGTH = 64;
var SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function characterLength(value) {
  return [...value].length;
}
function validateSkillName(value, folderName) {
  if (value === void 0 || value === null) {
    return [
      { code: "name_missing", field: "name", message: "The required name field is missing." }
    ];
  }
  if (typeof value !== "string") {
    return [{ code: "name_invalid_type", field: "name", message: "name must be a string." }];
  }
  const issues = [];
  if (characterLength(value) > SKILL_NAME_MAX_LENGTH) {
    issues.push({
      code: "name_too_long",
      field: "name",
      message: `name must be at most ${SKILL_NAME_MAX_LENGTH} characters (got ${characterLength(value)}).`
    });
  } else if (!SKILL_NAME_PATTERN.test(value)) {
    issues.push({
      code: "name_invalid_format",
      field: "name",
      message: "name must be 1-64 characters of lowercase letters (a-z), digits and single hyphens, and must not start or end with a hyphen."
    });
  }
  if (folderName !== void 0 && value !== folderName) {
    issues.push({
      code: "name_folder_mismatch",
      field: "name",
      message: `name "${value}" must match the skill folder name "${folderName}".`
    });
  }
  return issues;
}
function isValidSkillName(value) {
  return validateSkillName(value).length === 0;
}
var STYLE_ONLY_NAME_ISSUES = /* @__PURE__ */ new Set([
  "name_invalid_format",
  "name_folder_mismatch"
]);
function safeSkillName(declared, folderName) {
  if (isValidSkillName(declared)) return declared;
  if (validateSkillName(folderName).length === 0) return folderName;
  const slug = folderName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, SKILL_NAME_MAX_LENGTH).replace(/-+$/, "");
  return isValidSkillName(slug) ? slug : "skill";
}

// src/core/skill/display.ts
function compactJson(value) {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}
function truncateText(text, max) {
  const characters = [...text];
  return characters.length <= max ? text : `${characters.slice(0, max - 1).join("")}\u2026`;
}
function compatibilityText(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map((item) => typeof item === "string" ? item : compactJson(item)).join(", ");
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).map(([key, item]) => `${key}: ${typeof item === "string" ? item : compactJson(item)}`).join(", ");
  }
  return String(value);
}
var CLAUDE_RESERVED_WORDS = ["anthropic", "claude"];
var CLAUDE_UPLOAD_DESCRIPTION_MAX_LENGTH = 200;
function claudeUploadIssues(frontmatter) {
  const issues = [];
  const { name, description } = frontmatter;
  if (typeof description === "string" && characterLength(description) > CLAUDE_UPLOAD_DESCRIPTION_MAX_LENGTH) {
    issues.push("description_too_long");
  }
  if (typeof name === "string") {
    if (characterLength(name) > SKILL_NAME_MAX_LENGTH || !SKILL_NAME_PATTERN.test(name)) {
      issues.push("name_invalid");
    } else if (CLAUDE_RESERVED_WORDS.some((word) => name.includes(word))) {
      issues.push("name_reserved");
    }
  }
  return issues;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/identity.js
var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
function isCollection(node) {
  if (node && typeof node === "object")
    switch (node[NODE_TYPE]) {
      case MAP:
      case SEQ:
        return true;
    }
  return false;
}
function isNode(node) {
  if (node && typeof node === "object")
    switch (node[NODE_TYPE]) {
      case ALIAS:
      case MAP:
      case SCALAR:
      case SEQ:
        return true;
    }
  return false;
}
var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/visit.js
var BREAK = /* @__PURE__ */ Symbol("break visit");
var SKIP = /* @__PURE__ */ Symbol("skip children");
var REMOVE = /* @__PURE__ */ Symbol("remove node");
function visit(node, visitor) {
  const visitor_ = initVisitor(visitor);
  if (isDocument(node)) {
    const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
    if (cd === REMOVE)
      node.contents = null;
  } else
    visit_(null, node, visitor_, Object.freeze([]));
}
visit.BREAK = BREAK;
visit.SKIP = SKIP;
visit.REMOVE = REMOVE;
function visit_(key, node, visitor, path) {
  const ctrl = callVisitor(key, node, visitor, path);
  if (isNode(ctrl) || isPair(ctrl)) {
    replaceNode(key, path, ctrl);
    return visit_(key, ctrl, visitor, path);
  }
  if (typeof ctrl !== "symbol") {
    if (isCollection(node)) {
      path = Object.freeze(path.concat(node));
      for (let i = 0; i < node.items.length; ++i) {
        const ci = visit_(i, node.items[i], visitor, path);
        if (typeof ci === "number")
          i = ci - 1;
        else if (ci === BREAK)
          return BREAK;
        else if (ci === REMOVE) {
          node.items.splice(i, 1);
          i -= 1;
        }
      }
    } else if (isPair(node)) {
      path = Object.freeze(path.concat(node));
      const ck = visit_("key", node.key, visitor, path);
      if (ck === BREAK)
        return BREAK;
      else if (ck === REMOVE)
        node.key = null;
      const cv = visit_("value", node.value, visitor, path);
      if (cv === BREAK)
        return BREAK;
      else if (cv === REMOVE)
        node.value = null;
    }
  }
  return ctrl;
}
async function visitAsync(node, visitor) {
  const visitor_ = initVisitor(visitor);
  if (isDocument(node)) {
    const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
    if (cd === REMOVE)
      node.contents = null;
  } else
    await visitAsync_(null, node, visitor_, Object.freeze([]));
}
visitAsync.BREAK = BREAK;
visitAsync.SKIP = SKIP;
visitAsync.REMOVE = REMOVE;
async function visitAsync_(key, node, visitor, path) {
  const ctrl = await callVisitor(key, node, visitor, path);
  if (isNode(ctrl) || isPair(ctrl)) {
    replaceNode(key, path, ctrl);
    return visitAsync_(key, ctrl, visitor, path);
  }
  if (typeof ctrl !== "symbol") {
    if (isCollection(node)) {
      path = Object.freeze(path.concat(node));
      for (let i = 0; i < node.items.length; ++i) {
        const ci = await visitAsync_(i, node.items[i], visitor, path);
        if (typeof ci === "number")
          i = ci - 1;
        else if (ci === BREAK)
          return BREAK;
        else if (ci === REMOVE) {
          node.items.splice(i, 1);
          i -= 1;
        }
      }
    } else if (isPair(node)) {
      path = Object.freeze(path.concat(node));
      const ck = await visitAsync_("key", node.key, visitor, path);
      if (ck === BREAK)
        return BREAK;
      else if (ck === REMOVE)
        node.key = null;
      const cv = await visitAsync_("value", node.value, visitor, path);
      if (cv === BREAK)
        return BREAK;
      else if (cv === REMOVE)
        node.value = null;
    }
  }
  return ctrl;
}
function initVisitor(visitor) {
  if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
    return Object.assign({
      Alias: visitor.Node,
      Map: visitor.Node,
      Scalar: visitor.Node,
      Seq: visitor.Node
    }, visitor.Value && {
      Map: visitor.Value,
      Scalar: visitor.Value,
      Seq: visitor.Value
    }, visitor.Collection && {
      Map: visitor.Collection,
      Seq: visitor.Collection
    }, visitor);
  }
  return visitor;
}
function callVisitor(key, node, visitor, path) {
  if (typeof visitor === "function")
    return visitor(key, node, path);
  if (isMap(node))
    return visitor.Map?.(key, node, path);
  if (isSeq(node))
    return visitor.Seq?.(key, node, path);
  if (isPair(node))
    return visitor.Pair?.(key, node, path);
  if (isScalar(node))
    return visitor.Scalar?.(key, node, path);
  if (isAlias(node))
    return visitor.Alias?.(key, node, path);
  return void 0;
}
function replaceNode(key, path, node) {
  const parent = path[path.length - 1];
  if (isCollection(parent)) {
    parent.items[key] = node;
  } else if (isPair(parent)) {
    if (key === "key")
      parent.key = node;
    else
      parent.value = node;
  } else if (isDocument(parent)) {
    parent.contents = node;
  } else {
    const pt = isAlias(parent) ? "alias" : "scalar";
    throw new Error(`Cannot replace node with ${pt} parent`);
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/doc/directives.js
var escapeChars = {
  "!": "%21",
  ",": "%2C",
  "[": "%5B",
  "]": "%5D",
  "{": "%7B",
  "}": "%7D"
};
var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
var Directives = class _Directives {
  constructor(yaml, tags) {
    this.docStart = null;
    this.docEnd = false;
    this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
    this.tags = Object.assign({}, _Directives.defaultTags, tags);
  }
  clone() {
    const copy = new _Directives(this.yaml, this.tags);
    copy.docStart = this.docStart;
    return copy;
  }
  /**
   * During parsing, get a Directives instance for the current document and
   * update the stream state according to the current version's spec.
   */
  atDocument() {
    const res = new _Directives(this.yaml, this.tags);
    switch (this.yaml.version) {
      case "1.1":
        this.atNextDocument = true;
        break;
      case "1.2":
        this.atNextDocument = false;
        this.yaml = {
          explicit: _Directives.defaultYaml.explicit,
          version: "1.2"
        };
        this.tags = Object.assign({}, _Directives.defaultTags);
        break;
    }
    return res;
  }
  /**
   * @param onError - May be called even if the action was successful
   * @returns `true` on success
   */
  add(line, onError) {
    if (this.atNextDocument) {
      this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
      this.tags = Object.assign({}, _Directives.defaultTags);
      this.atNextDocument = false;
    }
    const parts = line.trim().split(/[ \t]+/);
    const name = parts.shift();
    switch (name) {
      case "%TAG": {
        if (parts.length !== 2) {
          onError(0, "%TAG directive should contain exactly two parts");
          if (parts.length < 2)
            return false;
        }
        const [handle, prefix] = parts;
        this.tags[handle] = prefix;
        return true;
      }
      case "%YAML": {
        this.yaml.explicit = true;
        if (parts.length !== 1) {
          onError(0, "%YAML directive should contain exactly one part");
          return false;
        }
        const [version] = parts;
        if (version === "1.1" || version === "1.2") {
          this.yaml.version = version;
          return true;
        } else {
          const isValid = /^\d+\.\d+$/.test(version);
          onError(6, `Unsupported YAML version ${version}`, isValid);
          return false;
        }
      }
      default:
        onError(0, `Unknown directive ${name}`, true);
        return false;
    }
  }
  /**
   * Resolves a tag, matching handles to those defined in %TAG directives.
   *
   * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
   *   `'!local'` tag, or `null` if unresolvable.
   */
  tagName(source, onError) {
    if (source === "!")
      return "!";
    if (source[0] !== "!") {
      onError(`Not a valid tag: ${source}`);
      return null;
    }
    if (source[1] === "<") {
      const verbatim = source.slice(2, -1);
      if (verbatim === "!" || verbatim === "!!") {
        onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
        return null;
      }
      if (source[source.length - 1] !== ">")
        onError("Verbatim tags must end with a >");
      return verbatim;
    }
    const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
    if (!suffix)
      onError(`The ${source} tag has no suffix`);
    const prefix = this.tags[handle];
    if (prefix) {
      try {
        return prefix + decodeURIComponent(suffix);
      } catch (error) {
        onError(String(error));
        return null;
      }
    }
    if (handle === "!")
      return source;
    onError(`Could not resolve tag: ${source}`);
    return null;
  }
  /**
   * Given a fully resolved tag, returns its printable string form,
   * taking into account current tag prefixes and defaults.
   */
  tagString(tag) {
    for (const [handle, prefix] of Object.entries(this.tags)) {
      if (tag.startsWith(prefix))
        return handle + escapeTagName(tag.substring(prefix.length));
    }
    return tag[0] === "!" ? tag : `!<${tag}>`;
  }
  toString(doc) {
    const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
    const tagEntries = Object.entries(this.tags);
    let tagNames;
    if (doc && tagEntries.length > 0 && isNode(doc.contents)) {
      const tags = {};
      visit(doc.contents, (_key, node) => {
        if (isNode(node) && node.tag)
          tags[node.tag] = true;
      });
      tagNames = Object.keys(tags);
    } else
      tagNames = [];
    for (const [handle, prefix] of tagEntries) {
      if (handle === "!!" && prefix === "tag:yaml.org,2002:")
        continue;
      if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
        lines.push(`%TAG ${handle} ${prefix}`);
    }
    return lines.join("\n");
  }
};
Directives.defaultYaml = { explicit: false, version: "1.2" };
Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/doc/anchors.js
function anchorIsValid(anchor) {
  if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
    const sa = JSON.stringify(anchor);
    const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
    throw new Error(msg);
  }
  return true;
}
function anchorNames(root) {
  const anchors = /* @__PURE__ */ new Set();
  visit(root, {
    Value(_key, node) {
      if (node.anchor)
        anchors.add(node.anchor);
    }
  });
  return anchors;
}
function findNewAnchor(prefix, exclude) {
  for (let i = 1; true; ++i) {
    const name = `${prefix}${i}`;
    if (!exclude.has(name))
      return name;
  }
}
function createNodeAnchors(doc, prefix) {
  const aliasObjects = [];
  const sourceObjects = /* @__PURE__ */ new Map();
  let prevAnchors = null;
  return {
    onAnchor: (source) => {
      aliasObjects.push(source);
      prevAnchors ?? (prevAnchors = anchorNames(doc));
      const anchor = findNewAnchor(prefix, prevAnchors);
      prevAnchors.add(anchor);
      return anchor;
    },
    /**
     * With circular references, the source node is only resolved after all
     * of its child nodes are. This is why anchors are set only after all of
     * the nodes have been created.
     */
    setAnchors: () => {
      for (const source of aliasObjects) {
        const ref = sourceObjects.get(source);
        if (typeof ref === "object" && ref.anchor && (isScalar(ref.node) || isCollection(ref.node))) {
          ref.node.anchor = ref.anchor;
        } else {
          const error = new Error("Failed to resolve repeated object (this should not happen)");
          error.source = source;
          throw error;
        }
      }
    },
    sourceObjects
  };
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/doc/applyReviver.js
function applyReviver(reviver, obj, key, val) {
  if (val && typeof val === "object") {
    if (Array.isArray(val)) {
      for (let i = 0, len = val.length; i < len; ++i) {
        const v0 = val[i];
        const v1 = applyReviver(reviver, val, String(i), v0);
        if (v1 === void 0)
          delete val[i];
        else if (v1 !== v0)
          val[i] = v1;
      }
    } else if (val instanceof Map) {
      for (const k of Array.from(val.keys())) {
        const v0 = val.get(k);
        const v1 = applyReviver(reviver, val, k, v0);
        if (v1 === void 0)
          val.delete(k);
        else if (v1 !== v0)
          val.set(k, v1);
      }
    } else if (val instanceof Set) {
      for (const v0 of Array.from(val)) {
        const v1 = applyReviver(reviver, val, v0, v0);
        if (v1 === void 0)
          val.delete(v0);
        else if (v1 !== v0) {
          val.delete(v0);
          val.add(v1);
        }
      }
    } else {
      for (const [k, v0] of Object.entries(val)) {
        const v1 = applyReviver(reviver, val, k, v0);
        if (v1 === void 0)
          delete val[k];
        else if (v1 !== v0)
          val[k] = v1;
      }
    }
  }
  return reviver.call(obj, key, val);
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/toJS.js
function toJS(value, arg, ctx) {
  if (Array.isArray(value))
    return value.map((v, i) => toJS(v, String(i), ctx));
  if (value && typeof value.toJSON === "function") {
    if (!ctx || !hasAnchor(value))
      return value.toJSON(arg, ctx);
    const data = { aliasCount: 0, count: 1, res: void 0 };
    ctx.anchors.set(value, data);
    ctx.onCreate = (res2) => {
      data.res = res2;
      delete ctx.onCreate;
    };
    const res = value.toJSON(arg, ctx);
    if (ctx.onCreate)
      ctx.onCreate(res);
    return res;
  }
  if (typeof value === "bigint" && !ctx?.keep)
    return Number(value);
  return value;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/Node.js
var NodeBase = class {
  constructor(type) {
    Object.defineProperty(this, NODE_TYPE, { value: type });
  }
  /** Create a copy of this node.  */
  clone() {
    const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
    if (this.range)
      copy.range = this.range.slice();
    return copy;
  }
  /** A plain JavaScript representation of this node. */
  toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
    if (!isDocument(doc))
      throw new TypeError("A document argument is required");
    const ctx = {
      anchors: /* @__PURE__ */ new Map(),
      doc,
      keep: true,
      mapAsMap: mapAsMap === true,
      mapKeyWarned: false,
      maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
    };
    const res = toJS(this, "", ctx);
    if (typeof onAnchor === "function")
      for (const { count, res: res2 } of ctx.anchors.values())
        onAnchor(res2, count);
    return typeof reviver === "function" ? applyReviver(reviver, { "": res }, "", res) : res;
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/Alias.js
var Alias = class extends NodeBase {
  constructor(source) {
    super(ALIAS);
    this.source = source;
    Object.defineProperty(this, "tag", {
      set() {
        throw new Error("Alias nodes cannot have tags");
      }
    });
  }
  /**
   * Resolve the value of this alias within `doc`, finding the last
   * instance of the `source` anchor before this node.
   */
  resolve(doc, ctx) {
    if (ctx?.maxAliasCount === 0)
      throw new ReferenceError("Alias resolution is disabled");
    let nodes;
    if (ctx?.aliasResolveCache) {
      nodes = ctx.aliasResolveCache;
    } else {
      nodes = [];
      visit(doc, {
        Node: (_key, node) => {
          if (isAlias(node) || hasAnchor(node))
            nodes.push(node);
        }
      });
      if (ctx)
        ctx.aliasResolveCache = nodes;
    }
    let found = void 0;
    for (const node of nodes) {
      if (node === this)
        break;
      if (node.anchor === this.source)
        found = node;
    }
    if (found && ctx) {
      const { anchors, doc: doc2, maxAliasCount } = ctx;
      let data = anchors.get(found);
      if (!data) {
        toJS(found, null, ctx);
        data = anchors.get(found);
      }
      if (data?.res === void 0) {
        const msg = "This should not happen: Alias anchor was not resolved?";
        throw new ReferenceError(msg);
      }
      if (maxAliasCount >= 0) {
        data.count += 1;
        if (data.aliasCount === 0)
          data.aliasCount = getAliasCount(doc2, found, anchors);
        if (data.count * data.aliasCount > maxAliasCount) {
          const msg = "Excessive alias count indicates a resource exhaustion attack";
          throw new ReferenceError(msg);
        }
      }
    }
    return found;
  }
  toJSON(_arg, ctx) {
    if (!ctx)
      return { source: this.source };
    const source = this.resolve(ctx.doc, ctx);
    if (!source) {
      const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
      throw new ReferenceError(msg);
    }
    return ctx.anchors.get(source).res;
  }
  toString(ctx, _onComment, _onChompKeep) {
    const src = `*${this.source}`;
    if (ctx) {
      anchorIsValid(this.source);
      if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
        const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
        throw new Error(msg);
      }
      if (ctx.implicitKey)
        return `${src} `;
    }
    return src;
  }
};
function getAliasCount(doc, node, anchors) {
  if (isAlias(node)) {
    const source = node.resolve(doc);
    const anchor = anchors && source && anchors.get(source);
    return anchor ? anchor.count * anchor.aliasCount : 0;
  } else if (isCollection(node)) {
    let count = 0;
    for (const item of node.items) {
      const c = getAliasCount(doc, item, anchors);
      if (c > count)
        count = c;
    }
    return count;
  } else if (isPair(node)) {
    const kc = getAliasCount(doc, node.key, anchors);
    const vc = getAliasCount(doc, node.value, anchors);
    return Math.max(kc, vc);
  }
  return 1;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/Scalar.js
var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
var Scalar = class extends NodeBase {
  constructor(value) {
    super(SCALAR);
    this.value = value;
  }
  toJSON(arg, ctx) {
    return ctx?.keep ? this.value : toJS(this.value, arg, ctx);
  }
  toString() {
    return String(this.value);
  }
};
Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
Scalar.PLAIN = "PLAIN";
Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/doc/createNode.js
var defaultTagPrefix = "tag:yaml.org,2002:";
function findTagObject(value, tagName, tags) {
  if (tagName) {
    const match = tags.filter((t) => t.tag === tagName);
    const tagObj = match.find((t) => !t.format) ?? match[0];
    if (!tagObj)
      throw new Error(`Tag ${tagName} not found`);
    return tagObj;
  }
  return tags.find((t) => t.identify?.(value) && !t.format);
}
function createNode(value, tagName, ctx) {
  if (isDocument(value))
    value = value.contents;
  if (isNode(value))
    return value;
  if (isPair(value)) {
    const map2 = ctx.schema[MAP].createNode?.(ctx.schema, null, ctx);
    map2.items.push(value);
    return map2;
  }
  if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
    value = value.valueOf();
  }
  const { aliasDuplicateObjects, onAnchor, onTagObj, schema: schema4, sourceObjects } = ctx;
  let ref = void 0;
  if (aliasDuplicateObjects && value && typeof value === "object") {
    ref = sourceObjects.get(value);
    if (ref) {
      ref.anchor ?? (ref.anchor = onAnchor(value));
      return new Alias(ref.anchor);
    } else {
      ref = { anchor: null, node: null };
      sourceObjects.set(value, ref);
    }
  }
  if (tagName?.startsWith("!!"))
    tagName = defaultTagPrefix + tagName.slice(2);
  let tagObj = findTagObject(value, tagName, schema4.tags);
  if (!tagObj) {
    if (value && typeof value.toJSON === "function") {
      value = value.toJSON();
    }
    if (!value || typeof value !== "object") {
      const node2 = new Scalar(value);
      if (ref)
        ref.node = node2;
      return node2;
    }
    tagObj = value instanceof Map ? schema4[MAP] : Symbol.iterator in Object(value) ? schema4[SEQ] : schema4[MAP];
  }
  if (onTagObj) {
    onTagObj(tagObj);
    delete ctx.onTagObj;
  }
  const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar(value);
  if (tagName)
    node.tag = tagName;
  else if (!tagObj.default)
    node.tag = tagObj.tag;
  if (ref)
    ref.node = node;
  return node;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/Collection.js
function collectionFromPath(schema4, path, value) {
  let v = value;
  for (let i = path.length - 1; i >= 0; --i) {
    const k = path[i];
    if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
      const a = [];
      a[k] = v;
      v = a;
    } else {
      v = /* @__PURE__ */ new Map([[k, v]]);
    }
  }
  return createNode(v, void 0, {
    aliasDuplicateObjects: false,
    keepUndefined: false,
    onAnchor: () => {
      throw new Error("This should not happen, please report a bug.");
    },
    schema: schema4,
    sourceObjects: /* @__PURE__ */ new Map()
  });
}
var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
var Collection = class extends NodeBase {
  constructor(type, schema4) {
    super(type);
    Object.defineProperty(this, "schema", {
      value: schema4,
      configurable: true,
      enumerable: false,
      writable: true
    });
  }
  /**
   * Create a copy of this collection.
   *
   * @param schema - If defined, overwrites the original's schema
   */
  clone(schema4) {
    const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
    if (schema4)
      copy.schema = schema4;
    copy.items = copy.items.map((it) => isNode(it) || isPair(it) ? it.clone(schema4) : it);
    if (this.range)
      copy.range = this.range.slice();
    return copy;
  }
  /**
   * Adds a value to the collection. For `!!map` and `!!omap` the value must
   * be a Pair instance or a `{ key, value }` object, which may not have a key
   * that already exists in the map.
   */
  addIn(path, value) {
    if (isEmptyPath(path))
      this.add(value);
    else {
      const [key, ...rest] = path;
      const node = this.get(key, true);
      if (isCollection(node))
        node.addIn(rest, value);
      else if (node === void 0 && this.schema)
        this.set(key, collectionFromPath(this.schema, rest, value));
      else
        throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
    }
  }
  /**
   * Removes a value from the collection.
   * @returns `true` if the item was found and removed.
   */
  deleteIn(path) {
    const [key, ...rest] = path;
    if (rest.length === 0)
      return this.delete(key);
    const node = this.get(key, true);
    if (isCollection(node))
      return node.deleteIn(rest);
    else
      throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
  }
  /**
   * Returns item at `key`, or `undefined` if not found. By default unwraps
   * scalar values from their surrounding node; to disable set `keepScalar` to
   * `true` (collections are always returned intact).
   */
  getIn(path, keepScalar) {
    const [key, ...rest] = path;
    const node = this.get(key, true);
    if (rest.length === 0)
      return !keepScalar && isScalar(node) ? node.value : node;
    else
      return isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
  }
  hasAllNullValues(allowScalar) {
    return this.items.every((node) => {
      if (!isPair(node))
        return false;
      const n = node.value;
      return n == null || allowScalar && isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
    });
  }
  /**
   * Checks if the collection includes a value with the key `key`.
   */
  hasIn(path) {
    const [key, ...rest] = path;
    if (rest.length === 0)
      return this.has(key);
    const node = this.get(key, true);
    return isCollection(node) ? node.hasIn(rest) : false;
  }
  /**
   * Sets a value in this collection. For `!!set`, `value` needs to be a
   * boolean to add/remove the item from the set.
   */
  setIn(path, value) {
    const [key, ...rest] = path;
    if (rest.length === 0) {
      this.set(key, value);
    } else {
      const node = this.get(key, true);
      if (isCollection(node))
        node.setIn(rest, value);
      else if (node === void 0 && this.schema)
        this.set(key, collectionFromPath(this.schema, rest, value));
      else
        throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
    }
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyComment.js
var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
function indentComment(comment, indent) {
  if (/^\n+$/.test(comment))
    return comment.substring(1);
  return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
}
var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/foldFlowLines.js
var FOLD_FLOW = "flow";
var FOLD_BLOCK = "block";
var FOLD_QUOTED = "quoted";
function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
  if (!lineWidth || lineWidth < 0)
    return text;
  if (lineWidth < minContentWidth)
    minContentWidth = 0;
  const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
  if (text.length <= endStep)
    return text;
  const folds = [];
  const escapedFolds = {};
  let end = lineWidth - indent.length;
  if (typeof indentAtStart === "number") {
    if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
      folds.push(0);
    else
      end = lineWidth - indentAtStart;
  }
  let split = void 0;
  let prev = void 0;
  let overflow = false;
  let i = -1;
  let escStart = -1;
  let escEnd = -1;
  if (mode === FOLD_BLOCK) {
    i = consumeMoreIndentedLines(text, i, indent.length);
    if (i !== -1)
      end = i + endStep;
  }
  for (let ch; ch = text[i += 1]; ) {
    if (mode === FOLD_QUOTED && ch === "\\") {
      escStart = i;
      switch (text[i + 1]) {
        case "x":
          i += 3;
          break;
        case "u":
          i += 5;
          break;
        case "U":
          i += 9;
          break;
        default:
          i += 1;
      }
      escEnd = i;
    }
    if (ch === "\n") {
      if (mode === FOLD_BLOCK)
        i = consumeMoreIndentedLines(text, i, indent.length);
      end = i + indent.length + endStep;
      split = void 0;
    } else {
      if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
        const next = text[i + 1];
        if (next && next !== " " && next !== "\n" && next !== "	")
          split = i;
      }
      if (i >= end) {
        if (split) {
          folds.push(split);
          end = split + endStep;
          split = void 0;
        } else if (mode === FOLD_QUOTED) {
          while (prev === " " || prev === "	") {
            prev = ch;
            ch = text[i += 1];
            overflow = true;
          }
          const j = i > escEnd + 1 ? i - 2 : escStart - 1;
          if (escapedFolds[j])
            return text;
          folds.push(j);
          escapedFolds[j] = true;
          end = j + endStep;
          split = void 0;
        } else {
          overflow = true;
        }
      }
    }
    prev = ch;
  }
  if (overflow && onOverflow)
    onOverflow();
  if (folds.length === 0)
    return text;
  if (onFold)
    onFold();
  let res = text.slice(0, folds[0]);
  for (let i2 = 0; i2 < folds.length; ++i2) {
    const fold = folds[i2];
    const end2 = folds[i2 + 1] || text.length;
    if (fold === 0)
      res = `
${indent}${text.slice(0, end2)}`;
    else {
      if (mode === FOLD_QUOTED && escapedFolds[fold])
        res += `${text[fold]}\\`;
      res += `
${indent}${text.slice(fold + 1, end2)}`;
    }
  }
  return res;
}
function consumeMoreIndentedLines(text, i, indent) {
  let end = i;
  let start = i + 1;
  let ch = text[start];
  while (ch === " " || ch === "	") {
    if (i < start + indent) {
      ch = text[++i];
    } else {
      do {
        ch = text[++i];
      } while (ch && ch !== "\n");
      end = i;
      start = i + 1;
      ch = text[start];
    }
  }
  return end;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyString.js
var getFoldOptions = (ctx, isBlock2) => ({
  indentAtStart: isBlock2 ? ctx.indent.length : ctx.indentAtStart,
  lineWidth: ctx.options.lineWidth,
  minContentWidth: ctx.options.minContentWidth
});
var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
function lineLengthOverLimit(str, lineWidth, indentLength) {
  if (!lineWidth || lineWidth < 0)
    return false;
  const limit = lineWidth - indentLength;
  const strLen = str.length;
  if (strLen <= limit)
    return false;
  for (let i = 0, start = 0; i < strLen; ++i) {
    if (str[i] === "\n") {
      if (i - start > limit)
        return true;
      start = i + 1;
      if (strLen - start <= limit)
        return false;
    }
  }
  return true;
}
function doubleQuotedString(value, ctx) {
  const json = JSON.stringify(value);
  if (ctx.options.doubleQuotedAsJSON)
    return json;
  const { implicitKey } = ctx;
  const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
  const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
  let str = "";
  let start = 0;
  for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
    if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
      str += json.slice(start, i) + "\\ ";
      i += 1;
      start = i;
      ch = "\\";
    }
    if (ch === "\\")
      switch (json[i + 1]) {
        case "u":
          {
            str += json.slice(start, i);
            const code = json.substr(i + 2, 4);
            switch (code) {
              case "0000":
                str += "\\0";
                break;
              case "0007":
                str += "\\a";
                break;
              case "000b":
                str += "\\v";
                break;
              case "001b":
                str += "\\e";
                break;
              case "0085":
                str += "\\N";
                break;
              case "00a0":
                str += "\\_";
                break;
              case "2028":
                str += "\\L";
                break;
              case "2029":
                str += "\\P";
                break;
              default:
                if (code.substr(0, 2) === "00")
                  str += "\\x" + code.substr(2);
                else
                  str += json.substr(i, 6);
            }
            i += 5;
            start = i + 1;
          }
          break;
        case "n":
          if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
            i += 1;
          } else {
            str += json.slice(start, i) + "\n\n";
            while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
              str += "\n";
              i += 2;
            }
            str += indent;
            if (json[i + 2] === " ")
              str += "\\";
            i += 1;
            start = i + 1;
          }
          break;
        default:
          i += 1;
      }
  }
  str = start ? str + json.slice(start) : json;
  return implicitKey ? str : foldFlowLines(str, indent, FOLD_QUOTED, getFoldOptions(ctx, false));
}
function singleQuotedString(value, ctx) {
  if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
    return doubleQuotedString(value, ctx);
  const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
  const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
  return ctx.implicitKey ? res : foldFlowLines(res, indent, FOLD_FLOW, getFoldOptions(ctx, false));
}
function quotedString(value, ctx) {
  const { singleQuote } = ctx.options;
  let qs;
  if (singleQuote === false)
    qs = doubleQuotedString;
  else {
    const hasDouble = value.includes('"');
    const hasSingle = value.includes("'");
    if (hasDouble && !hasSingle)
      qs = singleQuotedString;
    else if (hasSingle && !hasDouble)
      qs = doubleQuotedString;
    else
      qs = singleQuote ? singleQuotedString : doubleQuotedString;
  }
  return qs(value, ctx);
}
var blockEndNewlines;
try {
  blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
} catch {
  blockEndNewlines = /\n+(?!\n|$)/g;
}
function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
  const { blockQuote, commentString, lineWidth } = ctx.options;
  if (!blockQuote || /\n[\t ]+$/.test(value)) {
    return quotedString(value, ctx);
  }
  const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
  const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.BLOCK_FOLDED ? false : type === Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
  if (!value)
    return literal ? "|\n" : ">\n";
  let chomp;
  let endStart;
  for (endStart = value.length; endStart > 0; --endStart) {
    const ch = value[endStart - 1];
    if (ch !== "\n" && ch !== "	" && ch !== " ")
      break;
  }
  let end = value.substring(endStart);
  const endNlPos = end.indexOf("\n");
  if (endNlPos === -1) {
    chomp = "-";
  } else if (value === end || endNlPos !== end.length - 1) {
    chomp = "+";
    if (onChompKeep)
      onChompKeep();
  } else {
    chomp = "";
  }
  if (end) {
    value = value.slice(0, -end.length);
    if (end[end.length - 1] === "\n")
      end = end.slice(0, -1);
    end = end.replace(blockEndNewlines, `$&${indent}`);
  }
  let startWithSpace = false;
  let startEnd;
  let startNlPos = -1;
  for (startEnd = 0; startEnd < value.length; ++startEnd) {
    const ch = value[startEnd];
    if (ch === " ")
      startWithSpace = true;
    else if (ch === "\n")
      startNlPos = startEnd;
    else
      break;
  }
  let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
  if (start) {
    value = value.substring(start.length);
    start = start.replace(/\n+/g, `$&${indent}`);
  }
  const indentSize = indent ? "2" : "1";
  let header = (startWithSpace ? indentSize : "") + chomp;
  if (comment) {
    header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
    if (onComment)
      onComment();
  }
  if (!literal) {
    const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
    let literalFallback = false;
    const foldOptions = getFoldOptions(ctx, true);
    if (blockQuote !== "folded" && type !== Scalar.BLOCK_FOLDED) {
      foldOptions.onOverflow = () => {
        literalFallback = true;
      };
    }
    const body = foldFlowLines(`${start}${foldedValue}${end}`, indent, FOLD_BLOCK, foldOptions);
    if (!literalFallback)
      return `>${header}
${indent}${body}`;
  }
  value = value.replace(/\n+/g, `$&${indent}`);
  return `|${header}
${indent}${start}${value}${end}`;
}
function plainString(item, ctx, onComment, onChompKeep) {
  const { type, value } = item;
  const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
  if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
    return quotedString(value, ctx);
  }
  if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
    return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
  }
  if (!implicitKey && !inFlow && type !== Scalar.PLAIN && value.includes("\n")) {
    return blockString(item, ctx, onComment, onChompKeep);
  }
  if (containsDocumentMarker(value)) {
    if (indent === "") {
      ctx.forceBlockIndent = true;
      return blockString(item, ctx, onComment, onChompKeep);
    } else if (implicitKey && indent === indentStep) {
      return quotedString(value, ctx);
    }
  }
  const str = value.replace(/\n+/g, `$&
${indent}`);
  if (actualString) {
    const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
    const { compat, tags } = ctx.doc.schema;
    if (tags.some(test) || compat?.some(test))
      return quotedString(value, ctx);
  }
  return implicitKey ? str : foldFlowLines(str, indent, FOLD_FLOW, getFoldOptions(ctx, false));
}
function stringifyString(item, ctx, onComment, onChompKeep) {
  const { implicitKey, inFlow } = ctx;
  const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
  let { type } = item;
  if (type !== Scalar.QUOTE_DOUBLE) {
    if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
      type = Scalar.QUOTE_DOUBLE;
  }
  const _stringify = (_type) => {
    switch (_type) {
      case Scalar.BLOCK_FOLDED:
      case Scalar.BLOCK_LITERAL:
        return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
      case Scalar.QUOTE_DOUBLE:
        return doubleQuotedString(ss.value, ctx);
      case Scalar.QUOTE_SINGLE:
        return singleQuotedString(ss.value, ctx);
      case Scalar.PLAIN:
        return plainString(ss, ctx, onComment, onChompKeep);
      default:
        return null;
    }
  };
  let res = _stringify(type);
  if (res === null) {
    const { defaultKeyType, defaultStringType } = ctx.options;
    const t = implicitKey && defaultKeyType || defaultStringType;
    res = _stringify(t);
    if (res === null)
      throw new Error(`Unsupported default string type ${t}`);
  }
  return res;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringify.js
function createStringifyContext(doc, options) {
  const opt = Object.assign({
    blockQuote: true,
    commentString: stringifyComment,
    defaultKeyType: null,
    defaultStringType: "PLAIN",
    directives: null,
    doubleQuotedAsJSON: false,
    doubleQuotedMinMultiLineLength: 40,
    falseStr: "false",
    flowCollectionPadding: true,
    indentSeq: true,
    lineWidth: 80,
    minContentWidth: 20,
    nullStr: "null",
    simpleKeys: false,
    singleQuote: null,
    trailingComma: false,
    trueStr: "true",
    verifyAliasOrder: true
  }, doc.schema.toStringOptions, options);
  let inFlow;
  switch (opt.collectionStyle) {
    case "block":
      inFlow = false;
      break;
    case "flow":
      inFlow = true;
      break;
    default:
      inFlow = null;
  }
  return {
    anchors: /* @__PURE__ */ new Set(),
    doc,
    flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
    indent: "",
    indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
    inFlow,
    options: opt
  };
}
function getTagObject(tags, item) {
  if (item.tag) {
    const match = tags.filter((t) => t.tag === item.tag);
    if (match.length > 0)
      return match.find((t) => t.format === item.format) ?? match[0];
  }
  let tagObj = void 0;
  let obj;
  if (isScalar(item)) {
    obj = item.value;
    let match = tags.filter((t) => t.identify?.(obj));
    if (match.length > 1) {
      const testMatch = match.filter((t) => t.test);
      if (testMatch.length > 0)
        match = testMatch;
    }
    tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
  } else {
    obj = item;
    tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
  }
  if (!tagObj) {
    const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
    throw new Error(`Tag not resolved for ${name} value`);
  }
  return tagObj;
}
function stringifyProps(node, tagObj, { anchors, doc }) {
  if (!doc.directives)
    return "";
  const props = [];
  const anchor = (isScalar(node) || isCollection(node)) && node.anchor;
  if (anchor && anchorIsValid(anchor)) {
    anchors.add(anchor);
    props.push(`&${anchor}`);
  }
  const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
  if (tag)
    props.push(doc.directives.tagString(tag));
  return props.join(" ");
}
function stringify(item, ctx, onComment, onChompKeep) {
  if (isPair(item))
    return item.toString(ctx, onComment, onChompKeep);
  if (isAlias(item)) {
    if (ctx.doc.directives)
      return item.toString(ctx);
    if (ctx.resolvedAliases?.has(item)) {
      throw new TypeError(`Cannot stringify circular structure without alias nodes`);
    } else {
      if (ctx.resolvedAliases)
        ctx.resolvedAliases.add(item);
      else
        ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
      item = item.resolve(ctx.doc);
    }
  }
  let tagObj = void 0;
  const node = isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
  tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
  const props = stringifyProps(node, tagObj, ctx);
  if (props.length > 0)
    ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
  const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : isScalar(node) ? stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
  if (!props)
    return str;
  return isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyPair.js
function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
  const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
  let keyComment = isNode(key) && key.comment || null;
  if (simpleKeys) {
    if (keyComment) {
      throw new Error("With simple keys, key nodes cannot have comments");
    }
    if (isCollection(key) || !isNode(key) && typeof key === "object") {
      const msg = "With simple keys, collection cannot be used as a key value";
      throw new Error(msg);
    }
  }
  let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || isCollection(key) || (isScalar(key) ? key.type === Scalar.BLOCK_FOLDED || key.type === Scalar.BLOCK_LITERAL : typeof key === "object"));
  ctx = Object.assign({}, ctx, {
    allNullValues: false,
    implicitKey: !explicitKey && (simpleKeys || !allNullValues),
    indent: indent + indentStep
  });
  let keyCommentDone = false;
  let chompKeep = false;
  let str = stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
  if (!explicitKey && !ctx.inFlow && str.length > 1024) {
    if (simpleKeys)
      throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
    explicitKey = true;
  }
  if (ctx.inFlow) {
    if (allNullValues || value == null) {
      if (keyCommentDone && onComment)
        onComment();
      return str === "" ? "?" : explicitKey ? `? ${str}` : str;
    }
  } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
    str = `? ${str}`;
    if (keyComment && !keyCommentDone) {
      str += lineComment(str, ctx.indent, commentString(keyComment));
    } else if (chompKeep && onChompKeep)
      onChompKeep();
    return str;
  }
  if (keyCommentDone)
    keyComment = null;
  if (explicitKey) {
    if (keyComment)
      str += lineComment(str, ctx.indent, commentString(keyComment));
    str = `? ${str}
${indent}:`;
  } else {
    str = `${str}:`;
    if (keyComment)
      str += lineComment(str, ctx.indent, commentString(keyComment));
  }
  let vsb, vcb, valueComment;
  if (isNode(value)) {
    vsb = !!value.spaceBefore;
    vcb = value.commentBefore;
    valueComment = value.comment;
  } else {
    vsb = false;
    vcb = null;
    valueComment = null;
    if (value && typeof value === "object")
      value = doc.createNode(value);
  }
  ctx.implicitKey = false;
  if (!explicitKey && !keyComment && isScalar(value))
    ctx.indentAtStart = str.length + 1;
  chompKeep = false;
  if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && isSeq(value) && !value.flow && !value.tag && !value.anchor) {
    ctx.indent = ctx.indent.substring(2);
  }
  let valueCommentDone = false;
  const valueStr = stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
  let ws = " ";
  if (keyComment || vsb || vcb) {
    ws = vsb ? "\n" : "";
    if (vcb) {
      const cs = commentString(vcb);
      ws += `
${indentComment(cs, ctx.indent)}`;
    }
    if (valueStr === "" && !ctx.inFlow) {
      if (ws === "\n" && valueComment)
        ws = "\n\n";
    } else {
      ws += `
${ctx.indent}`;
    }
  } else if (!explicitKey && isCollection(value)) {
    const vs0 = valueStr[0];
    const nl0 = valueStr.indexOf("\n");
    const hasNewline = nl0 !== -1;
    const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
    if (hasNewline || !flow) {
      let hasPropsLine = false;
      if (hasNewline && (vs0 === "&" || vs0 === "!")) {
        let sp0 = valueStr.indexOf(" ");
        if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
          sp0 = valueStr.indexOf(" ", sp0 + 1);
        }
        if (sp0 === -1 || nl0 < sp0)
          hasPropsLine = true;
      }
      if (!hasPropsLine)
        ws = `
${ctx.indent}`;
    }
  } else if (valueStr === "" || valueStr[0] === "\n") {
    ws = "";
  }
  str += ws + valueStr;
  if (ctx.inFlow) {
    if (valueCommentDone && onComment)
      onComment();
  } else if (valueComment && !valueCommentDone) {
    str += lineComment(str, ctx.indent, commentString(valueComment));
  } else if (chompKeep && onChompKeep) {
    onChompKeep();
  }
  return str;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/log.js
function warn(logLevel, warning) {
  if (logLevel === "debug" || logLevel === "warn") {
    console.warn(warning);
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/merge.js
var MERGE_KEY = "<<";
var merge = {
  identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
  default: "key",
  tag: "tag:yaml.org,2002:merge",
  test: /^<<$/,
  resolve: () => Object.assign(new Scalar(Symbol(MERGE_KEY)), {
    addToJSMap: addMergeToJSMap
  }),
  stringify: () => MERGE_KEY
};
var isMergeKey = (ctx, key) => (merge.identify(key) || isScalar(key) && (!key.type || key.type === Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
function addMergeToJSMap(ctx, map2, value) {
  const source = resolveAliasValue(ctx, value);
  if (isSeq(source))
    for (const it of source.items)
      mergeValue(ctx, map2, it);
  else if (Array.isArray(source))
    for (const it of source)
      mergeValue(ctx, map2, it);
  else
    mergeValue(ctx, map2, source);
}
function mergeValue(ctx, map2, value) {
  const source = resolveAliasValue(ctx, value);
  if (!isMap(source))
    throw new Error("Merge sources must be maps or map aliases");
  const srcMap = source.toJSON(null, ctx, Map);
  for (const [key, value2] of srcMap) {
    if (map2 instanceof Map) {
      if (!map2.has(key))
        map2.set(key, value2);
    } else if (map2 instanceof Set) {
      map2.add(key);
    } else if (!Object.prototype.hasOwnProperty.call(map2, key)) {
      Object.defineProperty(map2, key, {
        value: value2,
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
  }
  return map2;
}
function resolveAliasValue(ctx, value) {
  return ctx && isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/addPairToJSMap.js
function addPairToJSMap(ctx, map2, { key, value }) {
  if (isNode(key) && key.addToJSMap)
    key.addToJSMap(ctx, map2, value);
  else if (isMergeKey(ctx, key))
    addMergeToJSMap(ctx, map2, value);
  else {
    const jsKey = toJS(key, "", ctx);
    if (map2 instanceof Map) {
      map2.set(jsKey, toJS(value, jsKey, ctx));
    } else if (map2 instanceof Set) {
      map2.add(jsKey);
    } else {
      const stringKey = stringifyKey(key, jsKey, ctx);
      const jsValue = toJS(value, stringKey, ctx);
      if (stringKey in map2)
        Object.defineProperty(map2, stringKey, {
          value: jsValue,
          writable: true,
          enumerable: true,
          configurable: true
        });
      else
        map2[stringKey] = jsValue;
    }
  }
  return map2;
}
function stringifyKey(key, jsKey, ctx) {
  if (jsKey === null)
    return "";
  if (typeof jsKey !== "object")
    return String(jsKey);
  if (isNode(key) && ctx?.doc) {
    const strCtx = createStringifyContext(ctx.doc, {});
    strCtx.anchors = /* @__PURE__ */ new Set();
    for (const node of ctx.anchors.keys())
      strCtx.anchors.add(node.anchor);
    strCtx.inFlow = true;
    strCtx.inStringifyKey = true;
    const strKey = key.toString(strCtx);
    if (!ctx.mapKeyWarned) {
      let jsonStr = JSON.stringify(strKey);
      if (jsonStr.length > 40)
        jsonStr = jsonStr.substring(0, 36) + '..."';
      warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
      ctx.mapKeyWarned = true;
    }
    return strKey;
  }
  return JSON.stringify(jsKey);
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/Pair.js
function createPair(key, value, ctx) {
  const k = createNode(key, void 0, ctx);
  const v = createNode(value, void 0, ctx);
  return new Pair(k, v);
}
var Pair = class _Pair {
  constructor(key, value = null) {
    Object.defineProperty(this, NODE_TYPE, { value: PAIR });
    this.key = key;
    this.value = value;
  }
  clone(schema4) {
    let { key, value } = this;
    if (isNode(key))
      key = key.clone(schema4);
    if (isNode(value))
      value = value.clone(schema4);
    return new _Pair(key, value);
  }
  toJSON(_, ctx) {
    const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
    return addPairToJSMap(ctx, pair, this);
  }
  toString(ctx, onComment, onChompKeep) {
    return ctx?.doc ? stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyCollection.js
function stringifyCollection(collection, ctx, options) {
  const flow = ctx.inFlow ?? collection.flow;
  const stringify4 = flow ? stringifyFlowCollection : stringifyBlockCollection;
  return stringify4(collection, ctx, options);
}
function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
  const { indent, options: { commentString } } = ctx;
  const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
  let chompKeep = false;
  const lines = [];
  for (let i = 0; i < items.length; ++i) {
    const item = items[i];
    let comment2 = null;
    if (isNode(item)) {
      if (!chompKeep && item.spaceBefore)
        lines.push("");
      addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
      if (item.comment)
        comment2 = item.comment;
    } else if (isPair(item)) {
      const ik = isNode(item.key) ? item.key : null;
      if (ik) {
        if (!chompKeep && ik.spaceBefore)
          lines.push("");
        addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
      }
    }
    chompKeep = false;
    let str2 = stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
    if (comment2)
      str2 += lineComment(str2, itemIndent, commentString(comment2));
    if (chompKeep && comment2)
      chompKeep = false;
    lines.push(blockItemPrefix + str2);
  }
  let str;
  if (lines.length === 0) {
    str = flowChars.start + flowChars.end;
  } else {
    str = lines[0];
    for (let i = 1; i < lines.length; ++i) {
      const line = lines[i];
      str += line ? `
${indent}${line}` : "\n";
    }
  }
  if (comment) {
    str += "\n" + indentComment(commentString(comment), indent);
    if (onComment)
      onComment();
  } else if (chompKeep && onChompKeep)
    onChompKeep();
  return str;
}
function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
  const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
  itemIndent += indentStep;
  const itemCtx = Object.assign({}, ctx, {
    indent: itemIndent,
    inFlow: true,
    type: null
  });
  let reqNewline = false;
  let linesAtValue = 0;
  const lines = [];
  for (let i = 0; i < items.length; ++i) {
    const item = items[i];
    let comment = null;
    if (isNode(item)) {
      if (item.spaceBefore)
        lines.push("");
      addCommentBefore(ctx, lines, item.commentBefore, false);
      if (item.comment)
        comment = item.comment;
    } else if (isPair(item)) {
      const ik = isNode(item.key) ? item.key : null;
      if (ik) {
        if (ik.spaceBefore)
          lines.push("");
        addCommentBefore(ctx, lines, ik.commentBefore, false);
        if (ik.comment)
          reqNewline = true;
      }
      const iv = isNode(item.value) ? item.value : null;
      if (iv) {
        if (iv.comment)
          comment = iv.comment;
        if (iv.commentBefore)
          reqNewline = true;
      } else if (item.value == null && ik?.comment) {
        comment = ik.comment;
      }
    }
    if (comment)
      reqNewline = true;
    let str = stringify(item, itemCtx, () => comment = null);
    reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
    if (i < items.length - 1) {
      str += ",";
    } else if (ctx.options.trailingComma) {
      if (ctx.options.lineWidth > 0) {
        reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
      }
      if (reqNewline) {
        str += ",";
      }
    }
    if (comment)
      str += lineComment(str, itemIndent, commentString(comment));
    lines.push(str);
    linesAtValue = lines.length;
  }
  const { start, end } = flowChars;
  if (lines.length === 0) {
    return start + end;
  } else {
    if (!reqNewline) {
      const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
      reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
    }
    if (reqNewline) {
      let str = start;
      for (const line of lines)
        str += line ? `
${indentStep}${indent}${line}` : "\n";
      return `${str}
${indent}${end}`;
    } else {
      return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
    }
  }
}
function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
  if (comment && chompKeep)
    comment = comment.replace(/^\n+/, "");
  if (comment) {
    const ic = indentComment(commentString(comment), indent);
    lines.push(ic.trimStart());
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/YAMLMap.js
function findPair(items, key) {
  const k = isScalar(key) ? key.value : key;
  for (const it of items) {
    if (isPair(it)) {
      if (it.key === key || it.key === k)
        return it;
      if (isScalar(it.key) && it.key.value === k)
        return it;
    }
  }
  return void 0;
}
var YAMLMap = class extends Collection {
  static get tagName() {
    return "tag:yaml.org,2002:map";
  }
  constructor(schema4) {
    super(MAP, schema4);
    this.items = [];
  }
  /**
   * A generic collection parsing method that can be extended
   * to other node classes that inherit from YAMLMap
   */
  static from(schema4, obj, ctx) {
    const { keepUndefined, replacer } = ctx;
    const map2 = new this(schema4);
    const add = (key, value) => {
      if (typeof replacer === "function")
        value = replacer.call(obj, key, value);
      else if (Array.isArray(replacer) && !replacer.includes(key))
        return;
      if (value !== void 0 || keepUndefined)
        map2.items.push(createPair(key, value, ctx));
    };
    if (obj instanceof Map) {
      for (const [key, value] of obj)
        add(key, value);
    } else if (obj && typeof obj === "object") {
      for (const key of Object.keys(obj))
        add(key, obj[key]);
    }
    if (typeof schema4.sortMapEntries === "function") {
      map2.items.sort(schema4.sortMapEntries);
    }
    return map2;
  }
  /**
   * Adds a value to the collection.
   *
   * @param overwrite - If not set `true`, using a key that is already in the
   *   collection will throw. Otherwise, overwrites the previous value.
   */
  add(pair, overwrite) {
    let _pair;
    if (isPair(pair))
      _pair = pair;
    else if (!pair || typeof pair !== "object" || !("key" in pair)) {
      _pair = new Pair(pair, pair?.value);
    } else
      _pair = new Pair(pair.key, pair.value);
    const prev = findPair(this.items, _pair.key);
    const sortEntries = this.schema?.sortMapEntries;
    if (prev) {
      if (!overwrite)
        throw new Error(`Key ${_pair.key} already set`);
      if (isScalar(prev.value) && isScalarValue(_pair.value))
        prev.value.value = _pair.value;
      else
        prev.value = _pair.value;
    } else if (sortEntries) {
      const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
      if (i === -1)
        this.items.push(_pair);
      else
        this.items.splice(i, 0, _pair);
    } else {
      this.items.push(_pair);
    }
  }
  delete(key) {
    const it = findPair(this.items, key);
    if (!it)
      return false;
    const del = this.items.splice(this.items.indexOf(it), 1);
    return del.length > 0;
  }
  get(key, keepScalar) {
    const it = findPair(this.items, key);
    const node = it?.value;
    return (!keepScalar && isScalar(node) ? node.value : node) ?? void 0;
  }
  has(key) {
    return !!findPair(this.items, key);
  }
  set(key, value) {
    this.add(new Pair(key, value), true);
  }
  /**
   * @param ctx - Conversion context, originally set in Document#toJS()
   * @param {Class} Type - If set, forces the returned collection type
   * @returns Instance of Type, Map, or Object
   */
  toJSON(_, ctx, Type) {
    const map2 = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
    if (ctx?.onCreate)
      ctx.onCreate(map2);
    for (const item of this.items)
      addPairToJSMap(ctx, map2, item);
    return map2;
  }
  toString(ctx, onComment, onChompKeep) {
    if (!ctx)
      return JSON.stringify(this);
    for (const item of this.items) {
      if (!isPair(item))
        throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
    }
    if (!ctx.allNullValues && this.hasAllNullValues(false))
      ctx = Object.assign({}, ctx, { allNullValues: true });
    return stringifyCollection(this, ctx, {
      blockItemPrefix: "",
      flowChars: { start: "{", end: "}" },
      itemIndent: ctx.indent || "",
      onChompKeep,
      onComment
    });
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/common/map.js
var map = {
  collection: "map",
  default: true,
  nodeClass: YAMLMap,
  tag: "tag:yaml.org,2002:map",
  resolve(map2, onError) {
    if (!isMap(map2))
      onError("Expected a mapping for this tag");
    return map2;
  },
  createNode: (schema4, obj, ctx) => YAMLMap.from(schema4, obj, ctx)
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/nodes/YAMLSeq.js
var YAMLSeq = class extends Collection {
  static get tagName() {
    return "tag:yaml.org,2002:seq";
  }
  constructor(schema4) {
    super(SEQ, schema4);
    this.items = [];
  }
  add(value) {
    this.items.push(value);
  }
  /**
   * Removes a value from the collection.
   *
   * `key` must contain a representation of an integer for this to succeed.
   * It may be wrapped in a `Scalar`.
   *
   * @returns `true` if the item was found and removed.
   */
  delete(key) {
    const idx = asItemIndex(key);
    if (typeof idx !== "number")
      return false;
    const del = this.items.splice(idx, 1);
    return del.length > 0;
  }
  get(key, keepScalar) {
    const idx = asItemIndex(key);
    if (typeof idx !== "number")
      return void 0;
    const it = this.items[idx];
    return !keepScalar && isScalar(it) ? it.value : it;
  }
  /**
   * Checks if the collection includes a value with the key `key`.
   *
   * `key` must contain a representation of an integer for this to succeed.
   * It may be wrapped in a `Scalar`.
   */
  has(key) {
    const idx = asItemIndex(key);
    return typeof idx === "number" && idx < this.items.length;
  }
  /**
   * Sets a value in this collection. For `!!set`, `value` needs to be a
   * boolean to add/remove the item from the set.
   *
   * If `key` does not contain a representation of an integer, this will throw.
   * It may be wrapped in a `Scalar`.
   */
  set(key, value) {
    const idx = asItemIndex(key);
    if (typeof idx !== "number")
      throw new Error(`Expected a valid index, not ${key}.`);
    const prev = this.items[idx];
    if (isScalar(prev) && isScalarValue(value))
      prev.value = value;
    else
      this.items[idx] = value;
  }
  toJSON(_, ctx) {
    const seq2 = [];
    if (ctx?.onCreate)
      ctx.onCreate(seq2);
    let i = 0;
    for (const item of this.items)
      seq2.push(toJS(item, String(i++), ctx));
    return seq2;
  }
  toString(ctx, onComment, onChompKeep) {
    if (!ctx)
      return JSON.stringify(this);
    return stringifyCollection(this, ctx, {
      blockItemPrefix: "- ",
      flowChars: { start: "[", end: "]" },
      itemIndent: (ctx.indent || "") + "  ",
      onChompKeep,
      onComment
    });
  }
  static from(schema4, obj, ctx) {
    const { replacer } = ctx;
    const seq2 = new this(schema4);
    if (obj && Symbol.iterator in Object(obj)) {
      let i = 0;
      for (let it of obj) {
        if (typeof replacer === "function") {
          const key = obj instanceof Set ? it : String(i++);
          it = replacer.call(obj, key, it);
        }
        seq2.items.push(createNode(it, void 0, ctx));
      }
    }
    return seq2;
  }
};
function asItemIndex(key) {
  let idx = isScalar(key) ? key.value : key;
  if (idx && typeof idx === "string")
    idx = Number(idx);
  return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/common/seq.js
var seq = {
  collection: "seq",
  default: true,
  nodeClass: YAMLSeq,
  tag: "tag:yaml.org,2002:seq",
  resolve(seq2, onError) {
    if (!isSeq(seq2))
      onError("Expected a sequence for this tag");
    return seq2;
  },
  createNode: (schema4, obj, ctx) => YAMLSeq.from(schema4, obj, ctx)
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/common/string.js
var string = {
  identify: (value) => typeof value === "string",
  default: true,
  tag: "tag:yaml.org,2002:str",
  resolve: (str) => str,
  stringify(item, ctx, onComment, onChompKeep) {
    ctx = Object.assign({ actualString: true }, ctx);
    return stringifyString(item, ctx, onComment, onChompKeep);
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/common/null.js
var nullTag = {
  identify: (value) => value == null,
  createNode: () => new Scalar(null),
  default: true,
  tag: "tag:yaml.org,2002:null",
  test: /^(?:~|[Nn]ull|NULL)?$/,
  resolve: () => new Scalar(null),
  stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/core/bool.js
var boolTag = {
  identify: (value) => typeof value === "boolean",
  default: true,
  tag: "tag:yaml.org,2002:bool",
  test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
  resolve: (str) => new Scalar(str[0] === "t" || str[0] === "T"),
  stringify({ source, value }, ctx) {
    if (source && boolTag.test.test(source)) {
      const sv = source[0] === "t" || source[0] === "T";
      if (value === sv)
        return source;
    }
    return value ? ctx.options.trueStr : ctx.options.falseStr;
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyNumber.js
function stringifyNumber({ format, minFractionDigits, tag, value }) {
  if (typeof value === "bigint")
    return String(value);
  const num = typeof value === "number" ? value : Number(value);
  if (!isFinite(num))
    return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
  let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
  if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
    let i = n.indexOf(".");
    if (i < 0) {
      i = n.length;
      n += ".";
    }
    let d = minFractionDigits - (n.length - i - 1);
    while (d-- > 0)
      n += "0";
  }
  return n;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/core/float.js
var floatNaN = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
  resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
  stringify: stringifyNumber
};
var floatExp = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  format: "EXP",
  test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
  resolve: (str) => parseFloat(str),
  stringify(node) {
    const num = Number(node.value);
    return isFinite(num) ? num.toExponential() : stringifyNumber(node);
  }
};
var float = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
  resolve(str) {
    const node = new Scalar(parseFloat(str));
    const dot = str.indexOf(".");
    if (dot !== -1 && str[str.length - 1] === "0")
      node.minFractionDigits = str.length - dot - 1;
    return node;
  },
  stringify: stringifyNumber
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/core/int.js
var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
function intStringify(node, radix, prefix) {
  const { value } = node;
  if (intIdentify(value) && value >= 0)
    return prefix + value.toString(radix);
  return stringifyNumber(node);
}
var intOct = {
  identify: (value) => intIdentify(value) && value >= 0,
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "OCT",
  test: /^0o[0-7]+$/,
  resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
  stringify: (node) => intStringify(node, 8, "0o")
};
var int = {
  identify: intIdentify,
  default: true,
  tag: "tag:yaml.org,2002:int",
  test: /^[-+]?[0-9]+$/,
  resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
  stringify: stringifyNumber
};
var intHex = {
  identify: (value) => intIdentify(value) && value >= 0,
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "HEX",
  test: /^0x[0-9a-fA-F]+$/,
  resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
  stringify: (node) => intStringify(node, 16, "0x")
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/core/schema.js
var schema = [
  map,
  seq,
  string,
  nullTag,
  boolTag,
  intOct,
  int,
  intHex,
  floatNaN,
  floatExp,
  float
];

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/json/schema.js
function intIdentify2(value) {
  return typeof value === "bigint" || Number.isInteger(value);
}
var stringifyJSON = ({ value }) => JSON.stringify(value);
var jsonScalars = [
  {
    identify: (value) => typeof value === "string",
    default: true,
    tag: "tag:yaml.org,2002:str",
    resolve: (str) => str,
    stringify: stringifyJSON
  },
  {
    identify: (value) => value == null,
    createNode: () => new Scalar(null),
    default: true,
    tag: "tag:yaml.org,2002:null",
    test: /^null$/,
    resolve: () => null,
    stringify: stringifyJSON
  },
  {
    identify: (value) => typeof value === "boolean",
    default: true,
    tag: "tag:yaml.org,2002:bool",
    test: /^true$|^false$/,
    resolve: (str) => str === "true",
    stringify: stringifyJSON
  },
  {
    identify: intIdentify2,
    default: true,
    tag: "tag:yaml.org,2002:int",
    test: /^-?(?:0|[1-9][0-9]*)$/,
    resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
    stringify: ({ value }) => intIdentify2(value) ? value.toString() : JSON.stringify(value)
  },
  {
    identify: (value) => typeof value === "number",
    default: true,
    tag: "tag:yaml.org,2002:float",
    test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
    resolve: (str) => parseFloat(str),
    stringify: stringifyJSON
  }
];
var jsonError = {
  default: true,
  tag: "",
  test: /^/,
  resolve(str, onError) {
    onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
    return str;
  }
};
var schema2 = [map, seq].concat(jsonScalars, jsonError);

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/binary.js
var binary = {
  identify: (value) => value instanceof Uint8Array,
  // Buffer inherits from Uint8Array
  default: false,
  tag: "tag:yaml.org,2002:binary",
  /**
   * Returns a Buffer in node and an Uint8Array in browsers
   *
   * To use the resulting buffer as an image, you'll want to do something like:
   *
   *   const blob = new Blob([buffer], { type: 'image/jpeg' })
   *   document.querySelector('#photo').src = URL.createObjectURL(blob)
   */
  resolve(src, onError) {
    if (typeof atob === "function") {
      const str = atob(src.replace(/[\n\r]/g, ""));
      const buffer = new Uint8Array(str.length);
      for (let i = 0; i < str.length; ++i)
        buffer[i] = str.charCodeAt(i);
      return buffer;
    } else {
      onError("This environment does not support reading binary tags; either Buffer or atob is required");
      return src;
    }
  },
  stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
    if (!value)
      return "";
    const buf = value;
    let str;
    if (typeof btoa === "function") {
      let s = "";
      for (let i = 0; i < buf.length; ++i)
        s += String.fromCharCode(buf[i]);
      str = btoa(s);
    } else {
      throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
    }
    type ?? (type = Scalar.BLOCK_LITERAL);
    if (type !== Scalar.QUOTE_DOUBLE) {
      const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
      const n = Math.ceil(str.length / lineWidth);
      const lines = new Array(n);
      for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
        lines[i] = str.substr(o, lineWidth);
      }
      str = lines.join(type === Scalar.BLOCK_LITERAL ? "\n" : " ");
    }
    return stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/pairs.js
function resolvePairs(seq2, onError) {
  if (isSeq(seq2)) {
    for (let i = 0; i < seq2.items.length; ++i) {
      let item = seq2.items[i];
      if (isPair(item))
        continue;
      else if (isMap(item)) {
        if (item.items.length > 1)
          onError("Each pair must have its own sequence indicator");
        const pair = item.items[0] || new Pair(new Scalar(null));
        if (item.commentBefore)
          pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
        if (item.comment) {
          const cn = pair.value ?? pair.key;
          cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
        }
        item = pair;
      }
      seq2.items[i] = isPair(item) ? item : new Pair(item);
    }
  } else
    onError("Expected a sequence for this tag");
  return seq2;
}
function createPairs(schema4, iterable, ctx) {
  const { replacer } = ctx;
  const pairs2 = new YAMLSeq(schema4);
  pairs2.tag = "tag:yaml.org,2002:pairs";
  let i = 0;
  if (iterable && Symbol.iterator in Object(iterable))
    for (let it of iterable) {
      if (typeof replacer === "function")
        it = replacer.call(iterable, String(i++), it);
      let key, value;
      if (Array.isArray(it)) {
        if (it.length === 2) {
          key = it[0];
          value = it[1];
        } else
          throw new TypeError(`Expected [key, value] tuple: ${it}`);
      } else if (it && it instanceof Object) {
        const keys = Object.keys(it);
        if (keys.length === 1) {
          key = keys[0];
          value = it[key];
        } else {
          throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
        }
      } else {
        key = it;
      }
      pairs2.items.push(createPair(key, value, ctx));
    }
  return pairs2;
}
var pairs = {
  collection: "seq",
  default: false,
  tag: "tag:yaml.org,2002:pairs",
  resolve: resolvePairs,
  createNode: createPairs
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/omap.js
var YAMLOMap = class _YAMLOMap extends YAMLSeq {
  constructor() {
    super();
    this.add = YAMLMap.prototype.add.bind(this);
    this.delete = YAMLMap.prototype.delete.bind(this);
    this.get = YAMLMap.prototype.get.bind(this);
    this.has = YAMLMap.prototype.has.bind(this);
    this.set = YAMLMap.prototype.set.bind(this);
    this.tag = _YAMLOMap.tag;
  }
  /**
   * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
   * but TypeScript won't allow widening the signature of a child method.
   */
  toJSON(_, ctx) {
    if (!ctx)
      return super.toJSON(_);
    const map2 = /* @__PURE__ */ new Map();
    if (ctx?.onCreate)
      ctx.onCreate(map2);
    for (const pair of this.items) {
      let key, value;
      if (isPair(pair)) {
        key = toJS(pair.key, "", ctx);
        value = toJS(pair.value, key, ctx);
      } else {
        key = toJS(pair, "", ctx);
      }
      if (map2.has(key))
        throw new Error("Ordered maps must not include duplicate keys");
      map2.set(key, value);
    }
    return map2;
  }
  static from(schema4, iterable, ctx) {
    const pairs2 = createPairs(schema4, iterable, ctx);
    const omap2 = new this();
    omap2.items = pairs2.items;
    return omap2;
  }
};
YAMLOMap.tag = "tag:yaml.org,2002:omap";
var omap = {
  collection: "seq",
  identify: (value) => value instanceof Map,
  nodeClass: YAMLOMap,
  default: false,
  tag: "tag:yaml.org,2002:omap",
  resolve(seq2, onError) {
    const pairs2 = resolvePairs(seq2, onError);
    const seenKeys = [];
    for (const { key } of pairs2.items) {
      if (isScalar(key)) {
        if (seenKeys.includes(key.value)) {
          onError(`Ordered maps must not include duplicate keys: ${key.value}`);
        } else {
          seenKeys.push(key.value);
        }
      }
    }
    return Object.assign(new YAMLOMap(), pairs2);
  },
  createNode: (schema4, iterable, ctx) => YAMLOMap.from(schema4, iterable, ctx)
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/bool.js
function boolStringify({ value, source }, ctx) {
  const boolObj = value ? trueTag : falseTag;
  if (source && boolObj.test.test(source))
    return source;
  return value ? ctx.options.trueStr : ctx.options.falseStr;
}
var trueTag = {
  identify: (value) => value === true,
  default: true,
  tag: "tag:yaml.org,2002:bool",
  test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
  resolve: () => new Scalar(true),
  stringify: boolStringify
};
var falseTag = {
  identify: (value) => value === false,
  default: true,
  tag: "tag:yaml.org,2002:bool",
  test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
  resolve: () => new Scalar(false),
  stringify: boolStringify
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/float.js
var floatNaN2 = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
  resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
  stringify: stringifyNumber
};
var floatExp2 = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  format: "EXP",
  test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
  resolve: (str) => parseFloat(str.replace(/_/g, "")),
  stringify(node) {
    const num = Number(node.value);
    return isFinite(num) ? num.toExponential() : stringifyNumber(node);
  }
};
var float2 = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
  resolve(str) {
    const node = new Scalar(parseFloat(str.replace(/_/g, "")));
    const dot = str.indexOf(".");
    if (dot !== -1) {
      const f = str.substring(dot + 1).replace(/_/g, "");
      if (f[f.length - 1] === "0")
        node.minFractionDigits = f.length;
    }
    return node;
  },
  stringify: stringifyNumber
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/int.js
var intIdentify3 = (value) => typeof value === "bigint" || Number.isInteger(value);
function intResolve2(str, offset, radix, { intAsBigInt }) {
  const sign = str[0];
  if (sign === "-" || sign === "+")
    offset += 1;
  str = str.substring(offset).replace(/_/g, "");
  if (intAsBigInt) {
    switch (radix) {
      case 2:
        str = `0b${str}`;
        break;
      case 8:
        str = `0o${str}`;
        break;
      case 16:
        str = `0x${str}`;
        break;
    }
    const n2 = BigInt(str);
    return sign === "-" ? BigInt(-1) * n2 : n2;
  }
  const n = parseInt(str, radix);
  return sign === "-" ? -1 * n : n;
}
function intStringify2(node, radix, prefix) {
  const { value } = node;
  if (intIdentify3(value)) {
    const str = value.toString(radix);
    return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
  }
  return stringifyNumber(node);
}
var intBin = {
  identify: intIdentify3,
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "BIN",
  test: /^[-+]?0b[0-1_]+$/,
  resolve: (str, _onError, opt) => intResolve2(str, 2, 2, opt),
  stringify: (node) => intStringify2(node, 2, "0b")
};
var intOct2 = {
  identify: intIdentify3,
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "OCT",
  test: /^[-+]?0[0-7_]+$/,
  resolve: (str, _onError, opt) => intResolve2(str, 1, 8, opt),
  stringify: (node) => intStringify2(node, 8, "0")
};
var int2 = {
  identify: intIdentify3,
  default: true,
  tag: "tag:yaml.org,2002:int",
  test: /^[-+]?[0-9][0-9_]*$/,
  resolve: (str, _onError, opt) => intResolve2(str, 0, 10, opt),
  stringify: stringifyNumber
};
var intHex2 = {
  identify: intIdentify3,
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "HEX",
  test: /^[-+]?0x[0-9a-fA-F_]+$/,
  resolve: (str, _onError, opt) => intResolve2(str, 2, 16, opt),
  stringify: (node) => intStringify2(node, 16, "0x")
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/set.js
var YAMLSet = class _YAMLSet extends YAMLMap {
  constructor(schema4) {
    super(schema4);
    this.tag = _YAMLSet.tag;
  }
  add(key) {
    let pair;
    if (isPair(key))
      pair = key;
    else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
      pair = new Pair(key.key, null);
    else
      pair = new Pair(key, null);
    const prev = findPair(this.items, pair.key);
    if (!prev)
      this.items.push(pair);
  }
  /**
   * If `keepPair` is `true`, returns the Pair matching `key`.
   * Otherwise, returns the value of that Pair's key.
   */
  get(key, keepPair) {
    const pair = findPair(this.items, key);
    return !keepPair && isPair(pair) ? isScalar(pair.key) ? pair.key.value : pair.key : pair;
  }
  set(key, value) {
    if (typeof value !== "boolean")
      throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
    const prev = findPair(this.items, key);
    if (prev && !value) {
      this.items.splice(this.items.indexOf(prev), 1);
    } else if (!prev && value) {
      this.items.push(new Pair(key));
    }
  }
  toJSON(_, ctx) {
    return super.toJSON(_, ctx, Set);
  }
  toString(ctx, onComment, onChompKeep) {
    if (!ctx)
      return JSON.stringify(this);
    if (this.hasAllNullValues(true))
      return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
    else
      throw new Error("Set items must all have null values");
  }
  static from(schema4, iterable, ctx) {
    const { replacer } = ctx;
    const set2 = new this(schema4);
    if (iterable && Symbol.iterator in Object(iterable))
      for (let value of iterable) {
        if (typeof replacer === "function")
          value = replacer.call(iterable, value, value);
        set2.items.push(createPair(value, null, ctx));
      }
    return set2;
  }
};
YAMLSet.tag = "tag:yaml.org,2002:set";
var set = {
  collection: "map",
  identify: (value) => value instanceof Set,
  nodeClass: YAMLSet,
  default: false,
  tag: "tag:yaml.org,2002:set",
  createNode: (schema4, iterable, ctx) => YAMLSet.from(schema4, iterable, ctx),
  resolve(map2, onError) {
    if (isMap(map2)) {
      if (map2.hasAllNullValues(true))
        return Object.assign(new YAMLSet(), map2);
      else
        onError("Set items must all have null values");
    } else
      onError("Expected a mapping for this tag");
    return map2;
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/timestamp.js
function parseSexagesimal(str, asBigInt) {
  const sign = str[0];
  const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
  const num = (n) => asBigInt ? BigInt(n) : Number(n);
  const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
  return sign === "-" ? num(-1) * res : res;
}
function stringifySexagesimal(node) {
  let { value } = node;
  let num = (n) => n;
  if (typeof value === "bigint")
    num = (n) => BigInt(n);
  else if (isNaN(value) || !isFinite(value))
    return stringifyNumber(node);
  let sign = "";
  if (value < 0) {
    sign = "-";
    value *= num(-1);
  }
  const _60 = num(60);
  const parts = [value % _60];
  if (value < 60) {
    parts.unshift(0);
  } else {
    value = (value - parts[0]) / _60;
    parts.unshift(value % _60);
    if (value >= 60) {
      value = (value - parts[0]) / _60;
      parts.unshift(value);
    }
  }
  return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
}
var intTime = {
  identify: (value) => typeof value === "bigint" || Number.isInteger(value),
  default: true,
  tag: "tag:yaml.org,2002:int",
  format: "TIME",
  test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
  resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
  stringify: stringifySexagesimal
};
var floatTime = {
  identify: (value) => typeof value === "number",
  default: true,
  tag: "tag:yaml.org,2002:float",
  format: "TIME",
  test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
  resolve: (str) => parseSexagesimal(str, false),
  stringify: stringifySexagesimal
};
var timestamp = {
  identify: (value) => value instanceof Date,
  default: true,
  tag: "tag:yaml.org,2002:timestamp",
  // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
  // may be omitted altogether, resulting in a date format. In such a case, the time part is
  // assumed to be 00:00:00Z (start of day, UTC).
  test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
  resolve(str) {
    const match = str.match(timestamp.test);
    if (!match)
      throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
    const [, year, month, day, hour, minute, second] = match.map(Number);
    const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
    let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
    const tz = match[8];
    if (tz && tz !== "Z") {
      let d = parseSexagesimal(tz, false);
      if (Math.abs(d) < 30)
        d *= 60;
      date -= 6e4 * d;
    }
    return new Date(date);
  },
  stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/yaml-1.1/schema.js
var schema3 = [
  map,
  seq,
  string,
  nullTag,
  trueTag,
  falseTag,
  intBin,
  intOct2,
  int2,
  intHex2,
  floatNaN2,
  floatExp2,
  float2,
  binary,
  merge,
  omap,
  pairs,
  set,
  intTime,
  floatTime,
  timestamp
];

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/tags.js
var schemas = /* @__PURE__ */ new Map([
  ["core", schema],
  ["failsafe", [map, seq, string]],
  ["json", schema2],
  ["yaml11", schema3],
  ["yaml-1.1", schema3]
]);
var tagsByName = {
  binary,
  bool: boolTag,
  float,
  floatExp,
  floatNaN,
  floatTime,
  int,
  intHex,
  intOct,
  intTime,
  map,
  merge,
  null: nullTag,
  omap,
  pairs,
  seq,
  set,
  timestamp
};
var coreKnownTags = {
  "tag:yaml.org,2002:binary": binary,
  "tag:yaml.org,2002:merge": merge,
  "tag:yaml.org,2002:omap": omap,
  "tag:yaml.org,2002:pairs": pairs,
  "tag:yaml.org,2002:set": set,
  "tag:yaml.org,2002:timestamp": timestamp
};
function getTags(customTags, schemaName, addMergeTag) {
  const schemaTags = schemas.get(schemaName);
  if (schemaTags && !customTags) {
    return addMergeTag && !schemaTags.includes(merge) ? schemaTags.concat(merge) : schemaTags.slice();
  }
  let tags = schemaTags;
  if (!tags) {
    if (Array.isArray(customTags))
      tags = [];
    else {
      const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
      throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
    }
  }
  if (Array.isArray(customTags)) {
    for (const tag of customTags)
      tags = tags.concat(tag);
  } else if (typeof customTags === "function") {
    tags = customTags(tags.slice());
  }
  if (addMergeTag)
    tags = tags.concat(merge);
  return tags.reduce((tags2, tag) => {
    const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
    if (!tagObj) {
      const tagName = JSON.stringify(tag);
      const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
      throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
    }
    if (!tags2.includes(tagObj))
      tags2.push(tagObj);
    return tags2;
  }, []);
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/schema/Schema.js
var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
var Schema = class _Schema {
  constructor({ compat, customTags, merge: merge2, resolveKnownTags, schema: schema4, sortMapEntries, toStringDefaults }) {
    this.compat = Array.isArray(compat) ? getTags(compat, "compat") : compat ? getTags(null, compat) : null;
    this.name = typeof schema4 === "string" && schema4 || "core";
    this.knownTags = resolveKnownTags ? coreKnownTags : {};
    this.tags = getTags(customTags, this.name, merge2);
    this.toStringOptions = toStringDefaults ?? null;
    Object.defineProperty(this, MAP, { value: map });
    Object.defineProperty(this, SCALAR, { value: string });
    Object.defineProperty(this, SEQ, { value: seq });
    this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
  }
  clone() {
    const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
    copy.tags = this.tags.slice();
    return copy;
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/stringify/stringifyDocument.js
function stringifyDocument(doc, options) {
  const lines = [];
  let hasDirectives = options.directives === true;
  if (options.directives !== false && doc.directives) {
    const dir = doc.directives.toString(doc);
    if (dir) {
      lines.push(dir);
      hasDirectives = true;
    } else if (doc.directives.docStart)
      hasDirectives = true;
  }
  if (hasDirectives)
    lines.push("---");
  const ctx = createStringifyContext(doc, options);
  const { commentString } = ctx.options;
  if (doc.commentBefore) {
    if (lines.length !== 1)
      lines.unshift("");
    const cs = commentString(doc.commentBefore);
    lines.unshift(indentComment(cs, ""));
  }
  let chompKeep = false;
  let contentComment = null;
  if (doc.contents) {
    if (isNode(doc.contents)) {
      if (doc.contents.spaceBefore && hasDirectives)
        lines.push("");
      if (doc.contents.commentBefore) {
        const cs = commentString(doc.contents.commentBefore);
        lines.push(indentComment(cs, ""));
      }
      ctx.forceBlockIndent = !!doc.comment;
      contentComment = doc.contents.comment;
    }
    const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
    let body = stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
    if (contentComment)
      body += lineComment(body, "", commentString(contentComment));
    if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
      lines[lines.length - 1] = `--- ${body}`;
    } else
      lines.push(body);
  } else {
    lines.push(stringify(doc.contents, ctx));
  }
  if (doc.directives?.docEnd) {
    if (doc.comment) {
      const cs = commentString(doc.comment);
      if (cs.includes("\n")) {
        lines.push("...");
        lines.push(indentComment(cs, ""));
      } else {
        lines.push(`... ${cs}`);
      }
    } else {
      lines.push("...");
    }
  } else {
    let dc = doc.comment;
    if (dc && chompKeep)
      dc = dc.replace(/^\n+/, "");
    if (dc) {
      if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
        lines.push("");
      lines.push(indentComment(commentString(dc), ""));
    }
  }
  return lines.join("\n") + "\n";
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/doc/Document.js
var Document = class _Document {
  constructor(value, replacer, options) {
    this.commentBefore = null;
    this.comment = null;
    this.errors = [];
    this.warnings = [];
    Object.defineProperty(this, NODE_TYPE, { value: DOC });
    let _replacer = null;
    if (typeof replacer === "function" || Array.isArray(replacer)) {
      _replacer = replacer;
    } else if (options === void 0 && replacer) {
      options = replacer;
      replacer = void 0;
    }
    const opt = Object.assign({
      intAsBigInt: false,
      keepSourceTokens: false,
      logLevel: "warn",
      prettyErrors: true,
      strict: true,
      stringKeys: false,
      uniqueKeys: true,
      version: "1.2"
    }, options);
    this.options = opt;
    let { version } = opt;
    if (options?._directives) {
      this.directives = options._directives.atDocument();
      if (this.directives.yaml.explicit)
        version = this.directives.yaml.version;
    } else
      this.directives = new Directives({ version });
    this.setSchema(version, options);
    this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
  }
  /**
   * Create a deep copy of this Document and its contents.
   *
   * Custom Node values that inherit from `Object` still refer to their original instances.
   */
  clone() {
    const copy = Object.create(_Document.prototype, {
      [NODE_TYPE]: { value: DOC }
    });
    copy.commentBefore = this.commentBefore;
    copy.comment = this.comment;
    copy.errors = this.errors.slice();
    copy.warnings = this.warnings.slice();
    copy.options = Object.assign({}, this.options);
    if (this.directives)
      copy.directives = this.directives.clone();
    copy.schema = this.schema.clone();
    copy.contents = isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
    if (this.range)
      copy.range = this.range.slice();
    return copy;
  }
  /** Adds a value to the document. */
  add(value) {
    if (assertCollection(this.contents))
      this.contents.add(value);
  }
  /** Adds a value to the document. */
  addIn(path, value) {
    if (assertCollection(this.contents))
      this.contents.addIn(path, value);
  }
  /**
   * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
   *
   * If `node` already has an anchor, `name` is ignored.
   * Otherwise, the `node.anchor` value will be set to `name`,
   * or if an anchor with that name is already present in the document,
   * `name` will be used as a prefix for a new unique anchor.
   * If `name` is undefined, the generated anchor will use 'a' as a prefix.
   */
  createAlias(node, name) {
    if (!node.anchor) {
      const prev = anchorNames(this);
      node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
      !name || prev.has(name) ? findNewAnchor(name || "a", prev) : name;
    }
    return new Alias(node.anchor);
  }
  createNode(value, replacer, options) {
    let _replacer = void 0;
    if (typeof replacer === "function") {
      value = replacer.call({ "": value }, "", value);
      _replacer = replacer;
    } else if (Array.isArray(replacer)) {
      const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
      const asStr = replacer.filter(keyToStr).map(String);
      if (asStr.length > 0)
        replacer = replacer.concat(asStr);
      _replacer = replacer;
    } else if (options === void 0 && replacer) {
      options = replacer;
      replacer = void 0;
    }
    const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
    const { onAnchor, setAnchors, sourceObjects } = createNodeAnchors(
      this,
      // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
      anchorPrefix || "a"
    );
    const ctx = {
      aliasDuplicateObjects: aliasDuplicateObjects ?? true,
      keepUndefined: keepUndefined ?? false,
      onAnchor,
      onTagObj,
      replacer: _replacer,
      schema: this.schema,
      sourceObjects
    };
    const node = createNode(value, tag, ctx);
    if (flow && isCollection(node))
      node.flow = true;
    setAnchors();
    return node;
  }
  /**
   * Convert a key and a value into a `Pair` using the current schema,
   * recursively wrapping all values as `Scalar` or `Collection` nodes.
   */
  createPair(key, value, options = {}) {
    const k = this.createNode(key, null, options);
    const v = this.createNode(value, null, options);
    return new Pair(k, v);
  }
  /**
   * Removes a value from the document.
   * @returns `true` if the item was found and removed.
   */
  delete(key) {
    return assertCollection(this.contents) ? this.contents.delete(key) : false;
  }
  /**
   * Removes a value from the document.
   * @returns `true` if the item was found and removed.
   */
  deleteIn(path) {
    if (isEmptyPath(path)) {
      if (this.contents == null)
        return false;
      this.contents = null;
      return true;
    }
    return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
  }
  /**
   * Returns item at `key`, or `undefined` if not found. By default unwraps
   * scalar values from their surrounding node; to disable set `keepScalar` to
   * `true` (collections are always returned intact).
   */
  get(key, keepScalar) {
    return isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
  }
  /**
   * Returns item at `path`, or `undefined` if not found. By default unwraps
   * scalar values from their surrounding node; to disable set `keepScalar` to
   * `true` (collections are always returned intact).
   */
  getIn(path, keepScalar) {
    if (isEmptyPath(path))
      return !keepScalar && isScalar(this.contents) ? this.contents.value : this.contents;
    return isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
  }
  /**
   * Checks if the document includes a value with the key `key`.
   */
  has(key) {
    return isCollection(this.contents) ? this.contents.has(key) : false;
  }
  /**
   * Checks if the document includes a value at `path`.
   */
  hasIn(path) {
    if (isEmptyPath(path))
      return this.contents !== void 0;
    return isCollection(this.contents) ? this.contents.hasIn(path) : false;
  }
  /**
   * Sets a value in this document. For `!!set`, `value` needs to be a
   * boolean to add/remove the item from the set.
   */
  set(key, value) {
    if (this.contents == null) {
      this.contents = collectionFromPath(this.schema, [key], value);
    } else if (assertCollection(this.contents)) {
      this.contents.set(key, value);
    }
  }
  /**
   * Sets a value in this document. For `!!set`, `value` needs to be a
   * boolean to add/remove the item from the set.
   */
  setIn(path, value) {
    if (isEmptyPath(path)) {
      this.contents = value;
    } else if (this.contents == null) {
      this.contents = collectionFromPath(this.schema, Array.from(path), value);
    } else if (assertCollection(this.contents)) {
      this.contents.setIn(path, value);
    }
  }
  /**
   * Change the YAML version and schema used by the document.
   * A `null` version disables support for directives, explicit tags, anchors, and aliases.
   * It also requires the `schema` option to be given as a `Schema` instance value.
   *
   * Overrides all previously set schema options.
   */
  setSchema(version, options = {}) {
    if (typeof version === "number")
      version = String(version);
    let opt;
    switch (version) {
      case "1.1":
        if (this.directives)
          this.directives.yaml.version = "1.1";
        else
          this.directives = new Directives({ version: "1.1" });
        opt = { resolveKnownTags: false, schema: "yaml-1.1" };
        break;
      case "1.2":
      case "next":
        if (this.directives)
          this.directives.yaml.version = version;
        else
          this.directives = new Directives({ version });
        opt = { resolveKnownTags: true, schema: "core" };
        break;
      case null:
        if (this.directives)
          delete this.directives;
        opt = null;
        break;
      default: {
        const sv = JSON.stringify(version);
        throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
      }
    }
    if (options.schema instanceof Object)
      this.schema = options.schema;
    else if (opt)
      this.schema = new Schema(Object.assign(opt, options));
    else
      throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
  }
  // json & jsonArg are only used from toJSON()
  toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
    const ctx = {
      anchors: /* @__PURE__ */ new Map(),
      doc: this,
      keep: !json,
      mapAsMap: mapAsMap === true,
      mapKeyWarned: false,
      maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
    };
    const res = toJS(this.contents, jsonArg ?? "", ctx);
    if (typeof onAnchor === "function")
      for (const { count, res: res2 } of ctx.anchors.values())
        onAnchor(res2, count);
    return typeof reviver === "function" ? applyReviver(reviver, { "": res }, "", res) : res;
  }
  /**
   * A JSON representation of the document `contents`.
   *
   * @param jsonArg Used by `JSON.stringify` to indicate the array index or
   *   property name.
   */
  toJSON(jsonArg, onAnchor) {
    return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
  }
  /** A YAML representation of the document. */
  toString(options = {}) {
    if (this.errors.length > 0)
      throw new Error("Document with errors cannot be stringified");
    if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
      const s = JSON.stringify(options.indent);
      throw new Error(`"indent" option must be a positive integer, not ${s}`);
    }
    return stringifyDocument(this, options);
  }
};
function assertCollection(contents) {
  if (isCollection(contents))
    return true;
  throw new Error("Expected a YAML collection as document contents");
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/errors.js
var YAMLError = class extends Error {
  constructor(name, pos, code, message) {
    super();
    this.name = name;
    this.code = code;
    this.message = message;
    this.pos = pos;
  }
};
var YAMLParseError = class extends YAMLError {
  constructor(pos, code, message) {
    super("YAMLParseError", pos, code, message);
  }
};
var YAMLWarning = class extends YAMLError {
  constructor(pos, code, message) {
    super("YAMLWarning", pos, code, message);
  }
};
var prettifyError = (src, lc) => (error) => {
  if (error.pos[0] === -1)
    return;
  error.linePos = error.pos.map((pos) => lc.linePos(pos));
  const { line, col } = error.linePos[0];
  error.message += ` at line ${line}, column ${col}`;
  let ci = col - 1;
  let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
  if (ci >= 60 && lineStr.length > 80) {
    const trimStart = Math.min(ci - 39, lineStr.length - 79);
    lineStr = "\u2026" + lineStr.substring(trimStart);
    ci -= trimStart - 1;
  }
  if (lineStr.length > 80)
    lineStr = lineStr.substring(0, 79) + "\u2026";
  if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
    let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
    if (prev.length > 80)
      prev = prev.substring(0, 79) + "\u2026\n";
    lineStr = prev + lineStr;
  }
  if (/[^ ]/.test(lineStr)) {
    let count = 1;
    const end = error.linePos[1];
    if (end?.line === line && end.col > col) {
      count = Math.max(1, Math.min(end.col - col, 80 - ci));
    }
    const pointer = " ".repeat(ci) + "^".repeat(count);
    error.message += `:

${lineStr}
${pointer}
`;
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-props.js
function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
  let spaceBefore = false;
  let atNewline = startOnNewline;
  let hasSpace = startOnNewline;
  let comment = "";
  let commentSep = "";
  let hasNewline = false;
  let reqSpace = false;
  let tab = null;
  let anchor = null;
  let tag = null;
  let newlineAfterProp = null;
  let comma = null;
  let found = null;
  let start = null;
  for (const token of tokens) {
    if (reqSpace) {
      if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
        onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      reqSpace = false;
    }
    if (tab) {
      if (atNewline && token.type !== "comment" && token.type !== "newline") {
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      }
      tab = null;
    }
    switch (token.type) {
      case "space":
        if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
          tab = token;
        }
        hasSpace = true;
        break;
      case "comment": {
        if (!hasSpace)
          onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
        const cb = token.source.substring(1) || " ";
        if (!comment)
          comment = cb;
        else
          comment += commentSep + cb;
        commentSep = "";
        atNewline = false;
        break;
      }
      case "newline":
        if (atNewline) {
          if (comment)
            comment += token.source;
          else if (!found || indicator !== "seq-item-ind")
            spaceBefore = true;
        } else
          commentSep += token.source;
        atNewline = true;
        hasNewline = true;
        if (anchor || tag)
          newlineAfterProp = token;
        hasSpace = true;
        break;
      case "anchor":
        if (anchor)
          onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
        if (token.source.endsWith(":"))
          onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
        anchor = token;
        start ?? (start = token.offset);
        atNewline = false;
        hasSpace = false;
        reqSpace = true;
        break;
      case "tag": {
        if (tag)
          onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
        tag = token;
        start ?? (start = token.offset);
        atNewline = false;
        hasSpace = false;
        reqSpace = true;
        break;
      }
      case indicator:
        if (anchor || tag)
          onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
        if (found)
          onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
        found = token;
        atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
        hasSpace = false;
        break;
      case "comma":
        if (flow) {
          if (comma)
            onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
          comma = token;
          atNewline = false;
          hasSpace = false;
          break;
        }
      // else fallthrough
      default:
        onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
        atNewline = false;
        hasSpace = false;
    }
  }
  const last = tokens[tokens.length - 1];
  const end = last ? last.offset + last.source.length : offset;
  if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
    onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
  }
  if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
    onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
  return {
    comma,
    found,
    spaceBefore,
    comment,
    hasNewline,
    anchor,
    tag,
    newlineAfterProp,
    end,
    start: start ?? end
  };
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/util-contains-newline.js
function containsNewline(key) {
  if (!key)
    return null;
  switch (key.type) {
    case "alias":
    case "scalar":
    case "double-quoted-scalar":
    case "single-quoted-scalar":
      if (key.source.includes("\n"))
        return true;
      if (key.end) {
        for (const st of key.end)
          if (st.type === "newline")
            return true;
      }
      return false;
    case "flow-collection":
      for (const it of key.items) {
        for (const st of it.start)
          if (st.type === "newline")
            return true;
        if (it.sep) {
          for (const st of it.sep)
            if (st.type === "newline")
              return true;
        }
        if (containsNewline(it.key) || containsNewline(it.value))
          return true;
      }
      return false;
    default:
      return true;
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/util-flow-indent-check.js
function flowIndentCheck(indent, fc, onError) {
  if (fc?.type === "flow-collection") {
    const end = fc.end[0];
    if (end.indent === indent && (end.source === "]" || end.source === "}") && containsNewline(fc)) {
      const msg = "Flow end indicator should be more indented than parent";
      onError(end, "BAD_INDENT", msg, true);
    }
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/util-map-includes.js
function mapIncludes(ctx, items, search) {
  const { uniqueKeys } = ctx.options;
  if (uniqueKeys === false)
    return false;
  const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || isScalar(a) && isScalar(b) && a.value === b.value;
  return items.some((pair) => isEqual(pair.key, search));
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-block-map.js
var startColMsg = "All mapping items must start at the same column";
function resolveBlockMap({ composeNode: composeNode2, composeEmptyNode: composeEmptyNode2 }, ctx, bm, onError, tag) {
  const NodeClass = tag?.nodeClass ?? YAMLMap;
  const map2 = new NodeClass(ctx.schema);
  if (ctx.atRoot)
    ctx.atRoot = false;
  let offset = bm.offset;
  let commentEnd = null;
  for (const collItem of bm.items) {
    const { start, key, sep, value } = collItem;
    const keyProps = resolveProps(start, {
      indicator: "explicit-key-ind",
      next: key ?? sep?.[0],
      offset,
      onError,
      parentIndent: bm.indent,
      startOnNewline: true
    });
    const implicitKey = !keyProps.found;
    if (implicitKey) {
      if (key) {
        if (key.type === "block-seq")
          onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
        else if ("indent" in key && key.indent !== bm.indent)
          onError(offset, "BAD_INDENT", startColMsg);
      }
      if (!keyProps.anchor && !keyProps.tag && !sep) {
        commentEnd = keyProps.end;
        if (keyProps.comment) {
          if (map2.comment)
            map2.comment += "\n" + keyProps.comment;
          else
            map2.comment = keyProps.comment;
        }
        continue;
      }
      if (keyProps.newlineAfterProp || containsNewline(key)) {
        onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
      }
    } else if (keyProps.found?.indent !== bm.indent) {
      onError(offset, "BAD_INDENT", startColMsg);
    }
    ctx.atKey = true;
    const keyStart = keyProps.end;
    const keyNode = key ? composeNode2(ctx, key, keyProps, onError) : composeEmptyNode2(ctx, keyStart, start, null, keyProps, onError);
    if (ctx.schema.compat)
      flowIndentCheck(bm.indent, key, onError);
    ctx.atKey = false;
    if (mapIncludes(ctx, map2.items, keyNode))
      onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
    const valueProps = resolveProps(sep ?? [], {
      indicator: "map-value-ind",
      next: value,
      offset: keyNode.range[2],
      onError,
      parentIndent: bm.indent,
      startOnNewline: !key || key.type === "block-scalar"
    });
    offset = valueProps.end;
    if (valueProps.found) {
      if (implicitKey) {
        if (value?.type === "block-map" && !valueProps.hasNewline)
          onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
        if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
          onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
      }
      const valueNode = value ? composeNode2(ctx, value, valueProps, onError) : composeEmptyNode2(ctx, offset, sep, null, valueProps, onError);
      if (ctx.schema.compat)
        flowIndentCheck(bm.indent, value, onError);
      offset = valueNode.range[2];
      const pair = new Pair(keyNode, valueNode);
      if (ctx.options.keepSourceTokens)
        pair.srcToken = collItem;
      map2.items.push(pair);
    } else {
      if (implicitKey)
        onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
      if (valueProps.comment) {
        if (keyNode.comment)
          keyNode.comment += "\n" + valueProps.comment;
        else
          keyNode.comment = valueProps.comment;
      }
      const pair = new Pair(keyNode);
      if (ctx.options.keepSourceTokens)
        pair.srcToken = collItem;
      map2.items.push(pair);
    }
  }
  if (commentEnd && commentEnd < offset)
    onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
  map2.range = [bm.offset, offset, commentEnd ?? offset];
  return map2;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-block-seq.js
function resolveBlockSeq({ composeNode: composeNode2, composeEmptyNode: composeEmptyNode2 }, ctx, bs, onError, tag) {
  const NodeClass = tag?.nodeClass ?? YAMLSeq;
  const seq2 = new NodeClass(ctx.schema);
  if (ctx.atRoot)
    ctx.atRoot = false;
  if (ctx.atKey)
    ctx.atKey = false;
  let offset = bs.offset;
  let commentEnd = null;
  for (const { start, value } of bs.items) {
    const props = resolveProps(start, {
      indicator: "seq-item-ind",
      next: value,
      offset,
      onError,
      parentIndent: bs.indent,
      startOnNewline: true
    });
    if (!props.found) {
      if (props.anchor || props.tag || value) {
        if (value?.type === "block-seq")
          onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
        else
          onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
      } else {
        commentEnd = props.end;
        if (props.comment)
          seq2.comment = props.comment;
        continue;
      }
    }
    const node = value ? composeNode2(ctx, value, props, onError) : composeEmptyNode2(ctx, props.end, start, null, props, onError);
    if (ctx.schema.compat)
      flowIndentCheck(bs.indent, value, onError);
    offset = node.range[2];
    seq2.items.push(node);
  }
  seq2.range = [bs.offset, offset, commentEnd ?? offset];
  return seq2;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-end.js
function resolveEnd(end, offset, reqSpace, onError) {
  let comment = "";
  if (end) {
    let hasSpace = false;
    let sep = "";
    for (const token of end) {
      const { source, type } = token;
      switch (type) {
        case "space":
          hasSpace = true;
          break;
        case "comment": {
          if (reqSpace && !hasSpace)
            onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
          const cb = source.substring(1) || " ";
          if (!comment)
            comment = cb;
          else
            comment += sep + cb;
          sep = "";
          break;
        }
        case "newline":
          if (comment)
            sep += source;
          hasSpace = true;
          break;
        default:
          onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
      }
      offset += source.length;
    }
  }
  return { comment, offset };
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-flow-collection.js
var blockMsg = "Block collections are not allowed within flow collections";
var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
function resolveFlowCollection({ composeNode: composeNode2, composeEmptyNode: composeEmptyNode2 }, ctx, fc, onError, tag) {
  const isMap2 = fc.start.source === "{";
  const fcName = isMap2 ? "flow map" : "flow sequence";
  const NodeClass = tag?.nodeClass ?? (isMap2 ? YAMLMap : YAMLSeq);
  const coll = new NodeClass(ctx.schema);
  coll.flow = true;
  const atRoot = ctx.atRoot;
  if (atRoot)
    ctx.atRoot = false;
  if (ctx.atKey)
    ctx.atKey = false;
  let offset = fc.offset + fc.start.source.length;
  for (let i = 0; i < fc.items.length; ++i) {
    const collItem = fc.items[i];
    const { start, key, sep, value } = collItem;
    const props = resolveProps(start, {
      flow: fcName,
      indicator: "explicit-key-ind",
      next: key ?? sep?.[0],
      offset,
      onError,
      parentIndent: fc.indent,
      startOnNewline: false
    });
    if (!props.found) {
      if (!props.anchor && !props.tag && !sep && !value) {
        if (i === 0 && props.comma)
          onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        else if (i < fc.items.length - 1)
          onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
        if (props.comment) {
          if (coll.comment)
            coll.comment += "\n" + props.comment;
          else
            coll.comment = props.comment;
        }
        offset = props.end;
        continue;
      }
      if (!isMap2 && ctx.options.strict && containsNewline(key))
        onError(
          key,
          // checked by containsNewline()
          "MULTILINE_IMPLICIT_KEY",
          "Implicit keys of flow sequence pairs need to be on a single line"
        );
    }
    if (i === 0) {
      if (props.comma)
        onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
    } else {
      if (!props.comma)
        onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
      if (props.comment) {
        let prevItemComment = "";
        loop: for (const st of start) {
          switch (st.type) {
            case "comma":
            case "space":
              break;
            case "comment":
              prevItemComment = st.source.substring(1);
              break loop;
            default:
              break loop;
          }
        }
        if (prevItemComment) {
          let prev = coll.items[coll.items.length - 1];
          if (isPair(prev))
            prev = prev.value ?? prev.key;
          if (prev.comment)
            prev.comment += "\n" + prevItemComment;
          else
            prev.comment = prevItemComment;
          props.comment = props.comment.substring(prevItemComment.length + 1);
        }
      }
    }
    if (!isMap2 && !sep && !props.found) {
      const valueNode = value ? composeNode2(ctx, value, props, onError) : composeEmptyNode2(ctx, props.end, sep, null, props, onError);
      coll.items.push(valueNode);
      offset = valueNode.range[2];
      if (isBlock(value))
        onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
    } else {
      ctx.atKey = true;
      const keyStart = props.end;
      const keyNode = key ? composeNode2(ctx, key, props, onError) : composeEmptyNode2(ctx, keyStart, start, null, props, onError);
      if (isBlock(key))
        onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
      ctx.atKey = false;
      const valueProps = resolveProps(sep ?? [], {
        flow: fcName,
        indicator: "map-value-ind",
        next: value,
        offset: keyNode.range[2],
        onError,
        parentIndent: fc.indent,
        startOnNewline: false
      });
      if (valueProps.found) {
        if (!isMap2 && !props.found && ctx.options.strict) {
          if (sep)
            for (const st of sep) {
              if (st === valueProps.found)
                break;
              if (st.type === "newline") {
                onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                break;
              }
            }
          if (props.start < valueProps.found.offset - 1024)
            onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
        }
      } else if (value) {
        if ("source" in value && value.source?.[0] === ":")
          onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
        else
          onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
      }
      const valueNode = value ? composeNode2(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode2(ctx, valueProps.end, sep, null, valueProps, onError) : null;
      if (valueNode) {
        if (isBlock(value))
          onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
      } else if (valueProps.comment) {
        if (keyNode.comment)
          keyNode.comment += "\n" + valueProps.comment;
        else
          keyNode.comment = valueProps.comment;
      }
      const pair = new Pair(keyNode, valueNode);
      if (ctx.options.keepSourceTokens)
        pair.srcToken = collItem;
      if (isMap2) {
        const map2 = coll;
        if (mapIncludes(ctx, map2.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        map2.items.push(pair);
      } else {
        const map2 = new YAMLMap(ctx.schema);
        map2.flow = true;
        map2.items.push(pair);
        const endRange = (valueNode ?? keyNode).range;
        map2.range = [keyNode.range[0], endRange[1], endRange[2]];
        coll.items.push(map2);
      }
      offset = valueNode ? valueNode.range[2] : valueProps.end;
    }
  }
  const expectedEnd = isMap2 ? "}" : "]";
  const [ce, ...ee] = fc.end;
  let cePos = offset;
  if (ce?.source === expectedEnd)
    cePos = ce.offset + ce.source.length;
  else {
    const name = fcName[0].toUpperCase() + fcName.substring(1);
    const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
    onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
    if (ce && ce.source.length !== 1)
      ee.unshift(ce);
  }
  if (ee.length > 0) {
    const end = resolveEnd(ee, cePos, ctx.options.strict, onError);
    if (end.comment) {
      if (coll.comment)
        coll.comment += "\n" + end.comment;
      else
        coll.comment = end.comment;
    }
    coll.range = [fc.offset, cePos, end.offset];
  } else {
    coll.range = [fc.offset, cePos, cePos];
  }
  return coll;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/compose-collection.js
function resolveCollection(CN2, ctx, token, onError, tagName, tag) {
  const coll = token.type === "block-map" ? resolveBlockMap(CN2, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq(CN2, ctx, token, onError, tag) : resolveFlowCollection(CN2, ctx, token, onError, tag);
  const Coll = coll.constructor;
  if (tagName === "!" || tagName === Coll.tagName) {
    coll.tag = Coll.tagName;
    return coll;
  }
  if (tagName)
    coll.tag = tagName;
  return coll;
}
function composeCollection(CN2, ctx, token, props, onError) {
  const tagToken = props.tag;
  const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
  if (token.type === "block-seq") {
    const { anchor, newlineAfterProp: nl } = props;
    const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
    if (lastProp && (!nl || nl.offset < lastProp.offset)) {
      const message = "Missing newline after block sequence props";
      onError(lastProp, "MISSING_CHAR", message);
    }
  }
  const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
  if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.tagName && expType === "seq") {
    return resolveCollection(CN2, ctx, token, onError, tagName);
  }
  let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
  if (!tag) {
    const kt = ctx.schema.knownTags[tagName];
    if (kt?.collection === expType) {
      ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
      tag = kt;
    } else {
      if (kt) {
        onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
      } else {
        onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
      }
      return resolveCollection(CN2, ctx, token, onError, tagName);
    }
  }
  const coll = resolveCollection(CN2, ctx, token, onError, tagName, tag);
  const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
  const node = isNode(res) ? res : new Scalar(res);
  node.range = coll.range;
  node.tag = tagName;
  if (tag?.format)
    node.format = tag.format;
  return node;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-block-scalar.js
function resolveBlockScalar(ctx, scalar, onError) {
  const start = scalar.offset;
  const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
  if (!header)
    return { value: "", type: null, comment: "", range: [start, start, start] };
  const type = header.mode === ">" ? Scalar.BLOCK_FOLDED : Scalar.BLOCK_LITERAL;
  const lines = scalar.source ? splitLines(scalar.source) : [];
  let chompStart = lines.length;
  for (let i = lines.length - 1; i >= 0; --i) {
    const content = lines[i][1];
    if (content === "" || content === "\r")
      chompStart = i;
    else
      break;
  }
  if (chompStart === 0) {
    const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
    let end2 = start + header.length;
    if (scalar.source)
      end2 += scalar.source.length;
    return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
  }
  let trimIndent = scalar.indent + header.indent;
  let offset = scalar.offset + header.length;
  let contentStart = 0;
  for (let i = 0; i < chompStart; ++i) {
    const [indent, content] = lines[i];
    if (content === "" || content === "\r") {
      if (header.indent === 0 && indent.length > trimIndent)
        trimIndent = indent.length;
    } else {
      if (indent.length < trimIndent) {
        const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
        onError(offset + indent.length, "MISSING_CHAR", message);
      }
      if (header.indent === 0)
        trimIndent = indent.length;
      contentStart = i;
      if (trimIndent === 0 && !ctx.atRoot) {
        const message = "Block scalar values in collections must be indented";
        onError(offset, "BAD_INDENT", message);
      }
      break;
    }
    offset += indent.length + content.length + 1;
  }
  for (let i = lines.length - 1; i >= chompStart; --i) {
    if (lines[i][0].length > trimIndent)
      chompStart = i + 1;
  }
  let value = "";
  let sep = "";
  let prevMoreIndented = false;
  for (let i = 0; i < contentStart; ++i)
    value += lines[i][0].slice(trimIndent) + "\n";
  for (let i = contentStart; i < chompStart; ++i) {
    let [indent, content] = lines[i];
    offset += indent.length + content.length + 1;
    const crlf = content[content.length - 1] === "\r";
    if (crlf)
      content = content.slice(0, -1);
    if (content && indent.length < trimIndent) {
      const src = header.indent ? "explicit indentation indicator" : "first line";
      const message = `Block scalar lines must not be less indented than their ${src}`;
      onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
      indent = "";
    }
    if (type === Scalar.BLOCK_LITERAL) {
      value += sep + indent.slice(trimIndent) + content;
      sep = "\n";
    } else if (indent.length > trimIndent || content[0] === "	") {
      if (sep === " ")
        sep = "\n";
      else if (!prevMoreIndented && sep === "\n")
        sep = "\n\n";
      value += sep + indent.slice(trimIndent) + content;
      sep = "\n";
      prevMoreIndented = true;
    } else if (content === "") {
      if (sep === "\n")
        value += "\n";
      else
        sep = "\n";
    } else {
      value += sep + content;
      sep = " ";
      prevMoreIndented = false;
    }
  }
  switch (header.chomp) {
    case "-":
      break;
    case "+":
      for (let i = chompStart; i < lines.length; ++i)
        value += "\n" + lines[i][0].slice(trimIndent);
      if (value[value.length - 1] !== "\n")
        value += "\n";
      break;
    default:
      value += "\n";
  }
  const end = start + header.length + scalar.source.length;
  return { value, type, comment: header.comment, range: [start, end, end] };
}
function parseBlockScalarHeader({ offset, props }, strict, onError) {
  if (props[0].type !== "block-scalar-header") {
    onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
    return null;
  }
  const { source } = props[0];
  const mode = source[0];
  let indent = 0;
  let chomp = "";
  let error = -1;
  for (let i = 1; i < source.length; ++i) {
    const ch = source[i];
    if (!chomp && (ch === "-" || ch === "+"))
      chomp = ch;
    else {
      const n = Number(ch);
      if (!indent && n)
        indent = n;
      else if (error === -1)
        error = offset + i;
    }
  }
  if (error !== -1)
    onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
  let hasSpace = false;
  let comment = "";
  let length = source.length;
  for (let i = 1; i < props.length; ++i) {
    const token = props[i];
    switch (token.type) {
      case "space":
        hasSpace = true;
      // fallthrough
      case "newline":
        length += token.source.length;
        break;
      case "comment":
        if (strict && !hasSpace) {
          const message = "Comments must be separated from other tokens by white space characters";
          onError(token, "MISSING_CHAR", message);
        }
        length += token.source.length;
        comment = token.source.substring(1);
        break;
      case "error":
        onError(token, "UNEXPECTED_TOKEN", token.message);
        length += token.source.length;
        break;
      /* istanbul ignore next should not happen */
      default: {
        const message = `Unexpected token in block scalar header: ${token.type}`;
        onError(token, "UNEXPECTED_TOKEN", message);
        const ts = token.source;
        if (ts && typeof ts === "string")
          length += ts.length;
      }
    }
  }
  return { mode, indent, chomp, comment, length };
}
function splitLines(source) {
  const split = source.split(/\n( *)/);
  const first = split[0];
  const m = first.match(/^( *)/);
  const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
  const lines = [line0];
  for (let i = 1; i < split.length; i += 2)
    lines.push([split[i], split[i + 1]]);
  return lines;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/resolve-flow-scalar.js
function resolveFlowScalar(scalar, strict, onError) {
  const { offset, type, source, end } = scalar;
  let _type;
  let value;
  const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
  switch (type) {
    case "scalar":
      _type = Scalar.PLAIN;
      value = plainValue(source, _onError);
      break;
    case "single-quoted-scalar":
      _type = Scalar.QUOTE_SINGLE;
      value = singleQuotedValue(source, _onError);
      break;
    case "double-quoted-scalar":
      _type = Scalar.QUOTE_DOUBLE;
      value = doubleQuotedValue(source, _onError);
      break;
    /* istanbul ignore next should not happen */
    default:
      onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
      return {
        value: "",
        type: null,
        comment: "",
        range: [offset, offset + source.length, offset + source.length]
      };
  }
  const valueEnd = offset + source.length;
  const re = resolveEnd(end, valueEnd, strict, onError);
  return {
    value,
    type: _type,
    comment: re.comment,
    range: [offset, valueEnd, re.offset]
  };
}
function plainValue(source, onError) {
  let badChar = "";
  switch (source[0]) {
    /* istanbul ignore next should not happen */
    case "	":
      badChar = "a tab character";
      break;
    case ",":
      badChar = "flow indicator character ,";
      break;
    case "%":
      badChar = "directive indicator character %";
      break;
    case "|":
    case ">": {
      badChar = `block scalar indicator ${source[0]}`;
      break;
    }
    case "@":
    case "`": {
      badChar = `reserved character ${source[0]}`;
      break;
    }
  }
  if (badChar)
    onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
  return unfoldLines(source);
}
function singleQuotedValue(source, onError) {
  if (source[source.length - 1] !== "'" || source.length === 1)
    onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
  return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
}
function unfoldLines(source) {
  const line = /(.*?)\r?\n/sy;
  let match = line.exec(source);
  if (!match)
    return source;
  let trimEnd, trimBoth;
  try {
    trimEnd = new RegExp("(?<![ 	])[ 	]+$");
    trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
  } catch {
    trimEnd = /[ \t]+$/;
    trimBoth = /^[ \t]+|[ \t]+$/g;
  }
  let res = match[1].replace(trimEnd, "");
  let sep = " ";
  let pos = line.lastIndex;
  while (match = line.exec(source)) {
    const lm = match[1].replace(trimBoth, "");
    if (lm === "") {
      if (sep === "\n")
        res += sep;
      else
        sep = "\n";
    } else {
      res += sep + lm;
      sep = " ";
    }
    pos = line.lastIndex;
  }
  const last = /[ \t]*(.*)/sy;
  last.lastIndex = pos;
  match = last.exec(source);
  return res + sep + (match?.[1] ?? "");
}
function doubleQuotedValue(source, onError) {
  let res = "";
  for (let i = 1; i < source.length - 1; ++i) {
    const ch = source[i];
    if (ch === "\r" && source[i + 1] === "\n")
      continue;
    if (ch === "\n") {
      const { fold, offset } = foldNewline(source, i);
      res += fold;
      i = offset;
    } else if (ch === "\\") {
      let next = source[++i];
      const cc = escapeCodes[next];
      if (cc)
        res += cc;
      else if (next === "\n") {
        next = source[i + 1];
        while (next === " " || next === "	")
          next = source[++i + 1];
      } else if (next === "\r" && source[i + 1] === "\n") {
        next = source[++i + 1];
        while (next === " " || next === "	")
          next = source[++i + 1];
      } else if (next === "x" || next === "u" || next === "U") {
        const length = next === "x" ? 2 : next === "u" ? 4 : 8;
        res += parseCharCode(source, i + 1, length, onError);
        i += length;
      } else {
        const raw = source.substr(i - 1, 2);
        onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        res += raw;
      }
    } else if (ch === " " || ch === "	") {
      const wsStart = i;
      let next = source[i + 1];
      while (next === " " || next === "	")
        next = source[++i + 1];
      if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
        res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
    } else {
      res += ch;
    }
  }
  if (source[source.length - 1] !== '"' || source.length === 1)
    onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
  return res;
}
function foldNewline(source, offset) {
  let fold = "";
  let ch = source[offset + 1];
  while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
    if (ch === "\r" && source[offset + 2] !== "\n")
      break;
    if (ch === "\n")
      fold += "\n";
    offset += 1;
    ch = source[offset + 1];
  }
  if (!fold)
    fold = " ";
  return { fold, offset };
}
var escapeCodes = {
  "0": "\0",
  // null character
  a: "\x07",
  // bell character
  b: "\b",
  // backspace
  e: "\x1B",
  // escape character
  f: "\f",
  // form feed
  n: "\n",
  // line feed
  r: "\r",
  // carriage return
  t: "	",
  // horizontal tab
  v: "\v",
  // vertical tab
  N: "\x85",
  // Unicode next line
  _: "\xA0",
  // Unicode non-breaking space
  L: "\u2028",
  // Unicode line separator
  P: "\u2029",
  // Unicode paragraph separator
  " ": " ",
  '"': '"',
  "/": "/",
  "\\": "\\",
  "	": "	"
};
function parseCharCode(source, offset, length, onError) {
  const cc = source.substr(offset, length);
  const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
  const code = ok ? parseInt(cc, 16) : NaN;
  try {
    return String.fromCodePoint(code);
  } catch {
    const raw = source.substr(offset - 2, length + 2);
    onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
    return raw;
  }
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/compose-scalar.js
function composeScalar(ctx, token, tagToken, onError) {
  const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar(ctx, token, onError) : resolveFlowScalar(token, ctx.options.strict, onError);
  const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
  let tag;
  if (ctx.options.stringKeys && ctx.atKey) {
    tag = ctx.schema[SCALAR];
  } else if (tagName)
    tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
  else if (token.type === "scalar")
    tag = findScalarTagByTest(ctx, value, token, onError);
  else
    tag = ctx.schema[SCALAR];
  let scalar;
  try {
    const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
    scalar = isScalar(res) ? res : new Scalar(res);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
    scalar = new Scalar(value);
  }
  scalar.range = range;
  scalar.source = value;
  if (type)
    scalar.type = type;
  if (tagName)
    scalar.tag = tagName;
  if (tag.format)
    scalar.format = tag.format;
  if (comment)
    scalar.comment = comment;
  return scalar;
}
function findScalarTagByName(schema4, value, tagName, tagToken, onError) {
  if (tagName === "!")
    return schema4[SCALAR];
  const matchWithTest = [];
  for (const tag of schema4.tags) {
    if (!tag.collection && tag.tag === tagName) {
      if (tag.default && tag.test)
        matchWithTest.push(tag);
      else
        return tag;
    }
  }
  for (const tag of matchWithTest)
    if (tag.test?.test(value))
      return tag;
  const kt = schema4.knownTags[tagName];
  if (kt && !kt.collection) {
    schema4.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
    return kt;
  }
  onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
  return schema4[SCALAR];
}
function findScalarTagByTest({ atKey, directives, schema: schema4 }, value, token, onError) {
  const tag = schema4.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema4[SCALAR];
  if (schema4.compat) {
    const compat = schema4.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema4[SCALAR];
    if (tag.tag !== compat.tag) {
      const ts = directives.tagString(tag.tag);
      const cs = directives.tagString(compat.tag);
      const msg = `Value may be parsed as either ${ts} or ${cs}`;
      onError(token, "TAG_RESOLVE_FAILED", msg, true);
    }
  }
  return tag;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/util-empty-scalar-position.js
function emptyScalarPosition(offset, before, pos) {
  if (before) {
    pos ?? (pos = before.length);
    for (let i = pos - 1; i >= 0; --i) {
      let st = before[i];
      switch (st.type) {
        case "space":
        case "comment":
        case "newline":
          offset -= st.source.length;
          continue;
      }
      st = before[++i];
      while (st?.type === "space") {
        offset += st.source.length;
        st = before[++i];
      }
      break;
    }
  }
  return offset;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/compose-node.js
var CN = { composeNode, composeEmptyNode };
function composeNode(ctx, token, props, onError) {
  const atKey = ctx.atKey;
  const { spaceBefore, comment, anchor, tag } = props;
  let node;
  let isSrcToken = true;
  switch (token.type) {
    case "alias":
      node = composeAlias(ctx, token, onError);
      if (anchor || tag)
        onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
      break;
    case "scalar":
    case "single-quoted-scalar":
    case "double-quoted-scalar":
    case "block-scalar":
      node = composeScalar(ctx, token, tag, onError);
      if (anchor)
        node.anchor = anchor.source.substring(1);
      break;
    case "block-map":
    case "block-seq":
    case "flow-collection":
      try {
        node = composeCollection(CN, ctx, token, props, onError);
        if (anchor)
          node.anchor = anchor.source.substring(1);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        onError(token, "RESOURCE_EXHAUSTION", message);
      }
      break;
    default: {
      const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
      onError(token, "UNEXPECTED_TOKEN", message);
      isSrcToken = false;
    }
  }
  node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
  if (anchor && node.anchor === "")
    onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
  if (atKey && ctx.options.stringKeys && (!isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
    const msg = "With stringKeys, all keys must be strings";
    onError(tag ?? token, "NON_STRING_KEY", msg);
  }
  if (spaceBefore)
    node.spaceBefore = true;
  if (comment) {
    if (token.type === "scalar" && token.source === "")
      node.comment = comment;
    else
      node.commentBefore = comment;
  }
  if (ctx.options.keepSourceTokens && isSrcToken)
    node.srcToken = token;
  return node;
}
function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
  const token = {
    type: "scalar",
    offset: emptyScalarPosition(offset, before, pos),
    indent: -1,
    source: ""
  };
  const node = composeScalar(ctx, token, tag, onError);
  if (anchor) {
    node.anchor = anchor.source.substring(1);
    if (node.anchor === "")
      onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
  }
  if (spaceBefore)
    node.spaceBefore = true;
  if (comment) {
    node.comment = comment;
    node.range[2] = end;
  }
  return node;
}
function composeAlias({ options }, { offset, source, end }, onError) {
  const alias = new Alias(source.substring(1));
  if (alias.source === "")
    onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
  if (alias.source.endsWith(":"))
    onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
  const valueEnd = offset + source.length;
  const re = resolveEnd(end, valueEnd, options.strict, onError);
  alias.range = [offset, valueEnd, re.offset];
  if (re.comment)
    alias.comment = re.comment;
  return alias;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/compose-doc.js
function composeDoc(options, directives, { offset, start, value, end }, onError) {
  const opts = Object.assign({ _directives: directives }, options);
  const doc = new Document(void 0, opts);
  const ctx = {
    atKey: false,
    atRoot: true,
    directives: doc.directives,
    options: doc.options,
    schema: doc.schema
  };
  const props = resolveProps(start, {
    indicator: "doc-start",
    next: value ?? end?.[0],
    offset,
    onError,
    parentIndent: 0,
    startOnNewline: true
  });
  if (props.found) {
    doc.directives.docStart = true;
    if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
      onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
  }
  doc.contents = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
  const contentEnd = doc.contents.range[2];
  const re = resolveEnd(end, contentEnd, false, onError);
  if (re.comment)
    doc.comment = re.comment;
  doc.range = [offset, contentEnd, re.offset];
  return doc;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/compose/composer.js
function getErrorPos(src) {
  if (typeof src === "number")
    return [src, src + 1];
  if (Array.isArray(src))
    return src.length === 2 ? src : [src[0], src[1]];
  const { offset, source } = src;
  return [offset, offset + (typeof source === "string" ? source.length : 1)];
}
function parsePrelude(prelude) {
  let comment = "";
  let atComment = false;
  let afterEmptyLine = false;
  for (let i = 0; i < prelude.length; ++i) {
    const source = prelude[i];
    switch (source[0]) {
      case "#":
        comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
        atComment = true;
        afterEmptyLine = false;
        break;
      case "%":
        if (prelude[i + 1]?.[0] !== "#")
          i += 1;
        atComment = false;
        break;
      default:
        if (!atComment)
          afterEmptyLine = true;
        atComment = false;
    }
  }
  return { comment, afterEmptyLine };
}
var Composer = class {
  constructor(options = {}) {
    this.doc = null;
    this.atDirectives = false;
    this.prelude = [];
    this.errors = [];
    this.warnings = [];
    this.onError = (source, code, message, warning) => {
      const pos = getErrorPos(source);
      if (warning)
        this.warnings.push(new YAMLWarning(pos, code, message));
      else
        this.errors.push(new YAMLParseError(pos, code, message));
    };
    this.directives = new Directives({ version: options.version || "1.2" });
    this.options = options;
  }
  decorate(doc, afterDoc) {
    const { comment, afterEmptyLine } = parsePrelude(this.prelude);
    if (comment) {
      const dc = doc.contents;
      if (afterDoc) {
        doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
      } else if (afterEmptyLine || doc.directives.docStart || !dc) {
        doc.commentBefore = comment;
      } else if (isCollection(dc) && !dc.flow && dc.items.length > 0) {
        let it = dc.items[0];
        if (isPair(it))
          it = it.key;
        const cb = it.commentBefore;
        it.commentBefore = cb ? `${comment}
${cb}` : comment;
      } else {
        const cb = dc.commentBefore;
        dc.commentBefore = cb ? `${comment}
${cb}` : comment;
      }
    }
    if (afterDoc) {
      for (let i = 0; i < this.errors.length; ++i)
        doc.errors.push(this.errors[i]);
      for (let i = 0; i < this.warnings.length; ++i)
        doc.warnings.push(this.warnings[i]);
    } else {
      doc.errors = this.errors;
      doc.warnings = this.warnings;
    }
    this.prelude = [];
    this.errors = [];
    this.warnings = [];
  }
  /**
   * Current stream status information.
   *
   * Mostly useful at the end of input for an empty stream.
   */
  streamInfo() {
    return {
      comment: parsePrelude(this.prelude).comment,
      directives: this.directives,
      errors: this.errors,
      warnings: this.warnings
    };
  }
  /**
   * Compose tokens into documents.
   *
   * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
   * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
   */
  *compose(tokens, forceDoc = false, endOffset = -1) {
    for (const token of tokens)
      yield* this.next(token);
    yield* this.end(forceDoc, endOffset);
  }
  /** Advance the composer by one CST token. */
  *next(token) {
    switch (token.type) {
      case "directive":
        this.directives.add(token.source, (offset, message, warning) => {
          const pos = getErrorPos(token);
          pos[0] += offset;
          this.onError(pos, "BAD_DIRECTIVE", message, warning);
        });
        this.prelude.push(token.source);
        this.atDirectives = true;
        break;
      case "document": {
        const doc = composeDoc(this.options, this.directives, token, this.onError);
        if (this.atDirectives && !doc.directives.docStart)
          this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
        this.decorate(doc, false);
        if (this.doc)
          yield this.doc;
        this.doc = doc;
        this.atDirectives = false;
        break;
      }
      case "byte-order-mark":
      case "space":
        break;
      case "comment":
      case "newline":
        this.prelude.push(token.source);
        break;
      case "error": {
        const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
        const error = new YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
        if (this.atDirectives || !this.doc)
          this.errors.push(error);
        else
          this.doc.errors.push(error);
        break;
      }
      case "doc-end": {
        if (!this.doc) {
          const msg = "Unexpected doc-end without preceding document";
          this.errors.push(new YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
          break;
        }
        this.doc.directives.docEnd = true;
        const end = resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
        this.decorate(this.doc, true);
        if (end.comment) {
          const dc = this.doc.comment;
          this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
        }
        this.doc.range[2] = end.offset;
        break;
      }
      default:
        this.errors.push(new YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
    }
  }
  /**
   * Call at end of input to yield any remaining document.
   *
   * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
   * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
   */
  *end(forceDoc = false, endOffset = -1) {
    if (this.doc) {
      this.decorate(this.doc, true);
      yield this.doc;
      this.doc = null;
    } else if (forceDoc) {
      const opts = Object.assign({ _directives: this.directives }, this.options);
      const doc = new Document(void 0, opts);
      if (this.atDirectives)
        this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
      doc.range = [0, endOffset, endOffset];
      this.decorate(doc, false);
      yield doc;
    }
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/parse/cst-visit.js
var BREAK2 = /* @__PURE__ */ Symbol("break visit");
var SKIP2 = /* @__PURE__ */ Symbol("skip children");
var REMOVE2 = /* @__PURE__ */ Symbol("remove item");
function visit2(cst, visitor) {
  if ("type" in cst && cst.type === "document")
    cst = { start: cst.start, value: cst.value };
  _visit(Object.freeze([]), cst, visitor);
}
visit2.BREAK = BREAK2;
visit2.SKIP = SKIP2;
visit2.REMOVE = REMOVE2;
visit2.itemAtPath = (cst, path) => {
  let item = cst;
  for (const [field, index] of path) {
    const tok = item?.[field];
    if (tok && "items" in tok) {
      item = tok.items[index];
    } else
      return void 0;
  }
  return item;
};
visit2.parentCollection = (cst, path) => {
  const parent = visit2.itemAtPath(cst, path.slice(0, -1));
  const field = path[path.length - 1][0];
  const coll = parent?.[field];
  if (coll && "items" in coll)
    return coll;
  throw new Error("Parent collection not found");
};
function _visit(path, item, visitor) {
  let ctrl = visitor(item, path);
  if (typeof ctrl === "symbol")
    return ctrl;
  for (const field of ["key", "value"]) {
    const token = item[field];
    if (token && "items" in token) {
      for (let i = 0; i < token.items.length; ++i) {
        const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
        if (typeof ci === "number")
          i = ci - 1;
        else if (ci === BREAK2)
          return BREAK2;
        else if (ci === REMOVE2) {
          token.items.splice(i, 1);
          i -= 1;
        }
      }
      if (typeof ctrl === "function" && field === "key")
        ctrl = ctrl(item, path);
    }
  }
  return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/parse/cst.js
var BOM = "\uFEFF";
var DOCUMENT = "";
var FLOW_END = "";
var SCALAR2 = "";
function tokenType(source) {
  switch (source) {
    case BOM:
      return "byte-order-mark";
    case DOCUMENT:
      return "doc-mode";
    case FLOW_END:
      return "flow-error-end";
    case SCALAR2:
      return "scalar";
    case "---":
      return "doc-start";
    case "...":
      return "doc-end";
    case "":
    case "\n":
    case "\r\n":
      return "newline";
    case "-":
      return "seq-item-ind";
    case "?":
      return "explicit-key-ind";
    case ":":
      return "map-value-ind";
    case "{":
      return "flow-map-start";
    case "}":
      return "flow-map-end";
    case "[":
      return "flow-seq-start";
    case "]":
      return "flow-seq-end";
    case ",":
      return "comma";
  }
  switch (source[0]) {
    case " ":
    case "	":
      return "space";
    case "#":
      return "comment";
    case "%":
      return "directive-line";
    case "*":
      return "alias";
    case "&":
      return "anchor";
    case "!":
      return "tag";
    case "'":
      return "single-quoted-scalar";
    case '"':
      return "double-quoted-scalar";
    case "|":
    case ">":
      return "block-scalar-header";
  }
  return null;
}

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/parse/lexer.js
function isEmpty(ch) {
  switch (ch) {
    case void 0:
    case " ":
    case "\n":
    case "\r":
    case "	":
      return true;
    default:
      return false;
  }
}
var hexDigits = new Set("0123456789ABCDEFabcdef");
var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
var flowIndicatorChars = new Set(",[]{}");
var invalidAnchorChars = new Set(" ,[]{}\n\r	");
var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
var Lexer = class {
  constructor() {
    this.atEnd = false;
    this.blockScalarIndent = -1;
    this.blockScalarKeep = false;
    this.buffer = "";
    this.flowKey = false;
    this.flowLevel = 0;
    this.indentNext = 0;
    this.indentValue = 0;
    this.lineEndPos = null;
    this.next = null;
    this.pos = 0;
  }
  /**
   * Generate YAML tokens from the `source` string. If `incomplete`,
   * a part of the last line may be left as a buffer for the next call.
   *
   * @returns A generator of lexical tokens
   */
  *lex(source, incomplete = false) {
    if (source) {
      if (typeof source !== "string")
        throw TypeError("source is not a string");
      this.buffer = this.buffer ? this.buffer + source : source;
      this.lineEndPos = null;
    }
    this.atEnd = !incomplete;
    let next = this.next ?? "stream";
    while (next && (incomplete || this.hasChars(1)))
      next = yield* this.parseNext(next);
  }
  atLineEnd() {
    let i = this.pos;
    let ch = this.buffer[i];
    while (ch === " " || ch === "	")
      ch = this.buffer[++i];
    if (!ch || ch === "#" || ch === "\n")
      return true;
    if (ch === "\r")
      return this.buffer[i + 1] === "\n";
    return false;
  }
  charAt(n) {
    return this.buffer[this.pos + n];
  }
  continueScalar(offset) {
    let ch = this.buffer[offset];
    if (this.indentNext > 0) {
      let indent = 0;
      while (ch === " ")
        ch = this.buffer[++indent + offset];
      if (ch === "\r") {
        const next = this.buffer[indent + offset + 1];
        if (next === "\n" || !next && !this.atEnd)
          return offset + indent + 1;
      }
      return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
    }
    if (ch === "-" || ch === ".") {
      const dt = this.buffer.substr(offset, 3);
      if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
        return -1;
    }
    return offset;
  }
  getLine() {
    let end = this.lineEndPos;
    if (typeof end !== "number" || end !== -1 && end < this.pos) {
      end = this.buffer.indexOf("\n", this.pos);
      this.lineEndPos = end;
    }
    if (end === -1)
      return this.atEnd ? this.buffer.substring(this.pos) : null;
    if (this.buffer[end - 1] === "\r")
      end -= 1;
    return this.buffer.substring(this.pos, end);
  }
  hasChars(n) {
    return this.pos + n <= this.buffer.length;
  }
  setNext(state) {
    this.buffer = this.buffer.substring(this.pos);
    this.pos = 0;
    this.lineEndPos = null;
    this.next = state;
    return null;
  }
  peek(n) {
    return this.buffer.substr(this.pos, n);
  }
  *parseNext(next) {
    switch (next) {
      case "stream":
        return yield* this.parseStream();
      case "line-start":
        return yield* this.parseLineStart();
      case "block-start":
        return yield* this.parseBlockStart();
      case "doc":
        return yield* this.parseDocument();
      case "flow":
        return yield* this.parseFlowCollection();
      case "quoted-scalar":
        return yield* this.parseQuotedScalar();
      case "block-scalar":
        return yield* this.parseBlockScalar();
      case "plain-scalar":
        return yield* this.parsePlainScalar();
    }
  }
  *parseStream() {
    let line = this.getLine();
    if (line === null)
      return this.setNext("stream");
    if (line[0] === BOM) {
      yield* this.pushCount(1);
      line = line.substring(1);
    }
    if (line[0] === "%") {
      let dirEnd = line.length;
      let cs = line.indexOf("#");
      while (cs !== -1) {
        const ch = line[cs - 1];
        if (ch === " " || ch === "	") {
          dirEnd = cs - 1;
          break;
        } else {
          cs = line.indexOf("#", cs + 1);
        }
      }
      while (true) {
        const ch = line[dirEnd - 1];
        if (ch === " " || ch === "	")
          dirEnd -= 1;
        else
          break;
      }
      const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
      yield* this.pushCount(line.length - n);
      this.pushNewline();
      return "stream";
    }
    if (this.atLineEnd()) {
      const sp = yield* this.pushSpaces(true);
      yield* this.pushCount(line.length - sp);
      yield* this.pushNewline();
      return "stream";
    }
    yield DOCUMENT;
    return yield* this.parseLineStart();
  }
  *parseLineStart() {
    const ch = this.charAt(0);
    if (!ch && !this.atEnd)
      return this.setNext("line-start");
    if (ch === "-" || ch === ".") {
      if (!this.atEnd && !this.hasChars(4))
        return this.setNext("line-start");
      const s = this.peek(3);
      if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
        yield* this.pushCount(3);
        this.indentValue = 0;
        this.indentNext = 0;
        return s === "---" ? "doc" : "stream";
      }
    }
    this.indentValue = yield* this.pushSpaces(false);
    if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
      this.indentNext = this.indentValue;
    return yield* this.parseBlockStart();
  }
  *parseBlockStart() {
    const [ch0, ch1] = this.peek(2);
    if (!ch1 && !this.atEnd)
      return this.setNext("block-start");
    if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
      const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
      this.indentNext = this.indentValue + 1;
      this.indentValue += n;
      return "block-start";
    }
    return "doc";
  }
  *parseDocument() {
    yield* this.pushSpaces(true);
    const line = this.getLine();
    if (line === null)
      return this.setNext("doc");
    let n = yield* this.pushIndicators();
    switch (line[n]) {
      case "#":
        yield* this.pushCount(line.length - n);
      // fallthrough
      case void 0:
        yield* this.pushNewline();
        return yield* this.parseLineStart();
      case "{":
      case "[":
        yield* this.pushCount(1);
        this.flowKey = false;
        this.flowLevel = 1;
        return "flow";
      case "}":
      case "]":
        yield* this.pushCount(1);
        return "doc";
      case "*":
        yield* this.pushUntil(isNotAnchorChar);
        return "doc";
      case '"':
      case "'":
        return yield* this.parseQuotedScalar();
      case "|":
      case ">":
        n += yield* this.parseBlockScalarHeader();
        n += yield* this.pushSpaces(true);
        yield* this.pushCount(line.length - n);
        yield* this.pushNewline();
        return yield* this.parseBlockScalar();
      default:
        return yield* this.parsePlainScalar();
    }
  }
  *parseFlowCollection() {
    let nl, sp;
    let indent = -1;
    do {
      nl = yield* this.pushNewline();
      if (nl > 0) {
        sp = yield* this.pushSpaces(false);
        this.indentValue = indent = sp;
      } else {
        sp = 0;
      }
      sp += yield* this.pushSpaces(true);
    } while (nl + sp > 0);
    const line = this.getLine();
    if (line === null)
      return this.setNext("flow");
    if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
      const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
      if (!atFlowEndMarker) {
        this.flowLevel = 0;
        yield FLOW_END;
        return yield* this.parseLineStart();
      }
    }
    let n = 0;
    while (line[n] === ",") {
      n += yield* this.pushCount(1);
      n += yield* this.pushSpaces(true);
      this.flowKey = false;
    }
    n += yield* this.pushIndicators();
    switch (line[n]) {
      case void 0:
        return "flow";
      case "#":
        yield* this.pushCount(line.length - n);
        return "flow";
      case "{":
      case "[":
        yield* this.pushCount(1);
        this.flowKey = false;
        this.flowLevel += 1;
        return "flow";
      case "}":
      case "]":
        yield* this.pushCount(1);
        this.flowKey = true;
        this.flowLevel -= 1;
        return this.flowLevel ? "flow" : "doc";
      case "*":
        yield* this.pushUntil(isNotAnchorChar);
        return "flow";
      case '"':
      case "'":
        this.flowKey = true;
        return yield* this.parseQuotedScalar();
      case ":": {
        const next = this.charAt(1);
        if (this.flowKey || isEmpty(next) || next === ",") {
          this.flowKey = false;
          yield* this.pushCount(1);
          yield* this.pushSpaces(true);
          return "flow";
        }
      }
      // fallthrough
      default:
        this.flowKey = false;
        return yield* this.parsePlainScalar();
    }
  }
  *parseQuotedScalar() {
    const quote = this.charAt(0);
    let end = this.buffer.indexOf(quote, this.pos + 1);
    if (quote === "'") {
      while (end !== -1 && this.buffer[end + 1] === "'")
        end = this.buffer.indexOf("'", end + 2);
    } else {
      while (end !== -1) {
        let n = 0;
        while (this.buffer[end - 1 - n] === "\\")
          n += 1;
        if (n % 2 === 0)
          break;
        end = this.buffer.indexOf('"', end + 1);
      }
    }
    const qb = this.buffer.substring(0, end);
    let nl = qb.indexOf("\n", this.pos);
    if (nl !== -1) {
      while (nl !== -1) {
        const cs = this.continueScalar(nl + 1);
        if (cs === -1)
          break;
        nl = qb.indexOf("\n", cs);
      }
      if (nl !== -1) {
        end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
      }
    }
    if (end === -1) {
      if (!this.atEnd)
        return this.setNext("quoted-scalar");
      end = this.buffer.length;
    }
    yield* this.pushToIndex(end + 1, false);
    return this.flowLevel ? "flow" : "doc";
  }
  *parseBlockScalarHeader() {
    this.blockScalarIndent = -1;
    this.blockScalarKeep = false;
    let i = this.pos;
    while (true) {
      const ch = this.buffer[++i];
      if (ch === "+")
        this.blockScalarKeep = true;
      else if (ch > "0" && ch <= "9")
        this.blockScalarIndent = Number(ch) - 1;
      else if (ch !== "-")
        break;
    }
    return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
  }
  *parseBlockScalar() {
    let nl = this.pos - 1;
    let indent = 0;
    let ch;
    loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
      switch (ch) {
        case " ":
          indent += 1;
          break;
        case "\n":
          nl = i2;
          indent = 0;
          break;
        case "\r": {
          const next = this.buffer[i2 + 1];
          if (!next && !this.atEnd)
            return this.setNext("block-scalar");
          if (next === "\n")
            break;
        }
        // fallthrough
        default:
          break loop;
      }
    }
    if (!ch && !this.atEnd)
      return this.setNext("block-scalar");
    if (indent >= this.indentNext) {
      if (this.blockScalarIndent === -1)
        this.indentNext = indent;
      else {
        this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
      }
      do {
        const cs = this.continueScalar(nl + 1);
        if (cs === -1)
          break;
        nl = this.buffer.indexOf("\n", cs);
      } while (nl !== -1);
      if (nl === -1) {
        if (!this.atEnd)
          return this.setNext("block-scalar");
        nl = this.buffer.length;
      }
    }
    let i = nl + 1;
    ch = this.buffer[i];
    while (ch === " ")
      ch = this.buffer[++i];
    if (ch === "	") {
      while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
        ch = this.buffer[++i];
      nl = i - 1;
    } else if (!this.blockScalarKeep) {
      do {
        let i2 = nl - 1;
        let ch2 = this.buffer[i2];
        if (ch2 === "\r")
          ch2 = this.buffer[--i2];
        const lastChar = i2;
        while (ch2 === " ")
          ch2 = this.buffer[--i2];
        if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
          nl = i2;
        else
          break;
      } while (true);
    }
    yield SCALAR2;
    yield* this.pushToIndex(nl + 1, true);
    return yield* this.parseLineStart();
  }
  *parsePlainScalar() {
    const inFlow = this.flowLevel > 0;
    let end = this.pos - 1;
    let i = this.pos - 1;
    let ch;
    while (ch = this.buffer[++i]) {
      if (ch === ":") {
        const next = this.buffer[i + 1];
        if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
          break;
        end = i;
      } else if (isEmpty(ch)) {
        let next = this.buffer[i + 1];
        if (ch === "\r") {
          if (next === "\n") {
            i += 1;
            ch = "\n";
            next = this.buffer[i + 1];
          } else
            end = i;
        }
        if (next === "#" || inFlow && flowIndicatorChars.has(next))
          break;
        if (ch === "\n") {
          const cs = this.continueScalar(i + 1);
          if (cs === -1)
            break;
          i = Math.max(i, cs - 2);
        }
      } else {
        if (inFlow && flowIndicatorChars.has(ch))
          break;
        end = i;
      }
    }
    if (!ch && !this.atEnd)
      return this.setNext("plain-scalar");
    yield SCALAR2;
    yield* this.pushToIndex(end + 1, true);
    return inFlow ? "flow" : "doc";
  }
  *pushCount(n) {
    if (n > 0) {
      yield this.buffer.substr(this.pos, n);
      this.pos += n;
      return n;
    }
    return 0;
  }
  *pushToIndex(i, allowEmpty) {
    const s = this.buffer.slice(this.pos, i);
    if (s) {
      yield s;
      this.pos += s.length;
      return s.length;
    } else if (allowEmpty)
      yield "";
    return 0;
  }
  *pushIndicators() {
    let n = 0;
    loop: while (true) {
      switch (this.charAt(0)) {
        case "!":
          n += yield* this.pushTag();
          n += yield* this.pushSpaces(true);
          continue loop;
        case "&":
          n += yield* this.pushUntil(isNotAnchorChar);
          n += yield* this.pushSpaces(true);
          continue loop;
        case "-":
        // this is an error
        case "?":
        // this is an error outside flow collections
        case ":": {
          const inFlow = this.flowLevel > 0;
          const ch1 = this.charAt(1);
          if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
            if (!inFlow)
              this.indentNext = this.indentValue + 1;
            else if (this.flowKey)
              this.flowKey = false;
            n += yield* this.pushCount(1);
            n += yield* this.pushSpaces(true);
            continue loop;
          }
        }
      }
      break loop;
    }
    return n;
  }
  *pushTag() {
    if (this.charAt(1) === "<") {
      let i = this.pos + 2;
      let ch = this.buffer[i];
      while (!isEmpty(ch) && ch !== ">")
        ch = this.buffer[++i];
      return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
    } else {
      let i = this.pos + 1;
      let ch = this.buffer[i];
      while (ch) {
        if (tagChars.has(ch))
          ch = this.buffer[++i];
        else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
          ch = this.buffer[i += 3];
        } else
          break;
      }
      return yield* this.pushToIndex(i, false);
    }
  }
  *pushNewline() {
    const ch = this.buffer[this.pos];
    if (ch === "\n")
      return yield* this.pushCount(1);
    else if (ch === "\r" && this.charAt(1) === "\n")
      return yield* this.pushCount(2);
    else
      return 0;
  }
  *pushSpaces(allowTabs) {
    let i = this.pos - 1;
    let ch;
    do {
      ch = this.buffer[++i];
    } while (ch === " " || allowTabs && ch === "	");
    const n = i - this.pos;
    if (n > 0) {
      yield this.buffer.substr(this.pos, n);
      this.pos = i;
    }
    return n;
  }
  *pushUntil(test) {
    let i = this.pos;
    let ch = this.buffer[i];
    while (!test(ch))
      ch = this.buffer[++i];
    return yield* this.pushToIndex(i, false);
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/parse/line-counter.js
var LineCounter = class {
  constructor() {
    this.lineStarts = [];
    this.addNewLine = (offset) => this.lineStarts.push(offset);
    this.linePos = (offset) => {
      let low = 0;
      let high = this.lineStarts.length;
      while (low < high) {
        const mid = low + high >> 1;
        if (this.lineStarts[mid] < offset)
          low = mid + 1;
        else
          high = mid;
      }
      if (this.lineStarts[low] === offset)
        return { line: low + 1, col: 1 };
      if (low === 0)
        return { line: 0, col: offset };
      const start = this.lineStarts[low - 1];
      return { line: low, col: offset - start + 1 };
    };
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/parse/parser.js
function includesToken(list, type) {
  for (let i = 0; i < list.length; ++i)
    if (list[i].type === type)
      return true;
  return false;
}
function findNonEmptyIndex(list) {
  for (let i = 0; i < list.length; ++i) {
    switch (list[i].type) {
      case "space":
      case "comment":
      case "newline":
        break;
      default:
        return i;
    }
  }
  return -1;
}
function isFlowToken(token) {
  switch (token?.type) {
    case "alias":
    case "scalar":
    case "single-quoted-scalar":
    case "double-quoted-scalar":
    case "flow-collection":
      return true;
    default:
      return false;
  }
}
function getPrevProps(parent) {
  switch (parent.type) {
    case "document":
      return parent.start;
    case "block-map": {
      const it = parent.items[parent.items.length - 1];
      return it.sep ?? it.start;
    }
    case "block-seq":
      return parent.items[parent.items.length - 1].start;
    /* istanbul ignore next should not happen */
    default:
      return [];
  }
}
function getFirstKeyStartProps(prev) {
  if (prev.length === 0)
    return [];
  let i = prev.length;
  loop: while (--i >= 0) {
    switch (prev[i].type) {
      case "doc-start":
      case "explicit-key-ind":
      case "map-value-ind":
      case "seq-item-ind":
      case "newline":
        break loop;
    }
  }
  while (prev[++i]?.type === "space") {
  }
  return prev.splice(i, prev.length);
}
function arrayPushArray(target, source) {
  if (source.length < 1e5)
    Array.prototype.push.apply(target, source);
  else
    for (let i = 0; i < source.length; ++i)
      target.push(source[i]);
}
function fixFlowSeqItems(fc) {
  if (fc.start.type === "flow-seq-start") {
    for (const it of fc.items) {
      if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
        if (it.key)
          it.value = it.key;
        delete it.key;
        if (isFlowToken(it.value)) {
          if (it.value.end)
            arrayPushArray(it.value.end, it.sep);
          else
            it.value.end = it.sep;
        } else
          arrayPushArray(it.start, it.sep);
        delete it.sep;
      }
    }
  }
}
var Parser = class {
  /**
   * @param onNewLine - If defined, called separately with the start position of
   *   each new line (in `parse()`, including the start of input).
   */
  constructor(onNewLine) {
    this.atNewLine = true;
    this.atScalar = false;
    this.indent = 0;
    this.offset = 0;
    this.onKeyLine = false;
    this.stack = [];
    this.source = "";
    this.type = "";
    this.lexer = new Lexer();
    this.onNewLine = onNewLine;
  }
  /**
   * Parse `source` as a YAML stream.
   * If `incomplete`, a part of the last line may be left as a buffer for the next call.
   *
   * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
   *
   * @returns A generator of tokens representing each directive, document, and other structure.
   */
  *parse(source, incomplete = false) {
    if (this.onNewLine && this.offset === 0)
      this.onNewLine(0);
    for (const lexeme of this.lexer.lex(source, incomplete))
      yield* this.next(lexeme);
    if (!incomplete)
      yield* this.end();
  }
  /**
   * Advance the parser by the `source` of one lexical token.
   */
  *next(source) {
    this.source = source;
    if (this.atScalar) {
      this.atScalar = false;
      yield* this.step();
      this.offset += source.length;
      return;
    }
    const type = tokenType(source);
    if (!type) {
      const message = `Not a YAML token: ${source}`;
      yield* this.pop({ type: "error", offset: this.offset, message, source });
      this.offset += source.length;
    } else if (type === "scalar") {
      this.atNewLine = false;
      this.atScalar = true;
      this.type = "scalar";
    } else {
      this.type = type;
      yield* this.step();
      switch (type) {
        case "newline":
          this.atNewLine = true;
          this.indent = 0;
          if (this.onNewLine)
            this.onNewLine(this.offset + source.length);
          break;
        case "space":
          if (this.atNewLine && source[0] === " ")
            this.indent += source.length;
          break;
        case "explicit-key-ind":
        case "map-value-ind":
        case "seq-item-ind":
          if (this.atNewLine)
            this.indent += source.length;
          break;
        case "doc-mode":
        case "flow-error-end":
          return;
        default:
          this.atNewLine = false;
      }
      this.offset += source.length;
    }
  }
  /** Call at end of input to push out any remaining constructions */
  *end() {
    while (this.stack.length > 0)
      yield* this.pop();
  }
  get sourceToken() {
    const st = {
      type: this.type,
      offset: this.offset,
      indent: this.indent,
      source: this.source
    };
    return st;
  }
  *step() {
    const top = this.peek(1);
    if (this.type === "doc-end" && top?.type !== "doc-end") {
      while (this.stack.length > 0)
        yield* this.pop();
      this.stack.push({
        type: "doc-end",
        offset: this.offset,
        source: this.source
      });
      return;
    }
    if (!top)
      return yield* this.stream();
    switch (top.type) {
      case "document":
        return yield* this.document(top);
      case "alias":
      case "scalar":
      case "single-quoted-scalar":
      case "double-quoted-scalar":
        return yield* this.scalar(top);
      case "block-scalar":
        return yield* this.blockScalar(top);
      case "block-map":
        return yield* this.blockMap(top);
      case "block-seq":
        return yield* this.blockSequence(top);
      case "flow-collection":
        return yield* this.flowCollection(top);
      case "doc-end":
        return yield* this.documentEnd(top);
    }
    yield* this.pop();
  }
  peek(n) {
    return this.stack[this.stack.length - n];
  }
  *pop(error) {
    const token = error ?? this.stack.pop();
    if (!token) {
      const message = "Tried to pop an empty stack";
      yield { type: "error", offset: this.offset, source: "", message };
    } else if (this.stack.length === 0) {
      yield token;
    } else {
      const top = this.peek(1);
      if (token.type === "block-scalar") {
        token.indent = "indent" in top ? top.indent : 0;
      } else if (token.type === "flow-collection" && top.type === "document") {
        token.indent = 0;
      }
      if (token.type === "flow-collection")
        fixFlowSeqItems(token);
      switch (top.type) {
        case "document":
          top.value = token;
          break;
        case "block-scalar":
          top.props.push(token);
          break;
        case "block-map": {
          const it = top.items[top.items.length - 1];
          if (it.value) {
            top.items.push({ start: [], key: token, sep: [] });
            this.onKeyLine = true;
            return;
          } else if (it.sep) {
            it.value = token;
          } else {
            Object.assign(it, { key: token, sep: [] });
            this.onKeyLine = !it.explicitKey;
            return;
          }
          break;
        }
        case "block-seq": {
          const it = top.items[top.items.length - 1];
          if (it.value)
            top.items.push({ start: [], value: token });
          else
            it.value = token;
          break;
        }
        case "flow-collection": {
          const it = top.items[top.items.length - 1];
          if (!it || it.value)
            top.items.push({ start: [], key: token, sep: [] });
          else if (it.sep)
            it.value = token;
          else
            Object.assign(it, { key: token, sep: [] });
          return;
        }
        /* istanbul ignore next should not happen */
        default:
          yield* this.pop();
          yield* this.pop(token);
      }
      if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
        const last = token.items[token.items.length - 1];
        if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
          if (top.type === "document")
            top.end = last.start;
          else
            top.items.push({ start: last.start });
          token.items.splice(-1, 1);
        }
      }
    }
  }
  *stream() {
    switch (this.type) {
      case "directive-line":
        yield { type: "directive", offset: this.offset, source: this.source };
        return;
      case "byte-order-mark":
      case "space":
      case "comment":
      case "newline":
        yield this.sourceToken;
        return;
      case "doc-mode":
      case "doc-start": {
        const doc = {
          type: "document",
          offset: this.offset,
          start: []
        };
        if (this.type === "doc-start")
          doc.start.push(this.sourceToken);
        this.stack.push(doc);
        return;
      }
    }
    yield {
      type: "error",
      offset: this.offset,
      message: `Unexpected ${this.type} token in YAML stream`,
      source: this.source
    };
  }
  *document(doc) {
    if (doc.value)
      return yield* this.lineEnd(doc);
    switch (this.type) {
      case "doc-start": {
        if (findNonEmptyIndex(doc.start) !== -1) {
          yield* this.pop();
          yield* this.step();
        } else
          doc.start.push(this.sourceToken);
        return;
      }
      case "anchor":
      case "tag":
      case "space":
      case "comment":
      case "newline":
        doc.start.push(this.sourceToken);
        return;
    }
    const bv = this.startBlockValue(doc);
    if (bv)
      this.stack.push(bv);
    else {
      yield {
        type: "error",
        offset: this.offset,
        message: `Unexpected ${this.type} token in YAML document`,
        source: this.source
      };
    }
  }
  *scalar(scalar) {
    if (this.type === "map-value-ind") {
      const prev = getPrevProps(this.peek(2));
      const start = getFirstKeyStartProps(prev);
      let sep;
      if (scalar.end) {
        sep = scalar.end;
        sep.push(this.sourceToken);
        delete scalar.end;
      } else
        sep = [this.sourceToken];
      const map2 = {
        type: "block-map",
        offset: scalar.offset,
        indent: scalar.indent,
        items: [{ start, key: scalar, sep }]
      };
      this.onKeyLine = true;
      this.stack[this.stack.length - 1] = map2;
    } else
      yield* this.lineEnd(scalar);
  }
  *blockScalar(scalar) {
    switch (this.type) {
      case "space":
      case "comment":
      case "newline":
        scalar.props.push(this.sourceToken);
        return;
      case "scalar":
        scalar.source = this.source;
        this.atNewLine = true;
        this.indent = 0;
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        yield* this.pop();
        break;
      /* istanbul ignore next should not happen */
      default:
        yield* this.pop();
        yield* this.step();
    }
  }
  *blockMap(map2) {
    const it = map2.items[map2.items.length - 1];
    switch (this.type) {
      case "newline":
        this.onKeyLine = false;
        if (it.value) {
          const end = "end" in it.value ? it.value.end : void 0;
          const last = Array.isArray(end) ? end[end.length - 1] : void 0;
          if (last?.type === "comment")
            end?.push(this.sourceToken);
          else
            map2.items.push({ start: [this.sourceToken] });
        } else if (it.sep) {
          it.sep.push(this.sourceToken);
        } else {
          it.start.push(this.sourceToken);
        }
        return;
      case "space":
      case "comment":
        if (it.value) {
          map2.items.push({ start: [this.sourceToken] });
        } else if (it.sep) {
          it.sep.push(this.sourceToken);
        } else {
          if (this.atIndentedComment(it.start, map2.indent)) {
            const prev = map2.items[map2.items.length - 2];
            const end = prev?.value?.end;
            if (Array.isArray(end)) {
              arrayPushArray(end, it.start);
              end.push(this.sourceToken);
              map2.items.pop();
              return;
            }
          }
          it.start.push(this.sourceToken);
        }
        return;
    }
    if (this.indent >= map2.indent) {
      const atMapIndent = !this.onKeyLine && this.indent === map2.indent;
      const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
      let start = [];
      if (atNextItem && it.sep && !it.value) {
        const nl = [];
        for (let i = 0; i < it.sep.length; ++i) {
          const st = it.sep[i];
          switch (st.type) {
            case "newline":
              nl.push(i);
              break;
            case "space":
              break;
            case "comment":
              if (st.indent > map2.indent)
                nl.length = 0;
              break;
            default:
              nl.length = 0;
          }
        }
        if (nl.length >= 2)
          start = it.sep.splice(nl[1]);
      }
      switch (this.type) {
        case "anchor":
        case "tag":
          if (atNextItem || it.value) {
            start.push(this.sourceToken);
            map2.items.push({ start });
            this.onKeyLine = true;
          } else if (it.sep) {
            it.sep.push(this.sourceToken);
          } else {
            it.start.push(this.sourceToken);
          }
          return;
        case "explicit-key-ind":
          if (!it.sep && !it.explicitKey) {
            it.start.push(this.sourceToken);
            it.explicitKey = true;
          } else if (atNextItem || it.value) {
            start.push(this.sourceToken);
            map2.items.push({ start, explicitKey: true });
          } else {
            this.stack.push({
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken], explicitKey: true }]
            });
          }
          this.onKeyLine = true;
          return;
        case "map-value-ind":
          if (it.explicitKey) {
            if (!it.sep) {
              if (includesToken(it.start, "newline")) {
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              } else {
                const start2 = getFirstKeyStartProps(it.start);
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                });
              }
            } else if (it.value) {
              map2.items.push({ start: [], key: null, sep: [this.sourceToken] });
            } else if (includesToken(it.sep, "map-value-ind")) {
              this.stack.push({
                type: "block-map",
                offset: this.offset,
                indent: this.indent,
                items: [{ start, key: null, sep: [this.sourceToken] }]
              });
            } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
              const start2 = getFirstKeyStartProps(it.start);
              const key = it.key;
              const sep = it.sep;
              sep.push(this.sourceToken);
              delete it.key;
              delete it.sep;
              this.stack.push({
                type: "block-map",
                offset: this.offset,
                indent: this.indent,
                items: [{ start: start2, key, sep }]
              });
            } else if (start.length > 0) {
              it.sep = it.sep.concat(start, this.sourceToken);
            } else {
              it.sep.push(this.sourceToken);
            }
          } else {
            if (!it.sep) {
              Object.assign(it, { key: null, sep: [this.sourceToken] });
            } else if (it.value || atNextItem) {
              map2.items.push({ start, key: null, sep: [this.sourceToken] });
            } else if (includesToken(it.sep, "map-value-ind")) {
              this.stack.push({
                type: "block-map",
                offset: this.offset,
                indent: this.indent,
                items: [{ start: [], key: null, sep: [this.sourceToken] }]
              });
            } else {
              it.sep.push(this.sourceToken);
            }
          }
          this.onKeyLine = true;
          return;
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar": {
          const fs = this.flowScalar(this.type);
          if (atNextItem || it.value) {
            map2.items.push({ start, key: fs, sep: [] });
            this.onKeyLine = true;
          } else if (it.sep) {
            this.stack.push(fs);
          } else {
            Object.assign(it, { key: fs, sep: [] });
            this.onKeyLine = true;
          }
          return;
        }
        default: {
          const bv = this.startBlockValue(map2);
          if (bv) {
            if (bv.type === "block-seq") {
              if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                yield* this.pop({
                  type: "error",
                  offset: this.offset,
                  message: "Unexpected block-seq-ind on same line with key",
                  source: this.source
                });
                return;
              }
            } else if (atMapIndent) {
              map2.items.push({ start });
            }
            this.stack.push(bv);
            return;
          }
        }
      }
    }
    yield* this.pop();
    yield* this.step();
  }
  *blockSequence(seq2) {
    const it = seq2.items[seq2.items.length - 1];
    switch (this.type) {
      case "newline":
        if (it.value) {
          const end = "end" in it.value ? it.value.end : void 0;
          const last = Array.isArray(end) ? end[end.length - 1] : void 0;
          if (last?.type === "comment")
            end?.push(this.sourceToken);
          else
            seq2.items.push({ start: [this.sourceToken] });
        } else
          it.start.push(this.sourceToken);
        return;
      case "space":
      case "comment":
        if (it.value)
          seq2.items.push({ start: [this.sourceToken] });
        else {
          if (this.atIndentedComment(it.start, seq2.indent)) {
            const prev = seq2.items[seq2.items.length - 2];
            const end = prev?.value?.end;
            if (Array.isArray(end)) {
              arrayPushArray(end, it.start);
              end.push(this.sourceToken);
              seq2.items.pop();
              return;
            }
          }
          it.start.push(this.sourceToken);
        }
        return;
      case "anchor":
      case "tag":
        if (it.value || this.indent <= seq2.indent)
          break;
        it.start.push(this.sourceToken);
        return;
      case "seq-item-ind":
        if (this.indent !== seq2.indent)
          break;
        if (it.value || includesToken(it.start, "seq-item-ind"))
          seq2.items.push({ start: [this.sourceToken] });
        else
          it.start.push(this.sourceToken);
        return;
    }
    if (this.indent > seq2.indent) {
      const bv = this.startBlockValue(seq2);
      if (bv) {
        this.stack.push(bv);
        return;
      }
    }
    yield* this.pop();
    yield* this.step();
  }
  *flowCollection(fc) {
    const it = fc.items[fc.items.length - 1];
    if (this.type === "flow-error-end") {
      let top;
      do {
        yield* this.pop();
        top = this.peek(1);
      } while (top?.type === "flow-collection");
    } else if (fc.end.length === 0) {
      switch (this.type) {
        case "comma":
        case "explicit-key-ind":
          if (!it || it.sep)
            fc.items.push({ start: [this.sourceToken] });
          else
            it.start.push(this.sourceToken);
          return;
        case "map-value-ind":
          if (!it || it.value)
            fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
          else if (it.sep)
            it.sep.push(this.sourceToken);
          else
            Object.assign(it, { key: null, sep: [this.sourceToken] });
          return;
        case "space":
        case "comment":
        case "newline":
        case "anchor":
        case "tag":
          if (!it || it.value)
            fc.items.push({ start: [this.sourceToken] });
          else if (it.sep)
            it.sep.push(this.sourceToken);
          else
            it.start.push(this.sourceToken);
          return;
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar": {
          const fs = this.flowScalar(this.type);
          if (!it || it.value)
            fc.items.push({ start: [], key: fs, sep: [] });
          else if (it.sep)
            this.stack.push(fs);
          else
            Object.assign(it, { key: fs, sep: [] });
          return;
        }
        case "flow-map-end":
        case "flow-seq-end":
          fc.end.push(this.sourceToken);
          return;
      }
      const bv = this.startBlockValue(fc);
      if (bv)
        this.stack.push(bv);
      else {
        yield* this.pop();
        yield* this.step();
      }
    } else {
      const parent = this.peek(2);
      if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
        yield* this.pop();
        yield* this.step();
      } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
        const prev = getPrevProps(parent);
        const start = getFirstKeyStartProps(prev);
        fixFlowSeqItems(fc);
        const sep = fc.end.splice(1, fc.end.length);
        sep.push(this.sourceToken);
        const map2 = {
          type: "block-map",
          offset: fc.offset,
          indent: fc.indent,
          items: [{ start, key: fc, sep }]
        };
        this.onKeyLine = true;
        this.stack[this.stack.length - 1] = map2;
      } else {
        yield* this.lineEnd(fc);
      }
    }
  }
  flowScalar(type) {
    if (this.onNewLine) {
      let nl = this.source.indexOf("\n") + 1;
      while (nl !== 0) {
        this.onNewLine(this.offset + nl);
        nl = this.source.indexOf("\n", nl) + 1;
      }
    }
    return {
      type,
      offset: this.offset,
      indent: this.indent,
      source: this.source
    };
  }
  startBlockValue(parent) {
    switch (this.type) {
      case "alias":
      case "scalar":
      case "single-quoted-scalar":
      case "double-quoted-scalar":
        return this.flowScalar(this.type);
      case "block-scalar-header":
        return {
          type: "block-scalar",
          offset: this.offset,
          indent: this.indent,
          props: [this.sourceToken],
          source: ""
        };
      case "flow-map-start":
      case "flow-seq-start":
        return {
          type: "flow-collection",
          offset: this.offset,
          indent: this.indent,
          start: this.sourceToken,
          items: [],
          end: []
        };
      case "seq-item-ind":
        return {
          type: "block-seq",
          offset: this.offset,
          indent: this.indent,
          items: [{ start: [this.sourceToken] }]
        };
      case "explicit-key-ind": {
        this.onKeyLine = true;
        const prev = getPrevProps(parent);
        const start = getFirstKeyStartProps(prev);
        start.push(this.sourceToken);
        return {
          type: "block-map",
          offset: this.offset,
          indent: this.indent,
          items: [{ start, explicitKey: true }]
        };
      }
      case "map-value-ind": {
        this.onKeyLine = true;
        const prev = getPrevProps(parent);
        const start = getFirstKeyStartProps(prev);
        return {
          type: "block-map",
          offset: this.offset,
          indent: this.indent,
          items: [{ start, key: null, sep: [this.sourceToken] }]
        };
      }
    }
    return null;
  }
  atIndentedComment(start, indent) {
    if (this.type !== "comment")
      return false;
    if (this.indent <= indent)
      return false;
    return start.every((st) => st.type === "newline" || st.type === "space");
  }
  *documentEnd(docEnd) {
    if (this.type !== "doc-mode") {
      if (docEnd.end)
        docEnd.end.push(this.sourceToken);
      else
        docEnd.end = [this.sourceToken];
      if (this.type === "newline")
        yield* this.pop();
    }
  }
  *lineEnd(token) {
    switch (this.type) {
      case "comma":
      case "doc-start":
      case "doc-end":
      case "flow-seq-end":
      case "flow-map-end":
      case "map-value-ind":
        yield* this.pop();
        yield* this.step();
        break;
      case "newline":
        this.onKeyLine = false;
      // fallthrough
      case "space":
      case "comment":
      default:
        if (token.end)
          token.end.push(this.sourceToken);
        else
          token.end = [this.sourceToken];
        if (this.type === "newline")
          yield* this.pop();
    }
  }
};

// ../../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/browser/dist/public-api.js
function parseOptions(options) {
  const prettyErrors = options.prettyErrors !== false;
  const lineCounter = options.lineCounter || prettyErrors && new LineCounter() || null;
  return { lineCounter, prettyErrors };
}
function parseDocument(source, options = {}) {
  const { lineCounter, prettyErrors } = parseOptions(options);
  const parser = new Parser(lineCounter?.addNewLine);
  const composer = new Composer(options);
  let doc = null;
  for (const _doc of composer.compose(parser.parse(source), true, source.length)) {
    if (!doc)
      doc = _doc;
    else if (doc.options.logLevel !== "silent") {
      doc.errors.push(new YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
      break;
    }
  }
  if (prettyErrors && lineCounter) {
    doc.errors.forEach(prettifyError(source, lineCounter));
    doc.warnings.forEach(prettifyError(source, lineCounter));
  }
  return doc;
}

// src/core/skill/parse.ts
var SKILL_DESCRIPTION_MAX_LENGTH = 1024;
var SHOWN_VALUE_MAX_LENGTH = 200;
var SKILL_COMPATIBILITY_MAX_LENGTH = 500;
var SKILL_BODY_RECOMMENDED_MAX_LINES = 500;
var SPEC_FRONTMATTER_FIELDS = [
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools"
];
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function tokenizeAllowedTools(value) {
  const tools = [];
  let current = "";
  let depth = 0;
  let usedCommas = false;
  for (const char of value) {
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    const isSeparator = depth === 0 && (char === "," || /\s/.test(char));
    if (isSeparator) {
      if (char === ",") usedCommas = true;
      if (current) tools.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  if (current) tools.push(current);
  return { tools, usedCommas };
}
function parseYaml(yaml) {
  if (yaml.trim() === "") return { data: {}, document: null };
  const document = parseDocument(yaml, { uniqueKeys: true, prettyErrors: false });
  const [firstError] = document.errors;
  if (firstError) return { error: firstError.message };
  try {
    return { data: document.toJS({ maxAliasCount: 100 }) ?? {}, document };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
var COMMENT_CHECKED_FIELDS = ["name", "description"];
function plainScalarCommentWarnings(document, yaml) {
  if (!document || !isMap(document.contents)) return [];
  const warnings = [];
  for (const { key, value } of document.contents.items) {
    if (!isScalar(key) || typeof key.value !== "string") continue;
    if (!COMMENT_CHECKED_FIELDS.includes(key.value)) continue;
    if (!isScalar(value) || value.type !== "PLAIN" || !value.comment || !value.range) continue;
    const [, valueEnd, nodeEnd] = value.range;
    const match = /^[ \t]*(#.*)|\n[ \t]+(#.*)/.exec(yaml.slice(valueEnd, nodeEnd));
    const dropped = match?.[1] ?? match?.[2];
    if (!dropped) continue;
    const field = key.value;
    warnings.push({
      code: "plain_scalar_comment",
      field,
      message: `${field} is not quoted, so YAML reads "${dropped}" as a comment and drops it. If it is part of the ${field}, wrap the whole value in quotes.`
    });
  }
  return warnings;
}
function parseSkillMd(content, options = {}) {
  const errors = [];
  const warnings = [];
  const split = splitFrontmatter(content);
  if (!split.ok) {
    errors.push(
      split.reason === "missing" ? {
        code: "frontmatter_missing",
        message: "SKILL.md must start with YAML frontmatter between --- lines."
      } : {
        code: "frontmatter_unterminated",
        message: "The frontmatter block is missing its closing --- line."
      }
    );
    return {
      valid: false,
      frontmatter: null,
      rawFrontmatter: null,
      body: split.body,
      errors,
      warnings
    };
  }
  const { yaml, body } = split.frontmatter;
  const parsed = parseYaml(yaml);
  if ("error" in parsed) {
    errors.push({
      code: "frontmatter_invalid_yaml",
      message: `The frontmatter is not valid YAML: ${parsed.error}`
    });
    return { valid: false, frontmatter: null, rawFrontmatter: null, body, errors, warnings };
  }
  if (!isPlainObject(parsed.data)) {
    errors.push({
      code: "frontmatter_not_mapping",
      message: "The frontmatter must be a YAML mapping of field names to values."
    });
    return { valid: false, frontmatter: null, rawFrontmatter: null, body, errors, warnings };
  }
  const data = parsed.data;
  warnings.push(...plainScalarCommentWarnings(parsed.document, yaml));
  for (const issue of validateSkillName(data.name, options.folderName)) {
    (STYLE_ONLY_NAME_ISSUES.has(issue.code) ? warnings : errors).push(issue);
  }
  const description = data.description;
  if (description === void 0 || description === null) {
    errors.push({
      code: "description_missing",
      field: "description",
      message: "The required description field is missing."
    });
  } else if (typeof description !== "string") {
    errors.push({
      code: "description_invalid_type",
      field: "description",
      message: "description must be a string."
    });
  } else if (description.trim() === "") {
    errors.push({
      code: "description_empty",
      field: "description",
      message: "description must not be empty."
    });
  } else if (characterLength(description) > SKILL_DESCRIPTION_MAX_LENGTH) {
    warnings.push({
      code: "description_too_long",
      field: "description",
      message: `description should be at most ${SKILL_DESCRIPTION_MAX_LENGTH} characters (got ${characterLength(description)}); listings show the first ${SKILL_DESCRIPTION_MAX_LENGTH}.`
    });
  }
  let license;
  if (data.license !== void 0 && data.license !== null) {
    if (typeof data.license === "string") {
      license = data.license;
    } else {
      errors.push({
        code: "license_invalid_type",
        field: "license",
        message: "license must be a string."
      });
    }
  }
  let compatibility;
  if (data.compatibility !== void 0 && data.compatibility !== null) {
    const text = compatibilityText(data.compatibility);
    if (typeof data.compatibility !== "string") {
      warnings.push({
        code: "compatibility_invalid_type",
        field: "compatibility",
        message: `compatibility should be a string; shown as "${truncateText(text, SHOWN_VALUE_MAX_LENGTH)}".`
      });
    }
    if (text.trim() === "") {
      errors.push({
        code: "compatibility_empty",
        field: "compatibility",
        message: "compatibility must not be empty when it is provided."
      });
    } else if (characterLength(text) > SKILL_COMPATIBILITY_MAX_LENGTH) {
      errors.push({
        code: "compatibility_too_long",
        field: "compatibility",
        message: `compatibility must be at most ${SKILL_COMPATIBILITY_MAX_LENGTH} characters.`
      });
    } else {
      compatibility = text;
    }
  }
  let metadata;
  if (data.metadata !== void 0 && data.metadata !== null) {
    if (!isPlainObject(data.metadata)) {
      errors.push({
        code: "metadata_invalid_type",
        field: "metadata",
        message: "metadata must be a mapping of string keys to string values."
      });
    } else {
      metadata = {};
      for (const [key, value] of Object.entries(data.metadata)) {
        const field = `metadata.${key}`;
        if (typeof value === "string") {
          metadata[key] = value;
        } else if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
          metadata[key] = String(value);
          warnings.push({
            code: "metadata_value_coerced",
            field,
            message: `${field} should be a string; quote it in YAML (read as "${String(value)}").`
          });
        } else if (value === null || value === void 0) {
          warnings.push({
            code: "metadata_value_dropped",
            field,
            message: `${field} has no value and was ignored.`
          });
        } else {
          const shown = compactJson(value);
          metadata[key] = shown;
          warnings.push({
            code: "metadata_value_invalid",
            field,
            message: `${field} is a ${Array.isArray(value) ? "list" : "mapping"}, not a string; tools that only read strings ignore it (shown as ${truncateText(shown, SHOWN_VALUE_MAX_LENGTH)}).`
          });
        }
      }
    }
  }
  let allowedTools;
  const rawAllowedTools = data["allowed-tools"];
  if (rawAllowedTools !== void 0 && rawAllowedTools !== null) {
    if (typeof rawAllowedTools === "string") {
      const { tools, usedCommas } = tokenizeAllowedTools(rawAllowedTools);
      allowedTools = tools;
      if (usedCommas) {
        warnings.push({
          code: "allowed_tools_non_standard",
          field: "allowed-tools",
          message: "allowed-tools should be space-separated; commas are not part of the spec."
        });
      }
    } else if (Array.isArray(rawAllowedTools) && rawAllowedTools.every((tool) => typeof tool === "string")) {
      allowedTools = rawAllowedTools;
      warnings.push({
        code: "allowed_tools_non_standard",
        field: "allowed-tools",
        message: "allowed-tools should be a space-separated string, not a YAML list."
      });
    } else {
      errors.push({
        code: "allowed_tools_invalid_type",
        field: "allowed-tools",
        message: "allowed-tools must be a space-separated string of tool names."
      });
    }
  }
  const extra = {};
  for (const [key, value] of Object.entries(data)) {
    if (SPEC_FRONTMATTER_FIELDS.includes(key)) continue;
    extra[key] = value;
    warnings.push({
      code: "unknown_field",
      field: key,
      message: `"${key}" is not an Agent Skills field; agents that do not know it will ignore it.`
    });
  }
  if (body.trim() === "") {
    warnings.push({
      code: "body_empty",
      message: "SKILL.md has no instructions after the frontmatter."
    });
  } else {
    const lineCount = body.replace(/\n+$/, "").split("\n").length;
    if (lineCount > SKILL_BODY_RECOMMENDED_MAX_LINES) {
      warnings.push({
        code: "body_too_long",
        message: `The body has ${lineCount} lines; the spec recommends under ${SKILL_BODY_RECOMMENDED_MAX_LINES} and moving details into referenced files.`
      });
    }
  }
  const valid = errors.length === 0;
  const frontmatter = valid ? {
    name: data.name,
    description,
    ...license !== void 0 && { license },
    ...compatibility !== void 0 && { compatibility },
    ...metadata !== void 0 && { metadata },
    ...allowedTools !== void 0 && { allowedTools },
    extra
  } : null;
  return { valid, frontmatter, rawFrontmatter: data, body, errors, warnings };
}

// src/core/skill/private-limits.ts
var PRIVATE_SKILL_LIMITS = {
  free: { skills: 3, totalBytes: 3 * SKILL_MAX_TOTAL_BYTES },
  pro: { skills: 50, totalBytes: 100 * 1024 * 1024 }
};
var PRIVATE_HISTORY_LIMITS = { versions: 10, totalBytes: 200 * 1024 * 1024 };
var PRIVATE_LIMITS = {
  /** An uploaded zip, or one SKILL.md, before unpacking. */
  uploadBytes: SKILL_MAX_TOTAL_BYTES,
  /** One request's body: Vercel takes at most 4.5 MB, so bigger zips come in parts. */
  partBytes: 4 * 1024 * 1024,
  parts: 3,
  files: SKILL_MAX_FILES,
  totalBytes: SKILL_MAX_TOTAL_BYTES,
  fileBytes: 5 * 1024 * 1024,
  /** A SKILL.md uploaded on its own. */
  skillMdBytes: 1024 * 1024,
  /** Every entry of the zip's directory, folders and ignored files included. */
  entries: 1e3,
  /** Unpacked to packed, checked for entries above `ratioFloorBytes` and for the whole zip. */
  ratio: 100,
  ratioFloorBytes: 64 * 1024,
  depth: 10,
  pathLength: 255
};
var PRIVATE_EXTENSIONS = /* @__PURE__ */ new Set([
  // text and code
  ...["md", "markdown", "txt", "json", "jsonc", "yaml", "yml", "toml", "ini", "cfg", "conf"],
  ...["csv", "tsv", "xml", "html", "htm", "css", "scss", "js", "mjs", "cjs", "ts", "tsx", "jsx"],
  ...["py", "rb", "sh", "bash", "zsh", "ps1", "psm1", "bat", "cmd", "go", "rs", "java", "kt"],
  ...["swift", "c", "h", "cpp", "hpp", "cs", "php", "lua", "r", "sql", "graphql", "tex", "bib"],
  ...["rst", "adoc"],
  // templates and documents
  ...["docx", "xlsx", "pptx", "dotx", "xltx", "potx", "odt", "ods", "odp", "pdf", "rtf"],
  // images
  ...["png", "jpg", "jpeg", "gif", "webp", "svg", "ico"],
  // fonts
  ...["ttf", "otf", "woff", "woff2"]
]);
var PRIVATE_BARE_NAMES = /* @__PURE__ */ new Set([
  "license",
  "notice",
  "readme",
  "makefile",
  "dockerfile",
  "changelog",
  "authors",
  "copying",
  ".gitignore",
  ".gitattributes",
  ".editorconfig"
]);
var PRIVATE_IGNORED_FILES = /* @__PURE__ */ new Set([
  ".ds_store",
  "thumbs.db",
  "desktop.ini"
]);
var PRIVATE_IGNORED_FOLDERS = /* @__PURE__ */ new Set([
  "__macosx",
  ".git",
  "__pycache__",
  "__pypackages__"
]);
function privateFileAllowed(path) {
  const name = (path.split("/").pop() ?? "").toLowerCase();
  if (PRIVATE_BARE_NAMES.has(name)) return true;
  const dot = name.lastIndexOf(".");
  return dot > 0 && PRIVATE_EXTENSIONS.has(name.slice(dot + 1));
}
function privateFileIgnored(path) {
  const segments = path.toLowerCase().split("/");
  const name = segments.at(-1) ?? "";
  return PRIVATE_IGNORED_FILES.has(name) || segments.slice(0, -1).some((segment) => PRIVATE_IGNORED_FOLDERS.has(segment));
}

// src/commands/check.ts
var SKIP_DIRS = /* @__PURE__ */ new Set([
  ".git",
  "node_modules",
  "__pycache__",
  "__pypackages__",
  ".venv",
  "venv",
  "dist",
  ".next",
  ".turbo"
]);
function walkFiles(rootDir, currentDir = rootDir, out = []) {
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
function discoverSkillDirs(targetPath) {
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
  const found = [];
  const visit3 = (dir, depth) => {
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
      visit3(join(dir, entry.name), depth + 1);
    }
  };
  visit3(abs, 0);
  found.sort();
  return found;
}
async function checkSkillDir(skillDir, options = {}) {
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
  const allowedDomains = options.allowDomains && options.allowDomains.length > 0 ? [...DEFAULT_ALLOWED_DOMAINS, ...options.allowDomains] : void 0;
  const scan = await scanSkillFiles(files, { allowedDomains });
  const contentHash = await computeSkillContentHash(files);
  const totalBytes = files.reduce((sum, f) => sum + f.content.byteLength, 0);
  const bodyLines = parsed.body ? parsed.body.split("\n").length : 0;
  const hasSpecErrors = !parsed.valid;
  const hasSpecWarnings = parsed.warnings.length > 0 || claudeIssues.length > 0;
  let verdict = "passed";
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
    verdict
  };
}
async function checkPath(targetPath, options = {}) {
  const dirs = discoverSkillDirs(targetPath);
  if (dirs.length === 0) {
    throw new Error(`No SKILL.md files found under: ${targetPath}`);
  }
  const skills = [];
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
    criticalCount += s.parsed.errors.length + s.scan.findings.filter((f) => f.severity === "critical").length;
    warningCount += s.parsed.warnings.length + s.claudeIssues.length + s.scan.findings.filter((f) => f.severity === "warning").length;
  }
  const verdict = blockedSkills > 0 ? "blocked" : warningSkills > 0 ? "warning" : "passed";
  return {
    skills,
    verdict,
    totalSkills: skills.length,
    passedSkills,
    warningSkills,
    blockedSkills,
    criticalCount,
    warningCount
  };
}
function shouldFail(summary, failOn) {
  if (failOn === "none") return false;
  if (failOn === "warning") return summary.criticalCount > 0 || summary.warningCount > 0;
  return summary.criticalCount > 0;
}
var CLAUDE_ISSUE_LABEL = {
  name_reserved: 'Claude upload: skill name contains a reserved word ("claude" or "anthropic").',
  name_invalid: "Claude upload: skill name must be lowercase letters, numbers, and hyphens (<= 64 chars).",
  description_too_long: "Claude upload: description exceeds Claude's 200-character upload limit."
};
function formatCheckText(summary, cwd = process.cwd()) {
  const lines = [];
  for (const skill of summary.skills) {
    const relDir = relative(cwd, skill.skillDir).replaceAll("\\", "/") || ".";
    const tag = skill.verdict === "passed" ? "[PASS]" : skill.verdict === "warning" ? "[WARN]" : "[FAIL]";
    lines.push(
      `${tag} ${skill.folderName} (${relDir}) \u2014 ${skill.fileCount} file(s), sha256:${skill.contentHash.slice(0, 12)}`
    );
    for (const err of skill.parsed.errors) {
      lines.push(`  ERROR  [SPEC/${err.code}] SKILL.md: ${err.message}`);
    }
    for (const warn2 of skill.parsed.warnings) {
      lines.push(`  WARN   [SPEC/${warn2.code}] SKILL.md: ${warn2.message}`);
    }
    for (const issue of skill.claudeIssues) {
      lines.push(`  WARN   [CLAUDE/${issue}] SKILL.md: ${CLAUDE_ISSUE_LABEL[issue]}`);
    }
    for (const finding of skill.scan.findings) {
      if (finding.severity === "info") continue;
      const sev = finding.severity === "critical" ? "CRIT  " : "WARN  ";
      const loc = finding.file ? finding.line ? `${finding.file}:${finding.line}` : finding.file : "SKILL.md";
      lines.push(`  ${sev} [${finding.rule}] ${loc}: ${finding.message}`);
    }
    if (skill.scan.capabilities.length > 0) {
      const caps = skill.scan.capabilities.map((c) => c.values.length > 0 ? `${c.id}(${c.values.slice(0, 4).join(", ")})` : c.id).join(", ");
      lines.push(`  CAPS   ${caps}`);
    }
  }
  lines.push("");
  lines.push(
    `Summary: ${summary.totalSkills} skill(s) checked \u2014 ${summary.passedSkills} passed, ${summary.warningSkills} warning(s), ${summary.blockedSkills} failed (${summary.criticalCount} critical/error, ${summary.warningCount} warning).`
  );
  lines.push("Browser offline version: https://skilland.app/tools/skill-validator");
  return lines.join("\n");
}
function formatCheckSarif(summary, version, cwd = process.cwd()) {
  const rules = [
    ...SCAN_RULES.map((r) => ({
      id: r.id,
      name: r.id,
      shortDescription: { text: r.title },
      defaultConfiguration: {
        level: r.severity === "critical" ? "error" : r.severity === "warning" ? "warning" : "note"
      }
    })),
    {
      id: "SPEC",
      name: "SPEC",
      shortDescription: { text: "SKILL.md specification validation" },
      defaultConfiguration: { level: "error" }
    },
    {
      id: "CLAUDE",
      name: "CLAUDE",
      shortDescription: { text: "Claude web/desktop upload compatibility" },
      defaultConfiguration: { level: "warning" }
    }
  ];
  const results = [];
  for (const skill of summary.skills) {
    const uriOf = (file) => {
      const full = join(skill.skillDir, file ?? "SKILL.md");
      return relative(cwd, full).replaceAll("\\", "/") || "SKILL.md";
    };
    for (const err of skill.parsed.errors) {
      results.push({
        ruleId: "SPEC",
        level: "error",
        message: { text: `[${err.code}] ${err.message}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }]
      });
    }
    for (const warn2 of skill.parsed.warnings) {
      results.push({
        ruleId: "SPEC",
        level: "warning",
        message: { text: `[${warn2.code}] ${warn2.message}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }]
      });
    }
    for (const issue of skill.claudeIssues) {
      results.push({
        ruleId: "CLAUDE",
        level: "warning",
        message: { text: CLAUDE_ISSUE_LABEL[issue] },
        locations: [{ physicalLocation: { artifactLocation: { uri: uriOf("SKILL.md") } } }]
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
              ...f.line ? { region: { startLine: f.line } } : {}
            }
          }
        ]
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
            rules
          }
        },
        results
      }
    ]
  };
}

// src/commands/init.ts
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename as basename2, join as join2, resolve as resolve2 } from "node:path";

// src/templates.ts
var TEMPLATE_IDS = ["blank", "weekly", "meeting", "product"];
var HEADINGS = {
  en: { inputs: "Inputs", steps: "Steps", output: "Output format" },
  zh: { inputs: "\u8F93\u5165\u6750\u6599", steps: "\u6267\u884C\u6B65\u9AA4", output: "\u8F93\u51FA\u683C\u5F0F" }
};
var TEMPLATES = {
  en: {
    blank: {
      title: "My Skill",
      folder: "my-skill",
      description: "Describe when the agent should trigger this skill and what deliverable it produces.",
      inputs: "- Required files, links, or structured facts from the user.",
      steps: "1. Validate required inputs and ask clarifying questions if key facts are missing.\n2. Process the material deterministically following the rules below.\n3. Verify the final output before delivering.",
      output: "- State exact file names, format, and quality checklist."
    },
    weekly: {
      title: "Weekly Status Report",
      folder: "weekly-status-report",
      description: "Turn rough project notes into a concise executive weekly status report with outcomes, blockers, and next-week owners.",
      inputs: "- Raw team updates, merged PRs, or bullet notes from the past week.\n- Optional target audience (engineering leadership, stakeholders, or client).",
      steps: "1. Group completed work by business or user outcome instead of raw ticket IDs.\n2. Highlight at most 3 risks or blockers, each with an explicit owner and target date.\n3. List next-week priorities with measurable completion criteria.\n4. Keep total length concise enough to scan in under 90 seconds.",
      output: "- Markdown summary with sections: Highlights, Risks & Blockers, and Next Week.\n- No invented metrics or unverified dates."
    },
    meeting: {
      title: "Meeting Notes & Action Items",
      folder: "meeting-action-notes",
      description: "Convert raw meeting transcripts or rough notes into structured decisions, open questions, and assigned action items.",
      inputs: "- Transcript, chat log, or bullet-point notes from the meeting.\n- Participant names and roles if available.",
      steps: "1. Extract confirmed decisions separately from tentative ideas.\n2. Convert every commitment into an action item with Owner, Task, and Due Date (mark TBC if unspecified).\n3. List unresolved questions that need follow-up.\n4. Quote exact figures and deadlines without embellishing.",
      output: "- Structured Markdown document: Context, Decisions, Action Items table, and Open Questions."
    },
    product: {
      title: "Product Spec Brief",
      folder: "product-spec-brief",
      description: "Turn a rough feature idea into a crisp one-page product brief with problem statement, non-goals, user flow, and acceptance criteria.",
      inputs: "- Feature idea, customer feedback, or problem statement.\n- Target users and any technical or schedule constraints.",
      steps: "1. State the user problem and measurable success metric in 2\u20133 sentences.\n2. Define explicit scope and non-goals to prevent scope creep.\n3. Walk through the end-to-end user flow including empty and error states.\n4. Write testable acceptance criteria.",
      output: "- One-page Markdown PRD ready for engineering and design review."
    }
  },
  zh: {
    blank: {
      title: "\u6211\u7684 Skill",
      folder: "my-skill",
      description: "\u8BF4\u660E Agent \u5728\u4EC0\u4E48\u573A\u666F\u4E0B\u89E6\u53D1\u6B64 Skill\uFF0C\u4EE5\u53CA\u6700\u7EC8\u4EA4\u4ED8\u4EC0\u4E48\u6210\u54C1\u3002",
      inputs: "- \u7528\u6237\u9700\u8981\u63D0\u4F9B\u7684\u6587\u4EF6\u3001\u7D20\u6750\u6216\u5173\u952E\u4E8B\u5B9E\u3002",
      steps: "1. \u68C0\u67E5\u5FC5\u586B\u8F93\u5165\uFF0C\u5982\u7F3A\u5173\u952E\u4FE1\u606F\u5148\u4E00\u6B21\u6027\u8FFD\u95EE\u786E\u8BA4\u3002\n2. \u6309\u4E0B\u65B9\u89C4\u8303\u5B8C\u6210\u5904\u7406\u3002\n3. \u4EA4\u4ED8\u524D\u505A\u5B8C\u6574\u6027\u4E0E\u8D28\u91CF\u81EA\u68C0\u3002",
      output: "- \u5199\u660E\u8F93\u51FA\u6587\u4EF6\u540D\u3001\u683C\u5F0F\u4E0E\u9A8C\u6536\u6807\u51C6\u3002"
    },
    weekly: {
      title: "\u9879\u76EE\u5468\u62A5\u6574\u7406",
      folder: "weekly-status-report",
      description: "\u628A\u96F6\u6563\u7684\u8FDB\u5C55\u8BB0\u5F55\u6574\u7406\u6210\u9762\u5411\u7BA1\u7406\u5C42\u6216\u56E2\u961F\u7684\u7CBE\u70BC\u5468\u62A5\uFF0C\u5305\u542B\u6838\u5FC3\u6210\u679C\u3001\u963B\u585E\u9879\u4E0E\u4E0B\u5468\u8D1F\u8D23\u4EBA\u3002",
      inputs: "- \u672C\u5468\u96F6\u6563\u8FDB\u5EA6\u3001PR/\u4EFB\u52A1\u8BB0\u5F55\u6216\u804A\u5929\u6458\u5F55\u3002\n- \u53EF\u9009\uFF1A\u9605\u8BFB\u5BF9\u8C61\uFF08\u56E2\u961F\u5185\u90E8\u3001\u8001\u677F\u6216\u5916\u90E8\u5BA2\u6237\uFF09\u3002",
      steps: "1. \u6309\u4E1A\u52A1\u7ED3\u679C\u548C\u7528\u6237\u4EF7\u503C\u5F52\u7EB3\u6210\u679C\uFF0C\u907F\u514D\u7167\u6284\u6D41\u6C34\u8D26\u3002\n2. \u5217\u51FA\u4E0D\u8D85\u8FC7 3 \u6761\u4E3B\u8981\u98CE\u9669\u6216\u963B\u585E\u9879\uFF0C\u6BCF\u6761\u6CE8\u660E\u8D1F\u8D23\u4EBA\u4E0E\u9884\u8BA1\u89E3\u51B3\u65F6\u95F4\u3002\n3. \u660E\u786E\u4E0B\u5468\u91CD\u70B9\u4E8B\u9879\u4E0E\u53EF\u9A8C\u6536\u7684\u7ED3\u679C\u3002\n4. \u63A7\u5236\u7BC7\u5E45\uFF0C\u786E\u4FDD 90 \u79D2\u5185\u53EF\u626B\u8BFB\u5B8C\u6BD5\u3002",
      output: "- \u7ED3\u6784\u5316 Markdown \u5468\u62A5\uFF1A\u672C\u5468\u6838\u5FC3\u8FDB\u5C55\u3001\u98CE\u9669\u4E0E\u963B\u585E\u3001\u4E0B\u5468\u8BA1\u5212\u3002\n- \u7EDD\u4E0D\u7F16\u9020\u672A\u63D0\u4F9B\u7684\u6570\u636E\u6216\u65E5\u671F\u3002"
    },
    meeting: {
      title: "\u4F1A\u8BAE\u7EAA\u8981\u4E0E\u5F85\u529E\u62C6\u89E3",
      folder: "meeting-action-notes",
      description: "\u5C06\u539F\u59CB\u4F1A\u8BAE\u5F55\u97F3\u8F6C\u5199\u6216\u96F6\u6563\u7B14\u8BB0\u6574\u7406\u4E3A\u660E\u786E\u7ED3\u8BBA\u3001\u5F85\u51B3\u95EE\u9898\u548C\u5E26\u8D1F\u8D23\u4EBA\u7684\u884C\u52A8\u9879\u8868\u683C\u3002",
      inputs: "- \u4F1A\u8BAE\u8F6C\u5199\u6587\u672C\u3001\u8BA8\u8BBA\u8BB0\u5F55\u6216\u8981\u70B9\u7B14\u8BB0\u3002\n- \u53EF\u9009\uFF1A\u53C2\u4F1A\u4EBA\u540D\u5355\u4E0E\u5206\u5DE5\u3002",
      steps: "1. \u4E25\u683C\u533A\u5206\u300C\u5DF2\u62CD\u677F\u7ED3\u8BBA\u300D\u548C\u300C\u8BA8\u8BBA\u4E2D\u7684\u60F3\u6CD5\u300D\u3002\n2. \u628A\u6240\u6709\u627F\u8BFA\u62C6\u6210\u884C\u52A8\u9879\uFF1A\u8D1F\u8D23\u4EBA\u3001\u4E8B\u9879\u3001\u622A\u6B62\u65E5\u671F\uFF08\u672A\u63D0\u53CA\u6807\u4E3A\u5F85\u5B9A\uFF09\u3002\n3. \u5355\u72EC\u5217\u51FA\u5C1A\u65E0\u5B9A\u8BBA\u3001\u9700\u8981\u4F1A\u540E\u8DDF\u8FDB\u7684\u5F00\u653E\u95EE\u9898\u3002\n4. \u4FDD\u7559\u539F\u8BDD\u4E2D\u7684\u51C6\u786E\u6570\u5B57\u4E0E\u65F6\u95F4\u70B9\uFF0C\u4E0D\u64C5\u81EA\u8111\u8865\u3002",
      output: "- \u7ED3\u6784\u5316 Markdown\uFF1A\u4F1A\u8BAE\u80CC\u666F\u3001\u5DF2\u786E\u8BA4\u7ED3\u8BBA\u3001\u884C\u52A8\u9879\u8868\u683C\u3001\u5F85\u786E\u8BA4\u95EE\u9898\u3002"
    },
    product: {
      title: "\u4E00\u9875\u4EA7\u54C1\u9700\u6C42\u7B80\u62A5",
      folder: "product-spec-brief",
      description: "\u628A\u96F6\u6563\u529F\u80FD\u60F3\u6CD5\u6574\u7406\u4E3A\u4E00\u9875\u6E05\u6670\u7684\u4EA7\u54C1\u7B80\u62A5\uFF0C\u5305\u542B\u7528\u6237\u75DB\u70B9\u3001\u4E0D\u505A\u6E05\u5355\u3001\u4EA4\u4E92\u6D41\u7A0B\u4E0E\u9A8C\u6536\u6807\u51C6\u3002",
      inputs: "- \u529F\u80FD\u60F3\u6CD5\u3001\u7528\u6237\u53CD\u9988\u6216\u4E1A\u52A1\u76EE\u6807\u3002\n- \u76EE\u6807\u7528\u6237\u4E0E\u5DF2\u77E5\u6280\u672F/\u6392\u671F\u7EA6\u675F\u3002",
      steps: "1. \u7528 2\u20133 \u53E5\u8BDD\u8BF4\u6E05\u8981\u89E3\u51B3\u7684\u7528\u6237\u95EE\u9898\u4E0E\u8861\u91CF\u6307\u6807\u3002\n2. \u660E\u786E\u672C\u671F\u8303\u56F4\u548C\u300C\u672C\u671F\u4E0D\u505A\u300D\u6E05\u5355\uFF0C\u907F\u514D\u8303\u56F4\u8513\u5EF6\u3002\n3. \u68B3\u7406\u7AEF\u5230\u7AEF\u7528\u6237\u8DEF\u5F84\uFF0C\u8986\u76D6\u7A7A\u72B6\u6001\u4E0E\u5F02\u5E38\u63D0\u793A\u3002\n4. \u7ED9\u51FA\u9010\u6761\u53EF\u6D4B\u8BD5\u7684\u9A8C\u6536\u6807\u51C6\u3002",
      output: "- \u53EF\u76F4\u63A5\u7528\u4E8E\u7814\u53D1\u4E0E\u8BBE\u8BA1\u8BC4\u5BA1\u7684\u4E00\u9875 Markdown \u9700\u6C42\u6587\u6863\u3002"
    }
  }
};
function renderSkillMd(options) {
  const base = TEMPLATES[options.lang][options.template];
  const folder = options.name?.trim() || base.folder;
  const title = options.title?.trim() || base.title;
  const description = options.description?.trim() || base.description;
  const headings = HEADINGS[options.lang];
  const lines = [
    "---",
    `name: ${JSON.stringify(folder)}`,
    `description: ${JSON.stringify(description)}`,
    "license: Apache-2.0",
    "---",
    "",
    `# ${title}`,
    "",
    `## ${headings.inputs}`,
    "",
    base.inputs,
    "",
    `## ${headings.steps}`,
    "",
    base.steps,
    "",
    `## ${headings.output}`,
    "",
    base.output,
    ""
  ];
  return { folder, content: lines.join("\n") };
}

// src/commands/init.ts
function isTemplateId(value) {
  return TEMPLATE_IDS.includes(value);
}
function initSkill(options) {
  const rawName = options.name?.trim() || (options.targetDir ? basename2(resolve2(options.targetDir)) : void 0);
  const normalizedName = rawName ? isValidSkillName(rawName) ? rawName : safeSkillName(null, rawName) : void 0;
  const { folder, content } = renderSkillMd({
    template: options.template,
    lang: options.lang,
    name: normalizedName,
    title: options.title,
    description: options.description
  });
  const skillDir = resolve2(options.targetDir ?? folder);
  const skillMdPath = join2(skillDir, "SKILL.md");
  if (existsSync(skillMdPath) && !options.force) {
    throw new Error(`SKILL.md already exists at ${skillMdPath}. Pass --force to overwrite.`);
  }
  mkdirSync(skillDir, { recursive: true });
  writeFileSync(skillMdPath, content, "utf8");
  return {
    skillDir,
    skillMdPath,
    name: folder,
    template: options.template
  };
}

// src/commands/pack.ts
import { createHash } from "node:crypto";
import { mkdirSync as mkdirSync2, readdirSync as readdirSync2, readFileSync as readFileSync2, statSync as statSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { basename as basename3, dirname as dirname2, join as join3, relative as relative2, resolve as resolve3 } from "node:path";

// src/core/zip.ts
import { deflateRawSync } from "node:zlib";
var LOCAL_FILE_HEADER = 67324752;
var CENTRAL_DIRECTORY_HEADER = 33639248;
var END_OF_CENTRAL_DIRECTORY = 101010256;
var METHOD_STORE = 0;
var METHOD_DEFLATE = 8;
var UTF8_FLAG = 2048;
var VERSION_MADE_BY_UNIX = 788;
var VERSION_NEEDED = 20;
var MODE_FILE = 33188 << 16;
var MODE_EXECUTABLE = 33261 << 16;
var FIXED_TIME = 0;
var FIXED_DATE = 33;
var encoder2 = new TextEncoder();
var CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 3988292384 ^ c >>> 1 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();
function crc32(bytes) {
  let c = 4294967295;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
  }
  return (c ^ 4294967295) >>> 0;
}
var FOLDER_NAME = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
function isValidFolderName(name) {
  return FOLDER_NAME.test(name) && name !== "." && name !== "..";
}
function compareUtf8(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    if (d !== 0) return d;
  }
  return a.length - b.length;
}
function createDeterministicZip(rootFolder, files) {
  if (!isValidFolderName(rootFolder)) {
    throw new Error(`Invalid ZIP root folder name: "${rootFolder}".`);
  }
  const seen = /* @__PURE__ */ new Set();
  const prepared = files.map((file) => {
    const clean = file.path.replaceAll("\\", "/").replace(/^\/+/, "");
    if (!clean || clean.split("/").some((p) => !p || p === "." || p === "..")) {
      throw new Error(`Invalid ZIP entry path: "${file.path}".`);
    }
    const fullPath = `${rootFolder}/${clean}`;
    const lower = fullPath.toLowerCase();
    if (seen.has(lower)) {
      throw new Error(`Duplicate ZIP entry path: "${fullPath}".`);
    }
    seen.add(lower);
    const name = encoder2.encode(fullPath);
    const raw = file.content;
    const deflated = deflateRawSync(raw, { level: 9 });
    const useDeflate = deflated.length < raw.length;
    return {
      name,
      raw,
      data: useDeflate ? new Uint8Array(deflated.buffer, deflated.byteOffset, deflated.byteLength) : raw,
      method: useDeflate ? METHOD_DEFLATE : METHOD_STORE,
      crc: crc32(raw),
      attributes: file.executable ? MODE_EXECUTABLE : MODE_FILE
    };
  }).sort((a, b) => compareUtf8(a.name, b.name));
  let localSize = 0;
  let centralSize = 0;
  for (const entry of prepared) {
    localSize += 30 + entry.name.length + entry.data.length;
    centralSize += 46 + entry.name.length;
  }
  const totalSize = localSize + centralSize + 22;
  const output = new Uint8Array(totalSize);
  const view = new DataView(output.buffer);
  const offsets = [];
  let cursor = 0;
  for (const entry of prepared) {
    offsets.push(cursor);
    view.setUint32(cursor, LOCAL_FILE_HEADER, true);
    view.setUint16(cursor + 4, VERSION_NEEDED, true);
    view.setUint16(cursor + 6, UTF8_FLAG, true);
    view.setUint16(cursor + 8, entry.method, true);
    view.setUint16(cursor + 10, FIXED_TIME, true);
    view.setUint16(cursor + 12, FIXED_DATE, true);
    view.setUint32(cursor + 14, entry.crc, true);
    view.setUint32(cursor + 18, entry.data.length, true);
    view.setUint32(cursor + 22, entry.raw.length, true);
    view.setUint16(cursor + 26, entry.name.length, true);
    view.setUint16(cursor + 28, 0, true);
    output.set(entry.name, cursor + 30);
    output.set(entry.data, cursor + 30 + entry.name.length);
    cursor += 30 + entry.name.length + entry.data.length;
  }
  const centralOffset = cursor;
  for (let i = 0; i < prepared.length; i++) {
    const entry = prepared[i];
    view.setUint32(cursor, CENTRAL_DIRECTORY_HEADER, true);
    view.setUint16(cursor + 4, VERSION_MADE_BY_UNIX, true);
    view.setUint16(cursor + 6, VERSION_NEEDED, true);
    view.setUint16(cursor + 8, UTF8_FLAG, true);
    view.setUint16(cursor + 10, entry.method, true);
    view.setUint16(cursor + 12, FIXED_TIME, true);
    view.setUint16(cursor + 14, FIXED_DATE, true);
    view.setUint32(cursor + 16, entry.crc, true);
    view.setUint32(cursor + 20, entry.data.length, true);
    view.setUint32(cursor + 24, entry.raw.length, true);
    view.setUint16(cursor + 28, entry.name.length, true);
    view.setUint16(cursor + 30, 0, true);
    view.setUint16(cursor + 32, 0, true);
    view.setUint16(cursor + 34, 0, true);
    view.setUint16(cursor + 36, 0, true);
    view.setUint32(cursor + 38, entry.attributes, true);
    view.setUint32(cursor + 42, offsets[i], true);
    output.set(entry.name, cursor + 46);
    cursor += 46 + entry.name.length;
  }
  view.setUint32(cursor, END_OF_CENTRAL_DIRECTORY, true);
  view.setUint16(cursor + 4, 0, true);
  view.setUint16(cursor + 6, 0, true);
  view.setUint16(cursor + 8, prepared.length, true);
  view.setUint16(cursor + 10, prepared.length, true);
  view.setUint32(cursor + 12, centralSize, true);
  view.setUint32(cursor + 16, centralOffset, true);
  view.setUint16(cursor + 20, 0, true);
  return output;
}

// src/commands/pack.ts
var ARCHIVE_EXT = /\.(?:zip|tar|tgz|gz|bz2|xz|rar|7z|jar|zst)$/i;
var LOCAL_SECRET_OR_LOCK = /^(?:(?:secrets?|credentials?|service[-_]?account|settings\.local|config\.local)(?:[._-].*)?|id_(?:rsa|ed25519)|.*\.(?:key|pem|p12|pfx|log|bak|lock)|(?:package-lock|npm-shrinkwrap)\.json|pnpm-lock\.yaml|yarn\.lock)$/i;
var LOCAL_DIRS = /* @__PURE__ */ new Set([
  "node_modules",
  "__pycache__",
  "venv",
  ".venv",
  "__macosx",
  "__pypackages__"
]);
function exclusionReason(relPath) {
  const parts = relPath.split("/");
  const name = parts.at(-1) ?? "";
  if (parts.some((p) => p.startsWith("."))) return "hidden";
  if (privateFileIgnored(relPath) || parts.some((p) => LOCAL_DIRS.has(p.toLowerCase())) || LOCAL_SECRET_OR_LOCK.test(name)) {
    return "local";
  }
  if (ARCHIVE_EXT.test(name)) return "archive";
  if (!privateFileAllowed(relPath)) return "unsupported";
  return void 0;
}
async function packSkill(options) {
  const absDir = resolve3(options.skillDir);
  if (!statSync2(absDir).isDirectory()) {
    throw new Error(`Expected a skill directory, got: ${options.skillDir}`);
  }
  const included = [];
  const excluded = [];
  const collect = (dir) => {
    for (const entry of readdirSync2(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const full = join3(dir, entry.name);
      const rel = relative2(absDir, full).replaceAll("\\", "/");
      if (entry.isDirectory()) {
        if (entry.name.startsWith(".") || LOCAL_DIRS.has(entry.name.toLowerCase())) {
          excluded.push({
            path: `${rel}/`,
            reason: entry.name.startsWith(".") ? "hidden" : "local"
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
        const buf = readFileSync2(full);
        const mode = statSync2(full).mode;
        included.push({
          path: rel,
          content: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength),
          executable: (mode & 73) !== 0 && /\.(?:sh|bash|py)$/i.test(entry.name)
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
  const folderName = basename3(absDir);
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
    options.allowDomains && options.allowDomains.length > 0 ? { allowedDomains: options.allowDomains } : {}
  );
  if (scan.status === "blocked" && !options.allowUnsafe) {
    const crit = scan.findings.filter((f) => f.severity === "critical").map((f) => `[${f.rule}] ${f.file ?? "SKILL.md"}: ${f.message}`).join("\n  ");
    throw new Error(
      `Blocked by security scan (use --allow-unsafe to force):
  ${crit}`
    );
  }
  const zipBytes = createDeterministicZip(rootFolder, included);
  const sha256 = createHash("sha256").update(zipBytes).digest("hex");
  const outputPath = resolve3(options.outputPath ?? `${rootFolder}.zip`);
  mkdirSync2(dirname2(outputPath), { recursive: true });
  writeFileSync2(outputPath, zipBytes);
  const warnings = [
    ...parsed.warnings.map((w) => `[SPEC/${w.code}] ${w.message}`),
    ...scan.findings.filter((f) => f.severity === "warning").map((f) => `[${f.rule}] ${f.file ?? "SKILL.md"}${f.line ? `:${f.line}` : ""}: ${f.message}`)
  ];
  return {
    rootFolder,
    outputPath,
    sha256,
    zipBytes: zipBytes.byteLength,
    includedFiles: included.length,
    excluded,
    warnings,
    claudeIssues: parsed.rawFrontmatter ? claudeUploadIssues(parsed.rawFrontmatter) : []
  };
}

// src/cli.ts
var VERSION = true ? "0.1.0" : "0.1.0";
var HELP = `skill-kit v${VERSION} \u2014 Open-source CLI, security scanner & packager for AI Agent Skills (SKILL.md)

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
function takeValue(args, i, flag) {
  const val = args[i + 1];
  if (val === void 0 || val.startsWith("-")) {
    throw new Error(`Missing value for ${flag}`);
  }
  return [val, i + 1];
}
function splitDomains(raw) {
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}
async function runCli(argv) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
    process.stdout.write(HELP);
    return 0;
  }
  if (cmd === "-v" || cmd === "--version") {
    process.stdout.write(`${VERSION}
`);
    return 0;
  }
  if (cmd === "check") {
    let target = ".";
    let format = "text";
    let failOn = "critical";
    let outputFile;
    const allowDomains = [];
    let positionalSeen = false;
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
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
    const rendered = format === "json" ? JSON.stringify(summary, null, 2) : format === "sarif" ? JSON.stringify(formatCheckSarif(summary, VERSION), null, 2) : formatCheckText(summary);
    if (outputFile) {
      const absOut = resolve4(outputFile);
      mkdirSync3(dirname3(absOut), { recursive: true });
      writeFileSync3(absOut, `${rendered}
`, "utf8");
      if (format !== "text") {
        process.stdout.write(`${formatCheckText(summary)}
`);
      }
      process.stdout.write(`Wrote ${format.toUpperCase()} report to ${absOut}
`);
    } else {
      process.stdout.write(`${rendered}
`);
    }
    return shouldFail(summary, failOn) ? 1 : 0;
  }
  if (cmd === "init") {
    let targetDir;
    let template = "weekly";
    let lang = "en";
    let name;
    let title;
    let description;
    let force = false;
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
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
    process.stdout.write(`Created ${result.skillMdPath} (template: ${result.template}, name: ${result.name})
`);
    process.stdout.write(`Next: skill-kit check "${result.skillDir}"
`);
    return 0;
  }
  if (cmd === "pack") {
    let skillDir;
    let outputPath;
    let allowUnsafe = false;
    const allowDomains = [];
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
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
    process.stdout.write(`Packed "${res.rootFolder}" -> ${res.outputPath}
`);
    process.stdout.write(`  Files included: ${res.includedFiles}
`);
    process.stdout.write(`  Archive size:   ${res.zipBytes.toLocaleString("en-US")} bytes
`);
    process.stdout.write(`  SHA-256:        ${res.sha256}
`);
    if (res.excluded.length > 0) {
      process.stdout.write(
        `  Excluded (${res.excluded.length}): ${res.excluded.map((e) => `${e.path} (${e.reason})`).join(", ")}
`
      );
    }
    for (const w of res.warnings) {
      process.stdout.write(`  WARN  ${w}
`);
    }
    return 0;
  }
  if (cmd === "agents") {
    let region;
    let os = "macos";
    let asJson = false;
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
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
      process.stdout.write(`${JSON.stringify(agents, null, 2)}
`);
    } else {
      process.stdout.write(`${formatAgentsTable(agents, os)}
`);
    }
    return 0;
  }
  throw new Error(`Unknown command "${cmd}". Run \`skill-kit --help\` for usage.`);
}
var isDirectRun = process.argv[1] && (process.argv[1].endsWith("cli.mjs") || process.argv[1].endsWith("cli.ts"));
if (isDirectRun) {
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  }).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${message}
`);
    process.exitCode = 2;
  });
}
export {
  runCli
};
