<div align="center">

# 🛠️ Skilland Skill Kit (`skill-kit`)

**开源的 AI Agent Skill（`SKILL.md`）命令行体检、安全扫描、干净打包工具箱与 GitHub Action。**

校验 `SKILL.md` 规范 · 扫描隐藏提示词注入与外联泄密 · 一键打干净可复现 ZIP · 内置 17 款中外主流 Agent 路径表

[![License](https://img.shields.io/badge/License-Apache--2.0-0f766e?style=flat-square)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%E2%89%A520-334155?style=flat-square)](https://nodejs.org)
[![SARIF 2.1.0](https://img.shields.io/badge/Output-SARIF%202.1.0%20%7C%20JSON%20%7C%20Text-2563eb?style=flat-square)](#-github-action)
[![在线免安装版](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E5%85%8D%E5%AE%89%E8%A3%85%E7%89%88-skilland.app%2Ftools-0d9488?style=flat-square)](https://skilland.app/zh/tools?utm_source=github&utm_medium=skill_kit_readme_zh)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [浏览器离线免安装版](https://skilland.app/zh/tools?utm_source=github&utm_medium=skill_kit_readme_zh) · [36 款开源非编程创意 Skill](https://github.com/skillandhq/creative-skills)

</div>

---

## 为什么要做 `skill-kit`？

现在越来越多人在用 **Claude Code、Codex、Cursor、Gemini CLI、OpenClaw、WorkBuddy、DeepSeek Harness** 安装第三方 `SKILL.md`，但大多数 Skill 仓库缺少自动化体检：

1. **安全盲区**：装第三方 Skill 怕踩雷——隐藏 HTML 注释/零宽字符提示词注入、`curl | bash` 远端执行、脚本静默读 `.env` / 浏览器登录态或外联泄密。
2. **规范与打包踩坑**：YAML 头信息写错、文件夹名不匹配、不小心把 `.env` / `secrets.json` / `Thumbs.db` / `node_modules` 打进 ZIP，或者描述超长导致 Claude 网页版拒绝上传。
3. **多 Agent 目录碎片化**：中外 17 款主流 Agent 各自读取不同的用户级/项目级 Skill 目录，查起来很麻烦。

`skill-kit` 把 Skilland 官网的三大工具与静态扫描引擎按 **Apache-2.0** 完整开源，**100% 本地离线运行、零 API Key**，同时支持 CLI、GitHub Action 和浏览器免安装版。

---

## 不想装命令行？直接用浏览器 100% 离线版

以下工具全部在你的浏览器本地计算，**文件绝不上传服务器**：

| 在线工具 | 核心能力 | 立即打开 |
| --- | --- | --- |
| **Skill 校验与安全扫描器** | 检查 `SKILL.md` 规范、Claude 上传限制、安全风险与能力清单 | [skilland.app/zh/tools/skill-validator](https://skilland.app/zh/tools/skill-validator?utm_source=github&utm_medium=skill_kit_readme_zh) |
| **Skill 生成器** | 可视化填表生成合规 `SKILL.md`，内置常用模板并实时校验 | [skilland.app/zh/tools/skill-generator](https://skilland.app/zh/tools/skill-generator?utm_source=github&utm_medium=skill_kit_readme_zh) |
| **Skill 打包器** | 拖入文件夹自动剔除密钥和系统垃圾文件，导出确定性 ZIP | [skilland.app/zh/tools/skill-packager](https://skilland.app/zh/tools/skill-packager?utm_source=github&utm_medium=skill_kit_readme_zh) |
| **支持的 Agent 速查表** | 中外 17 款主流 Agent 的安装路径与分步指南 | [skilland.app/zh/agents](https://skilland.app/zh/agents?utm_source=github&utm_medium=skill_kit_readme_zh) |

---

## 快速上手（CLI）

只需 Node.js ≥ 20，一行 `npx` 直接运行：

```bash
# 1. 对单个 Skill 文件夹或整个多 Skill 仓库做规范校验 + 安全扫描
npx github:skillandhq/skill-kit check ./skills

# 2. 从内置模板一键生成合规 SKILL.md（支持 blank | weekly | meeting | product，支持 --lang zh）
npx github:skillandhq/skill-kit init ./weekly-status-report --template weekly --lang zh

# 3. 自动剔除敏感/垃圾文件、先过安全扫描，再打成确定性标准 ZIP 并输出 SHA-256
npx github:skillandhq/skill-kit pack ./weekly-status-report -o weekly-status-report.zip

# 4. 查看中外 17 款主流 Agent 已核实的 Skill 安装路径
npx github:skillandhq/skill-kit agents --os windows
```

也可以直接 clone 后用预编译单文件运行（无需 `npm install`）：

```bash
git clone https://github.com/skillandhq/skill-kit.git
node skill-kit/dist/cli.mjs check ./path/to/skill
```

---

## GitHub Action（6 行接入 PR 自动体检）

把下面 6 行放进 `.github/workflows/skill-check.yml`，每次提交和 PR 自动扫描全部 Skill，约 150ms 跑完，并在 **Job Summary** 里生成清晰的 Markdown 能力与风险汇总表：

```yaml
name: Skill Lint & Security Scan

on: [push, pull_request]

jobs:
  skill-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: skillandhq/skill-kit@v1
        with:
          path: skills
          fail-on: critical # critical | warning | none
```

### 接入 GitHub Code Scanning（SARIF 2.1.0）

```yaml
      - uses: skillandhq/skill-kit@v1
        id: scan
        with:
          path: skills
          fail-on: none
          sarif-file: skill-kit.sarif

      - uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: ${{ steps.scan.outputs.sarif-file }}
```

### 给你的 Skill 仓库加上体检徽章

```markdown
[![Checked by Skilland](https://img.shields.io/badge/SKILL.md-Checked%20by%20Skilland-0f766e?style=flat-square)](https://skilland.app/zh/tools/skill-validator)
```

[![Checked by Skilland](https://img.shields.io/badge/SKILL.md-Checked%20by%20Skilland-0f766e?style=flat-square)](https://skilland.app/zh/tools/skill-validator)

---

## 内置检测与打包能力一览

- **高危拦截（`S-H1`–`S-H8`）**：远端下载执行（`curl | bash`、Python `exec(urlopen(...))`）、解码执行、凭据外传、反弹 Shell、可执行二进制与嵌套压缩包、`SKILL.md` 内联 Shell 执行（`` !`cmd` ``）、黑名单哈希、超限包体积。
- **风险提醒（`S-M1`–`S-M9`）**：运行时拉取远端指令、提示词注入特征、隐藏 HTML 注释与零宽字符、持久化自启修改、大范围破坏性删除、非白名单外联域名、混淆/压缩代码、超过 1MB 的文本文件、官方安装器调用。
- **能力清单（`CAPS`）**：自动汇总脚本运行时、外联域名、读取的环境变量/API Key、浏览器敏感路径、Agent 配置改动等，每条都带准确文件和行号证据。
- **规范与上传检查（`SPEC` / `CLAUDE`）**：YAML 头信息校验、文件夹名一致性、保留词检测、Claude 网页/桌面端 200 字符描述上限提醒。
- **安全确定性打包（`pack`）**：自动忽略 `.git`、`.env`、`secrets*`、`*.key`/`*.pem`、`node_modules`、`__pycache__`、`Thumbs.db`、`.DS_Store` 和锁文件，输出逐字节可复现的 ZIP 与 SHA-256。

---

## Skilland 出品的更多开源项目

- 🎨 **[skillandhq/creative-skills](https://github.com/skillandhq/creative-skills)** — 36 款 Apache-2.0 非编程创意 Skill，纯本地直出可编辑 PPTX、1080p 发布片、App Store 截图、商业海报与社媒图文（免登录、零 API Key）。
- 🌐 **[skilland.app](https://skilland.app/zh?utm_source=github&utm_medium=skill_kit_readme_zh)** — 自动安全扫描的免费开源 Skill 目录、浏览器离线工具箱以及 700+ 款 Skilland 原创精品。

---

## 开源协议

[Apache-2.0](./LICENSE) © Skilland
