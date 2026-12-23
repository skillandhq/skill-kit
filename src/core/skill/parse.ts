import { type Document, isMap, isScalar, LineCounter, parseDocument } from "yaml";
import { compactJson, compatibilityText, truncateText } from "./display";
import { splitFrontmatter } from "./frontmatter";
import type { SkillIssue } from "./issues";
import { characterLength, STYLE_ONLY_NAME_ISSUES, validateSkillName } from "./name";

/**
 * Bump when validation results change for the same SKILL.md, so stored results are recomputed.
 * "2": style-only rules became warnings (2026-11-12).
 */
export const VALIDATION_RULES_VERSION = "2";
export const SKILL_DESCRIPTION_MAX_LENGTH = 1024;
/** Values shown in warning messages are cut to this many characters. */
const SHOWN_VALUE_MAX_LENGTH = 200;
export const SKILL_COMPATIBILITY_MAX_LENGTH = 500;
export const SKILL_BODY_RECOMMENDED_MAX_LINES = 500;

/** Frontmatter fields defined by the Agent Skills specification (https://agentskills.io/specification). */
export const SPEC_FRONTMATTER_FIELDS = [
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
] as const;

export interface SkillFrontmatter {
  name: string;
  description: string;
  license?: string;
  compatibility?: string;
  metadata?: Record<string, string>;
  allowedTools?: string[];
  /** Fields outside the spec (for example Claude Code extensions), kept verbatim. */
  extra: Record<string, unknown>;
}

export interface ParseSkillOptions {
  /** Name of the folder that contains SKILL.md; when given, `name` must match it. */
  folderName?: string;
}

export interface ParsedSkill {
  /** True when there are no errors. Warnings do not affect validity. */
  valid: boolean;
  /** Normalized frontmatter; only present when the skill is valid. */
  frontmatter: SkillFrontmatter | null;
  /** Frontmatter exactly as parsed from YAML, available whenever the YAML could be read. */
  rawFrontmatter: Record<string, unknown> | null;
  /** Markdown body after the frontmatter. */
  body: string;
  errors: SkillIssue[];
  warnings: SkillIssue[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Splits an `allowed-tools` string on whitespace and commas that are not inside parentheses, so
 * entries such as `Bash(git add:*)` stay intact.
 */
export function tokenizeAllowedTools(value: string): { tools: string[]; usedCommas: boolean } {
  const tools: string[] = [];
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

function parseYaml(yaml: string): { data: unknown; document: Document | null } | { error: string } {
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

const COMMENT_CHECKED_FIELDS: readonly string[] = ["name", "description"];

/** Optional editor locations, without changing the catalog parser or its stored report. */
export function skillHeaderLines(content: string) {
  const split = splitFrontmatter(content);
  if (!split.ok) return null;
  const source = split.frontmatter.yaml;
  const counter = new LineCounter();
  const doc = parseDocument(source, {
    uniqueKeys: true,
    prettyErrors: false,
    lineCounter: counter,
  });
  const fields = new Map<string, number>();
  // The YAML starts on the line after the opening fence.
  const line = (offset: number) => counter.linePos(offset).line + 1;
  if (isMap(doc.contents)) {
    for (const { key } of doc.contents.items) {
      if (isScalar(key) && typeof key.value === "string" && key.range)
        fields.set(key.value, line(key.range[0]));
    }
  }
  const offset = doc.errors[0]?.pos[0];
  return { fields, error: offset === undefined ? undefined : line(offset) };
}

/**
 * In an unquoted (plain) YAML value, ` #` starts a comment, so `description: 写小红书 #话题 笔记` is
 * read as "写小红书". Warns when a top-level `name` or `description` loses text this way, either on
 * the key's line or on an indented continuation line.
 */
function plainScalarCommentWarnings(document: Document | null, yaml: string): SkillIssue[] {
  if (!document || !isMap(document.contents)) return [];
  const warnings: SkillIssue[] = [];
  for (const { key, value } of document.contents.items) {
    if (!isScalar(key) || typeof key.value !== "string") continue;
    if (!COMMENT_CHECKED_FIELDS.includes(key.value)) continue;
    if (!isScalar(value) || value.type !== "PLAIN" || !value.comment || !value.range) continue;
    const [, valueEnd, nodeEnd] = value.range;
    // A comment line at column 0 is not part of the value, so nothing was cut from it.
    const match = /^[ \t]*(#.*)|\n[ \t]+(#.*)/.exec(yaml.slice(valueEnd, nodeEnd));
    const dropped = match?.[1] ?? match?.[2];
    if (!dropped) continue;
    const field = key.value;
    warnings.push({
      code: "plain_scalar_comment",
      field,
      message: `${field} is not quoted, so YAML reads "${dropped}" as a comment and drops it. If it is part of the ${field}, wrap the whole value in quotes.`,
    });
  }
  return warnings;
}

export function parseSkillMd(content: string, options: ParseSkillOptions = {}): ParsedSkill {
  const errors: SkillIssue[] = [];
  const warnings: SkillIssue[] = [];

  const split = splitFrontmatter(content);
  if (!split.ok) {
    errors.push(
      split.reason === "missing"
        ? {
            code: "frontmatter_missing",
            message: "SKILL.md must start with YAML frontmatter between --- lines.",
          }
        : {
            code: "frontmatter_unterminated",
            message: "The frontmatter block is missing its closing --- line.",
          },
    );
    return {
      valid: false,
      frontmatter: null,
      rawFrontmatter: null,
      body: split.body,
      errors,
      warnings,
    };
  }

  const { yaml, body } = split.frontmatter;
  const parsed = parseYaml(yaml);
  if ("error" in parsed) {
    errors.push({
      code: "frontmatter_invalid_yaml",
      message: `The frontmatter is not valid YAML: ${parsed.error}`,
    });
    return { valid: false, frontmatter: null, rawFrontmatter: null, body, errors, warnings };
  }
  if (!isPlainObject(parsed.data)) {
    errors.push({
      code: "frontmatter_not_mapping",
      message: "The frontmatter must be a YAML mapping of field names to values.",
    });
    return { valid: false, frontmatter: null, rawFrontmatter: null, body, errors, warnings };
  }

  const data = parsed.data;
  warnings.push(...plainScalarCommentWarnings(parsed.document, yaml));
  for (const issue of validateSkillName(data.name, options.folderName)) {
    (STYLE_ONLY_NAME_ISSUES.has(issue.code) ? warnings : errors).push(issue);
  }

  const description = data.description;
  if (description === undefined || description === null) {
    errors.push({
      code: "description_missing",
      field: "description",
      message: "The required description field is missing.",
    });
  } else if (typeof description !== "string") {
    errors.push({
      code: "description_invalid_type",
      field: "description",
      message: "description must be a string.",
    });
  } else if (description.trim() === "") {
    errors.push({
      code: "description_empty",
      field: "description",
      message: "description must not be empty.",
    });
  } else if (characterLength(description) > SKILL_DESCRIPTION_MAX_LENGTH) {
    // Agents load it and cut their listings; only uploads to claude.ai refuse it.
    warnings.push({
      code: "description_too_long",
      field: "description",
      message: `description should be at most ${SKILL_DESCRIPTION_MAX_LENGTH} characters (got ${characterLength(description)}); listings show the first ${SKILL_DESCRIPTION_MAX_LENGTH}.`,
    });
  }

  let license: string | undefined;
  if (data.license !== undefined && data.license !== null) {
    if (typeof data.license === "string") {
      license = data.license;
    } else {
      errors.push({
        code: "license_invalid_type",
        field: "license",
        message: "license must be a string.",
      });
    }
  }

  let compatibility: string | undefined;
  if (data.compatibility !== undefined && data.compatibility !== null) {
    // A mapping or list is shown as text, e.g. `nodejs: >=18.0.0`; agents ignore the field.
    const text = compatibilityText(data.compatibility);
    if (typeof data.compatibility !== "string") {
      warnings.push({
        code: "compatibility_invalid_type",
        field: "compatibility",
        message: `compatibility should be a string; shown as "${truncateText(text, SHOWN_VALUE_MAX_LENGTH)}".`,
      });
    }
    if (text.trim() === "") {
      errors.push({
        code: "compatibility_empty",
        field: "compatibility",
        message: "compatibility must not be empty when it is provided.",
      });
    } else if (characterLength(text) > SKILL_COMPATIBILITY_MAX_LENGTH) {
      errors.push({
        code: "compatibility_too_long",
        field: "compatibility",
        message: `compatibility must be at most ${SKILL_COMPATIBILITY_MAX_LENGTH} characters.`,
      });
    } else {
      compatibility = text;
    }
  }

  let metadata: Record<string, string> | undefined;
  if (data.metadata !== undefined && data.metadata !== null) {
    if (!isPlainObject(data.metadata)) {
      errors.push({
        code: "metadata_invalid_type",
        field: "metadata",
        message: "metadata must be a mapping of string keys to string values.",
      });
    } else {
      metadata = {};
      for (const [key, value] of Object.entries(data.metadata)) {
        const field = `metadata.${key}`;
        if (typeof value === "string") {
          metadata[key] = value;
        } else if (
          typeof value === "number" ||
          typeof value === "boolean" ||
          typeof value === "bigint"
        ) {
          metadata[key] = String(value);
          warnings.push({
            code: "metadata_value_coerced",
            field,
            message: `${field} should be a string; quote it in YAML (read as "${String(value)}").`,
          });
        } else if (value === null || value === undefined) {
          warnings.push({
            code: "metadata_value_dropped",
            field,
            message: `${field} has no value and was ignored.`,
          });
        } else {
          // Vendor blocks such as `metadata.openclaw`: agents ignore or read them, none refuse them.
          const shown = compactJson(value);
          metadata[key] = shown;
          warnings.push({
            code: "metadata_value_invalid",
            field,
            message: `${field} is a ${Array.isArray(value) ? "list" : "mapping"}, not a string; tools that only read strings ignore it (shown as ${truncateText(shown, SHOWN_VALUE_MAX_LENGTH)}).`,
          });
        }
      }
    }
  }

  let allowedTools: string[] | undefined;
  const rawAllowedTools = data["allowed-tools"];
  if (rawAllowedTools !== undefined && rawAllowedTools !== null) {
    if (typeof rawAllowedTools === "string") {
      const { tools, usedCommas } = tokenizeAllowedTools(rawAllowedTools);
      allowedTools = tools;
      if (usedCommas) {
        warnings.push({
          code: "allowed_tools_non_standard",
          field: "allowed-tools",
          message: "allowed-tools should be space-separated; commas are not part of the spec.",
        });
      }
    } else if (
      Array.isArray(rawAllowedTools) &&
      rawAllowedTools.every((tool) => typeof tool === "string")
    ) {
      allowedTools = rawAllowedTools;
      warnings.push({
        code: "allowed_tools_non_standard",
        field: "allowed-tools",
        message: "allowed-tools should be a space-separated string, not a YAML list.",
      });
    } else {
      errors.push({
        code: "allowed_tools_invalid_type",
        field: "allowed-tools",
        message: "allowed-tools must be a space-separated string of tool names.",
      });
    }
  }

  const extra: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if ((SPEC_FRONTMATTER_FIELDS as readonly string[]).includes(key)) continue;
    extra[key] = value;
    warnings.push({
      code: "unknown_field",
      field: key,
      message: `"${key}" is not an Agent Skills field; agents that do not know it will ignore it.`,
    });
  }

  if (body.trim() === "") {
    warnings.push({
      code: "body_empty",
      message: "SKILL.md has no instructions after the frontmatter.",
    });
  } else {
    const lineCount = body.replace(/\n+$/, "").split("\n").length;
    if (lineCount > SKILL_BODY_RECOMMENDED_MAX_LINES) {
      warnings.push({
        code: "body_too_long",
        message: `The body has ${lineCount} lines; the spec recommends under ${SKILL_BODY_RECOMMENDED_MAX_LINES} and moving details into referenced files.`,
      });
    }
  }

  const valid = errors.length === 0;
  const frontmatter: SkillFrontmatter | null = valid
    ? {
        name: data.name as string,
        description: description as string,
        ...(license !== undefined && { license }),
        ...(compatibility !== undefined && { compatibility }),
        ...(metadata !== undefined && { metadata }),
        ...(allowedTools !== undefined && { allowedTools }),
        extra,
      }
    : null;

  return { valid, frontmatter, rawFrontmatter: data, body, errors, warnings };
}
