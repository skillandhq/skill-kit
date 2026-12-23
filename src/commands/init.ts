import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { isValidSkillName, safeSkillName } from "../core/skill";
import { renderSkillMd, TEMPLATE_IDS, type TemplateId } from "../templates";

export interface InitOptions {
  targetDir?: string;
  template: TemplateId;
  lang: "en" | "zh";
  name?: string;
  title?: string;
  description?: string;
  force?: boolean;
}

export interface InitResult {
  skillDir: string;
  skillMdPath: string;
  name: string;
  template: TemplateId;
}

export function isTemplateId(value: string): value is TemplateId {
  return (TEMPLATE_IDS as readonly string[]).includes(value);
}

export function initSkill(options: InitOptions): InitResult {
  const rawName =
    options.name?.trim() || (options.targetDir ? basename(resolve(options.targetDir)) : undefined);
  const normalizedName = rawName
    ? isValidSkillName(rawName)
      ? rawName
      : safeSkillName(null, rawName)
    : undefined;

  const { folder, content } = renderSkillMd({
    template: options.template,
    lang: options.lang,
    name: normalizedName,
    title: options.title,
    description: options.description,
  });

  const skillDir = resolve(options.targetDir ?? folder);
  const skillMdPath = join(skillDir, "SKILL.md");

  if (existsSync(skillMdPath) && !options.force) {
    throw new Error(`SKILL.md already exists at ${skillMdPath}. Pass --force to overwrite.`);
  }

  mkdirSync(skillDir, { recursive: true });
  writeFileSync(skillMdPath, content, "utf8");

  return {
    skillDir,
    skillMdPath,
    name: folder,
    template: options.template,
  };
}
