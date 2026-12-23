import { characterLength, SKILL_NAME_MAX_LENGTH, SKILL_NAME_PATTERN } from "./name";

/** Listings show at most this much of a description, like Codex and VS Code do. */
export const LISTING_DESCRIPTION_MAX_LENGTH = 1024;

/** A YAML value as compact JSON, for showing lists and mappings where a string was expected. */
export function compactJson(value: unknown): string {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

/** Cuts text to `max` characters (code points) and marks the cut with an ellipsis. */
export function truncateText(text: string, max: number): string {
  const characters = [...text];
  return characters.length <= max ? text : `${characters.slice(0, max - 1).join("")}…`;
}

/** A description as listings show it: at most 1,024 characters. */
export function listingDescription(description: string): string {
  return truncateText(description, LISTING_DESCRIPTION_MAX_LENGTH);
}

/**
 * `compatibility` written as a mapping or list instead of a string, as text: `{nodejs: ">=18"}`
 * becomes `nodejs: >=18`, a list becomes its items joined by commas.
 */
export function compatibilityText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map((item) => (typeof item === "string" ? item : compactJson(item))).join(", ");
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value)
      .map(([key, item]) => `${key}: ${typeof item === "string" ? item : compactJson(item)}`)
      .join(", ");
  }
  return String(value);
}

/** Words claude.ai and the Skills API refuse in a skill name. */
const CLAUDE_RESERVED_WORDS = ["anthropic", "claude"];

/**
 * Legacy upload compatibility threshold. Claude Help now documents 1,024 characters.
 * Retain the old signal for existing consumers without treating it as a current hard limit.
 */
export const CLAUDE_UPLOAD_DESCRIPTION_MAX_LENGTH = 200;

export type ClaudeUploadIssue = "description_too_long" | "name_invalid" | "name_reserved";

/**
 * Conservative compatibility hints for older upload checks, not a live upload verdict.
 */
export function claudeUploadIssues(frontmatter: Record<string, unknown>): ClaudeUploadIssue[] {
  const issues: ClaudeUploadIssue[] = [];
  const { name, description } = frontmatter;
  if (
    typeof description === "string" &&
    characterLength(description) > CLAUDE_UPLOAD_DESCRIPTION_MAX_LENGTH
  ) {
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
