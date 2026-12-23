import type { AgentDefinition, AgentSkillDirectory } from "./types";

function directories(user: string[], project: string[]): AgentSkillDirectory[] {
  return [
    ...user.map((path) => ({ scope: "user" as const, os: "any" as const, path })),
    ...project.map((path) => ({ scope: "project" as const, os: "any" as const, path })),
  ];
}

/**
 * Official directory and install metadata for supported AI coding and workspace agents.
 *
 * Sources (verified from official documentation): the `skills` CLI agent table
 * (https://github.com/vercel-labs/skills/blob/main/docs/agents.md) for agent ids and the folders
 * the CLI installs into, which stay first in each scope so every install method uses the same one;
 * each agent's own docs (`docsUrl`) for the other folders it reads, such as `~/.agents/skills` for
 * Gemini CLI, OpenClaw and OpenCode; the DeepSeek Harness skills doc for `dsh`, WorkBuddy's
 * official skills-market doc, and Claude's help center for uploads in Claude on the web and
 * desktop. Antigravity's folders and the Gemini CLI note follow Google's Antigravity docs (agent
 * skills, customization discovery and the Gemini CLI migration guide).
 *
 * A folder's priority is its position in `skillDirectories` (the first path in each scope is the default install target).
 */
export const AGENT_REGISTRY: readonly AgentDefinition[] = [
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
      zh: "Claude Code 只读取 .claude/skills，不读取通用的 .agents/skills 目录。",
      ja: "Claude Code が読み込むのは .claude/skills だけで、共通の .agents/skills フォルダーは読み込みません。",
      ko: "Claude Code는 .claude/skills만 읽고, 공용 .agents/skills 폴더는 읽지 않습니다.",
    },
  },
  {
    id: "claude-app",
    name: {
      en: "Claude (web & desktop)",
      zh: "Claude（网页 / 桌面版）",
      ja: "Claude（Web 版・デスクトップ版）",
      ko: "Claude(웹·데스크톱)",
    },
    vendor: "Anthropic",
    region: "global",
    skillDirectories: [],
    installMethods: ["zip-upload"],
    skillsCliAgentId: null,
    docsUrl: "https://support.claude.com/en/articles/12512180-use-skills-in-claude",
    verified: true,
    notes: {
      en: "Upload the ZIP in Customize › Skills › “+” › Create skill › Upload a skill. Skills need Create and edit files (Code execution and file creation in older settings) turned on in Settings › Capabilities. Claude only accepts a ZIP whose top level is the skill's folder, named like the skill.",
      zh: "在 Customize › Skills 里点「+」›「Create skill」›「Upload a skill」上传 ZIP。需要先在 Settings › Capabilities 里打开「Create and edit files」（旧版设置里叫「Code execution and file creation」）。Claude 只接受最上层是 skill 文件夹、且文件夹名和 skill 名称一致的 ZIP。",
      ja: "ZIP は Customize › Skills の「+」›「Create skill」›「Upload a skill」からアップロードします。スキルを使うには、Settings › Capabilities で「Create and edit files」（以前の設定では「Code execution and file creation」）をオンにしておく必要があります。Claude が受け付けるのは、最上位がスキルのフォルダーで、フォルダー名がスキル名と同じ ZIP だけです。",
      ko: "ZIP은 Customize › Skills에서 “+” › “Create skill” › “Upload a skill”로 업로드합니다. 스킬을 쓰려면 Settings › Capabilities에서 “Create and edit files”(이전 설정에서는 “Code execution and file creation”)를 켜 두어야 합니다. Claude는 최상위에 스킬 폴더가 있고 폴더 이름이 스킬 이름과 같은 ZIP만 받습니다.",
    },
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
      "mcp",
    ],
    skillsCliAgentId: "codex",
    docsUrl: "https://learn.chatgpt.com/docs/build-skills",
    verified: true,
    notes: {
      en: "Applies to the Codex CLI, IDE extension and ChatGPT desktop app. ChatGPT on the web only gets skills through plugins.",
      zh: "适用于 Codex 命令行、IDE 插件和 ChatGPT 桌面版。网页版 ChatGPT 只能通过插件使用 skill。",
      ja: "Codex CLI、IDE 拡張機能、ChatGPT デスクトップアプリが対象です。Web 版の ChatGPT では、スキルはプラグイン経由でしか使えません。",
      ko: "Codex CLI, IDE 확장 프로그램, ChatGPT 데스크톱 앱에 해당합니다. 웹 버전 ChatGPT에서는 플러그인을 통해서만 스킬을 쓸 수 있습니다.",
    },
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
      [".agents/skills", ".cursor/skills"],
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "plugin-marketplace", "mcp"],
    skillsCliAgentId: "cursor",
    docsUrl: "https://docs.grok.com/build/agents-window/skills",
    verified: true,
    notes: {
      en: "The folders and steps here are for the Grok Build desktop app (formerly Cursor); the terminal app (grok) reads ~/.grok/skills and ~/.agents/skills instead. Only ~/.cursor/skills can be synced to Grok Build's Cloud Agents, and only after you turn on Sync Skills for Cloud Agents in Settings › Agents.",
      zh: "这里的目录和步骤适用于 Grok Build 桌面版（原 Cursor）；终端版（grok 命令）读取的是 ~/.grok/skills 和 ~/.agents/skills。只有 ~/.cursor/skills 能同步到 Grok Build 的云端 Agent，而且要先在 Settings › Agents 里打开「Sync Skills for Cloud Agents」。",
      ja: "ここで紹介するフォルダーと手順は Grok Build のデスクトップアプリ（旧 Cursor）向けです。ターミナル版（grok コマンド）は ~/.grok/skills と ~/.agents/skills を読み込みます。Grok Build の Cloud Agents に同期できるのは ~/.cursor/skills だけです。同期するには、先に Settings › Agents で「Sync Skills for Cloud Agents」をオンにします。",
      ko: "여기 나온 폴더와 방법은 Grok Build 데스크톱 앱(이전 이름 Cursor) 기준입니다. 터미널 앱(grok 명령)은 ~/.grok/skills와 ~/.agents/skills를 읽습니다. Grok Build의 Cloud Agents에 동기화할 수 있는 것은 ~/.cursor/skills뿐이며, 먼저 Settings › Agents에서 “Sync Skills for Cloud Agents”를 켜야 합니다.",
    },
  },
  {
    id: "workbuddy",
    name: { en: "WorkBuddy", zh: "WorkBuddy", ja: "WorkBuddy", ko: "WorkBuddy" },
    vendor: "Tencent",
    region: "cn",
    skillDirectories: directories(["~/.workbuddy/skills"], [".workbuddy/skills"]),
    installMethods: ["zip-upload", "install-prompt", "manual-copy", "mcp"],
    skillsCliAgentId: null,
    docsUrl:
      "https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market",
    verified: false,
    notes: {
      en: "The official docs describe the in-app skill market, installing by chat and Add skill > Upload skill. The folder paths come from community tutorials and still need testing.",
      zh: "官方文档介绍了技能市场、对话安装和「添加技能 > 上传技能」。目录路径来自社区教程，尚待实测。",
      ja: "公式ドキュメントでは、アプリ内のスキルマーケット、チャットでのインストール、「Add skill > Upload skill」が紹介されています。フォルダーのパスはコミュニティのチュートリアルによるもので、まだ検証されていません。",
      ko: "공식 문서에는 앱 안의 스킬 마켓, 채팅으로 설치하기, “Add skill > Upload skill”이 나와 있습니다. 폴더 경로는 커뮤니티 튜토리얼에서 가져온 것이라 아직 검증되지 않았습니다.",
    },
  },
  {
    id: "deepseek-harness",
    name: {
      en: "DeepSeek Harness",
      zh: "DeepSeek Harness",
      ja: "DeepSeek Harness",
      ko: "DeepSeek Harness",
    },
    vendor: "DeepSeek",
    region: "cn",
    skillDirectories: directories(
      ["~/.dsh/skills", "~/.agents/skills"],
      [".dsh/skills", ".agents/skills"],
    ),
    installMethods: ["manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: null,
    docsUrl:
      "https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md",
    verified: true,
    notes: {
      en: "Developer preview with breaking changes expected. The user folder follows $DSH_HOME (default ~/.dsh); single-file <name>.md skills also work.",
      zh: "开发者预览版，接口可能变动。用户级目录跟随 $DSH_HOME（默认 ~/.dsh）；也支持单文件 <name>.md 形式的 skill。",
      ja: "開発者プレビュー版のため、互換性のない変更が入る可能性があります。ユーザーフォルダーは $DSH_HOME（既定は ~/.dsh）に従います。1 ファイルだけの <name>.md 形式のスキルも使えます。",
      ko: "개발자 프리뷰 버전이라 호환되지 않는 변경이 있을 수 있습니다. 사용자 폴더는 $DSH_HOME(기본값 ~/.dsh)을 따르며, 파일 하나로 된 <name>.md 형식의 스킬도 쓸 수 있습니다.",
    },
  },
  {
    id: "github-copilot",
    name: {
      en: "GitHub Copilot (VS Code)",
      zh: "GitHub Copilot（VS Code）",
      ja: "GitHub Copilot（VS Code）",
      ko: "GitHub Copilot(VS Code)",
    },
    vendor: "GitHub",
    region: "global",
    skillDirectories: directories(
      ["~/.copilot/skills", "~/.agents/skills"],
      [".agents/skills", ".github/skills"],
    ),
    installMethods: [
      "skills-cli",
      "manual-copy",
      "install-prompt",
      "plugin-marketplace",
      "deeplink",
      "mcp",
    ],
    skillsCliAgentId: "github-copilot",
    docsUrl: "https://docs.github.com/en/copilot/concepts/agents/about-agent-skills",
    verified: true,
  },
  {
    id: "gemini-cli",
    name: { en: "Gemini CLI", zh: "Gemini CLI", ja: "Gemini CLI", ko: "Gemini CLI" },
    vendor: "Google",
    region: "global",
    skillDirectories: directories(
      ["~/.gemini/skills", "~/.agents/skills"],
      [".agents/skills", ".gemini/skills"],
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "gemini-cli",
    docsUrl: "https://geminicli.com/docs/cli/skills/",
    verified: true,
    notes: {
      en: "Free accounts and Google AI Pro and Ultra plans moved to Antigravity CLI on June 18, 2026. It also reads ~/.gemini/skills and .agents/skills, so skills you install for Gemini CLI work there too.",
      zh: "免费账号和 Google AI Pro、Ultra 套餐已于 2026 年 6 月 18 日改用 Antigravity CLI。它同样读取 ~/.gemini/skills 和 .agents/skills，所以为 Gemini CLI 安装的 skill 在它那里也能用。",
      ja: "無料アカウントと Google AI Pro・Ultra プランは、2026年6月18日に Antigravity CLI へ移行しました。Antigravity CLI も ~/.gemini/skills と .agents/skills を読み込むため、Gemini CLI 用にインストールしたスキルはそのまま使えます。",
      ko: "무료 계정과 Google AI Pro·Ultra 요금제는 2026년 6월 18일에 Antigravity CLI로 옮겨졌습니다. Antigravity CLI도 ~/.gemini/skills와 .agents/skills를 읽으므로, Gemini CLI용으로 설치한 스킬을 그대로 쓸 수 있습니다.",
    },
  },
  {
    id: "openclaw",
    name: { en: "OpenClaw", zh: "OpenClaw", ja: "OpenClaw", ko: "OpenClaw" },
    vendor: "OpenClaw",
    region: "global",
    skillDirectories: directories(
      ["~/.openclaw/skills", "~/.agents/skills"],
      ["skills", ".agents/skills"],
    ),
    installMethods: ["skills-cli", "manual-copy", "install-prompt"],
    skillsCliAgentId: "openclaw",
    docsUrl: "https://docs.openclaw.ai/tools/skills",
    verified: true,
    notes: {
      en: "Project skills live in the workspace's skills/ folder, which wins over its .agents/skills when both have a skill with the same name. The user folder follows $OPENCLAW_STATE_DIR (default ~/.openclaw); if you change it, OpenClaw also stops reading ~/.agents/skills.",
      zh: "项目级 skill 放在工作区的 skills/ 目录中；它和工作区的 .agents/skills 有同名 skill 时，以 skills/ 为准。用户级目录跟随 $OPENCLAW_STATE_DIR（默认 ~/.openclaw）；改了它之后，OpenClaw 也不再读取 ~/.agents/skills。",
      ja: "プロジェクトのスキルはワークスペースの skills/ フォルダーに置きます。ワークスペースの .agents/skills に同じ名前のスキルがある場合は、skills/ が優先されます。ユーザーフォルダーは $OPENCLAW_STATE_DIR（既定は ~/.openclaw）に従います。これを変更すると、OpenClaw は ~/.agents/skills も読み込まなくなります。",
      ko: "프로젝트 스킬은 워크스페이스의 skills/ 폴더에 둡니다. 워크스페이스의 .agents/skills에 같은 이름의 스킬이 있으면 skills/가 우선합니다. 사용자 폴더는 $OPENCLAW_STATE_DIR(기본값 ~/.openclaw)을 따르며, 이 값을 바꾸면 OpenClaw는 ~/.agents/skills도 읽지 않습니다.",
    },
  },
  {
    id: "opencode",
    name: { en: "OpenCode", zh: "OpenCode", ja: "OpenCode", ko: "OpenCode" },
    vendor: "OpenCode",
    region: "global",
    skillDirectories: [
      ...directories(
        ["~/.config/opencode/skills", "~/.agents/skills"],
        [".agents/skills", ".opencode/skills"],
      ),
      ...directories(["~/.claude/skills"], [".claude/skills"]),
    ],
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "opencode",
    docsUrl: "https://opencode.ai/docs/skills",
    verified: true,
    notes: {
      en: "OpenCode's own project folder is .opencode/skills. Project installs go to .agents/skills, the folder the skills CLI uses, which OpenCode reads as well.",
      zh: "OpenCode 自己的项目级目录是 .opencode/skills。项目级安装会放进 .agents/skills，也就是 skills 命令行使用的目录，OpenCode 同样会读取。",
      ja: "OpenCode 独自のプロジェクトフォルダーは .opencode/skills です。プロジェクト単位でインストールすると、skills CLI が使う .agents/skills に入ります。OpenCode はこのフォルダーも読み込みます。",
      ko: "OpenCode 자체의 프로젝트 폴더는 .opencode/skills입니다. 프로젝트 단위로 설치하면 skills CLI가 쓰는 .agents/skills 폴더에 들어가며, OpenCode는 이 폴더도 읽습니다.",
    },
  },
  {
    id: "trae",
    name: { en: "TRAE", zh: "TRAE 国际版", ja: "TRAE", ko: "TRAE" },
    vendor: "ByteDance",
    region: "global",
    skillDirectories: directories(["~/.trae/skills"], [".trae/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "trae",
    docsUrl: "https://docs.trae.ai/ide/skills",
    verified: true,
    notes: {
      en: "Importing a SKILL.md or ZIP in Settings › Skills & Commands creates only the SKILL.md of a project skill, without its scripts and other files; the methods here install the whole folder.",
      zh: "在「设置 > 技能与命令」里导入 SKILL.md 或 ZIP，项目级 skill 只会生成 SKILL.md，不带脚本等文件；这里的安装方式会装好整个文件夹。",
      ja: "Settings › Skills & Commands で SKILL.md や ZIP をインポートすると、プロジェクトのスキルには SKILL.md だけが作られ、スクリプトなどのファイルは含まれません。ここで紹介する方法なら、フォルダー全体をインストールできます。",
      ko: "Settings › Skills & Commands에서 SKILL.md나 ZIP을 가져오면 프로젝트 스킬에는 SKILL.md만 만들어지고 스크립트 등 다른 파일은 빠집니다. 여기 나온 방법으로는 폴더 전체가 설치됩니다.",
    },
  },
  {
    id: "trae-cn",
    name: { en: "TRAE CN", zh: "TRAE 中国版", ja: "TRAE CN", ko: "TRAE CN" },
    vendor: "ByteDance",
    region: "cn",
    skillDirectories: directories(["~/.trae-cn/skills"], [".trae/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "trae-cn",
    docsUrl: "https://docs.trae.cn/ide_skills",
    verified: true,
    notes: {
      en: "TRAE CN loads project skills only from trusted folders. Importing a SKILL.md or ZIP in Settings › Skills & Commands creates only the SKILL.md of a project skill, without its scripts and other files; the methods here install the whole folder.",
      zh: "TRAE 中国版只加载可信目录里的项目级 skill。在「设置 > 技能与命令」里导入 SKILL.md 或 ZIP，项目级 skill 只会生成 SKILL.md，不带脚本等文件；这里的安装方式会装好整个文件夹。",
      ja: "TRAE CN が読み込むのは、信頼済みフォルダーにあるプロジェクトのスキルだけです。Settings › Skills & Commands で SKILL.md や ZIP をインポートすると、プロジェクトのスキルには SKILL.md だけが作られ、スクリプトなどのファイルは含まれません。ここで紹介する方法なら、フォルダー全体をインストールできます。",
      ko: "TRAE CN은 신뢰할 수 있는 폴더에 있는 프로젝트 스킬만 불러옵니다. Settings › Skills & Commands에서 SKILL.md나 ZIP을 가져오면 프로젝트 스킬에는 SKILL.md만 만들어지고 스크립트 등 다른 파일은 빠집니다. 여기 나온 방법으로는 폴더 전체가 설치됩니다.",
    },
  },
  {
    id: "qoder",
    name: { en: "Qoder", zh: "Qoder 国际版", ja: "Qoder", ko: "Qoder" },
    vendor: "Alibaba",
    region: "global",
    skillDirectories: directories(["~/.qoder/skills"], [".qoder/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "qoder",
    docsUrl: "https://docs.qoder.com/cli/Skills",
    verified: true,
  },
  {
    id: "qoder-cn",
    name: { en: "Qoder CN", zh: "Qoder 中国版", ja: "Qoder CN", ko: "Qoder CN" },
    vendor: "Alibaba",
    region: "cn",
    skillDirectories: directories(["~/.qoder-cn/skills"], [".qoder/skills"]),
    installMethods: ["skills-cli", "manual-copy", "install-prompt", "mcp"],
    skillsCliAgentId: "qoder-cn",
    docsUrl: "https://docs.qoder.com/cli/Skills",
    verified: true,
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
    verified: true,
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
    verified: true,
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
      zh: "Antigravity CLI 还会读取 ~/.gemini/skills（Gemini CLI 的目录）和 ~/.gemini/antigravity-cli/skills，Antigravity App 不读取这两个目录。在 CLI 里，这两个目录中的 skill 会覆盖 ~/.gemini/config/skills 里的同名 skill。",
      ja: "Antigravity CLI は ~/.gemini/skills（Gemini CLI のフォルダー）と ~/.gemini/antigravity-cli/skills も読み込みますが、Antigravity App はこの 2 つを読み込みません。CLI では、どちらかにあるスキルが ~/.gemini/config/skills にある同じ名前のスキルより優先されます。",
      ko: "Antigravity CLI는 ~/.gemini/skills(Gemini CLI의 폴더)와 ~/.gemini/antigravity-cli/skills도 읽지만, Antigravity App은 이 두 폴더를 읽지 않습니다. CLI에서는 두 폴더 중 한 곳에 있는 스킬이 ~/.gemini/config/skills에 있는 같은 이름의 스킬보다 우선합니다.",
    },
  },
];

/**
 * "Other agent" in the install panel, for agents that are not in the registry. It is not stored in
 * the database. Without an agent id the skills CLI asks which agents to install into; the other
 * methods use the cross-agent .agents/skills folders.
 */
export const OTHER_AGENT: AgentDefinition = {
  id: "other",
  name: { en: "Other agent", zh: "其他 Agent", ja: "その他のエージェント", ko: "기타 에이전트" },
  vendor: "",
  region: "global",
  skillDirectories: directories(["~/.agents/skills"], [".agents/skills"]),
  installMethods: ["skills-cli", "manual-copy", "zip-upload", "install-prompt"],
  skillsCliAgentId: null,
  docsUrl: "https://agentskills.io/client-implementation/adding-skills-support",
  verified: false,
  notes: {
    en: "For agents that are not listed. The skills CLI asks which of your agents to install into; the other methods use the shared .agents/skills folder, which many agents read.",
    zh: "适用于未列出的 Agent。skills 命令行会让你选择要安装到哪些 Agent；其他方式使用很多 Agent 都会读取的通用目录 .agents/skills。",
    ja: "一覧にないエージェント向けです。skills CLI はどのエージェントにインストールするかを尋ねます。ほかの方法では、多くのエージェントが読み込む共通フォルダー .agents/skills を使います。",
    ko: "목록에 없는 에이전트용입니다. skills CLI는 어느 에이전트에 설치할지 묻고, 다른 방법은 많은 에이전트가 읽는 공용 폴더 .agents/skills를 사용합니다.",
  },
};

export function getAgentDefinition(id: string): AgentDefinition | undefined {
  return AGENT_REGISTRY.find((agent) => agent.id === id);
}
