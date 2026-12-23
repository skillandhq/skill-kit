export const TEMPLATE_IDS = ["blank", "weekly", "meeting", "product"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface SkillTemplate {
  title: string;
  folder: string;
  description: string;
  inputs: string;
  steps: string;
  output: string;
}

const HEADINGS = {
  en: { inputs: "Inputs", steps: "Steps", output: "Output format" },
  zh: { inputs: "输入材料", steps: "执行步骤", output: "输出格式" },
} as const;

const TEMPLATES: Record<"en" | "zh", Record<TemplateId, SkillTemplate>> = {
  en: {
    blank: {
      title: "My Skill",
      folder: "my-skill",
      description: "Describe when the agent should trigger this skill and what deliverable it produces.",
      inputs: "- Required files, links, or structured facts from the user.",
      steps: "1. Validate required inputs and ask clarifying questions if key facts are missing.\n2. Process the material deterministically following the rules below.\n3. Verify the final output before delivering.",
      output: "- State exact file names, format, and quality checklist.",
    },
    weekly: {
      title: "Weekly Status Report",
      folder: "weekly-status-report",
      description:
        "Turn rough project notes into a concise executive weekly status report with outcomes, blockers, and next-week owners.",
      inputs: "- Raw team updates, merged PRs, or bullet notes from the past week.\n- Optional target audience (engineering leadership, stakeholders, or client).",
      steps:
        "1. Group completed work by business or user outcome instead of raw ticket IDs.\n2. Highlight at most 3 risks or blockers, each with an explicit owner and target date.\n3. List next-week priorities with measurable completion criteria.\n4. Keep total length concise enough to scan in under 90 seconds.",
      output:
        "- Markdown summary with sections: Highlights, Risks & Blockers, and Next Week.\n- No invented metrics or unverified dates.",
    },
    meeting: {
      title: "Meeting Notes & Action Items",
      folder: "meeting-action-notes",
      description:
        "Convert raw meeting transcripts or rough notes into structured decisions, open questions, and assigned action items.",
      inputs: "- Transcript, chat log, or bullet-point notes from the meeting.\n- Participant names and roles if available.",
      steps:
        "1. Extract confirmed decisions separately from tentative ideas.\n2. Convert every commitment into an action item with Owner, Task, and Due Date (mark TBC if unspecified).\n3. List unresolved questions that need follow-up.\n4. Quote exact figures and deadlines without embellishing.",
      output:
        "- Structured Markdown document: Context, Decisions, Action Items table, and Open Questions.",
    },
    product: {
      title: "Product Spec Brief",
      folder: "product-spec-brief",
      description:
        "Turn a rough feature idea into a crisp one-page product brief with problem statement, non-goals, user flow, and acceptance criteria.",
      inputs: "- Feature idea, customer feedback, or problem statement.\n- Target users and any technical or schedule constraints.",
      steps:
        "1. State the user problem and measurable success metric in 2–3 sentences.\n2. Define explicit scope and non-goals to prevent scope creep.\n3. Walk through the end-to-end user flow including empty and error states.\n4. Write testable acceptance criteria.",
      output:
        "- One-page Markdown PRD ready for engineering and design review.",
    },
  },
  zh: {
    blank: {
      title: "我的 Skill",
      folder: "my-skill",
      description: "说明 Agent 在什么场景下触发此 Skill，以及最终交付什么成品。",
      inputs: "- 用户需要提供的文件、素材或关键事实。",
      steps: "1. 检查必填输入，如缺关键信息先一次性追问确认。\n2. 按下方规范完成处理。\n3. 交付前做完整性与质量自检。",
      output: "- 写明输出文件名、格式与验收标准。",
    },
    weekly: {
      title: "项目周报整理",
      folder: "weekly-status-report",
      description: "把零散的进展记录整理成面向管理层或团队的精炼周报，包含核心成果、阻塞项与下周负责人。",
      inputs: "- 本周零散进度、PR/任务记录或聊天摘录。\n- 可选：阅读对象（团队内部、老板或外部客户）。",
      steps:
        "1. 按业务结果和用户价值归纳成果，避免照抄流水账。\n2. 列出不超过 3 条主要风险或阻塞项，每条注明负责人与预计解决时间。\n3. 明确下周重点事项与可验收的结果。\n4. 控制篇幅，确保 90 秒内可扫读完毕。",
      output: "- 结构化 Markdown 周报：本周核心进展、风险与阻塞、下周计划。\n- 绝不编造未提供的数据或日期。",
    },
    meeting: {
      title: "会议纪要与待办拆解",
      folder: "meeting-action-notes",
      description: "将原始会议录音转写或零散笔记整理为明确结论、待决问题和带负责人的行动项表格。",
      inputs: "- 会议转写文本、讨论记录或要点笔记。\n- 可选：参会人名单与分工。",
      steps:
        "1. 严格区分「已拍板结论」和「讨论中的想法」。\n2. 把所有承诺拆成行动项：负责人、事项、截止日期（未提及标为待定）。\n3. 单独列出尚无定论、需要会后跟进的开放问题。\n4. 保留原话中的准确数字与时间点，不擅自脑补。",
      output: "- 结构化 Markdown：会议背景、已确认结论、行动项表格、待确认问题。",
    },
    product: {
      title: "一页产品需求简报",
      folder: "product-spec-brief",
      description: "把零散功能想法整理为一页清晰的产品简报，包含用户痛点、不做清单、交互流程与验收标准。",
      inputs: "- 功能想法、用户反馈或业务目标。\n- 目标用户与已知技术/排期约束。",
      steps:
        "1. 用 2–3 句话说清要解决的用户问题与衡量指标。\n2. 明确本期范围和「本期不做」清单，避免范围蔓延。\n3. 梳理端到端用户路径，覆盖空状态与异常提示。\n4. 给出逐条可测试的验收标准。",
      output: "- 可直接用于研发与设计评审的一页 Markdown 需求文档。",
    },
  },
};

export function renderSkillMd(options: {
  template: TemplateId;
  lang: "en" | "zh";
  name?: string;
  title?: string;
  description?: string;
}): { folder: string; content: string } {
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
    "",
  ];
  return { folder, content: lines.join("\n") };
}
