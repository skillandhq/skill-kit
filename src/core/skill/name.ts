import type { SkillIssue } from "./issues";

export const SKILL_NAME_MAX_LENGTH = 64;

/** Lowercase a-z and 0-9 separated by single hyphens; no leading or trailing hyphen. */
export const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Counts Unicode code points, which is what the spec's character limits refer to. */
export function characterLength(value: string): number {
  return [...value].length;
}

/**
 * Validates the `name` field. Pass `folderName` to enforce the rule that the name must match the
 * skill's parent directory.
 */
export function validateSkillName(value: unknown, folderName?: string): SkillIssue[] {
  if (value === undefined || value === null) {
    return [
      { code: "name_missing", field: "name", message: "The required name field is missing." },
    ];
  }
  if (typeof value !== "string") {
    return [{ code: "name_invalid_type", field: "name", message: "name must be a string." }];
  }

  const issues: SkillIssue[] = [];
  if (characterLength(value) > SKILL_NAME_MAX_LENGTH) {
    issues.push({
      code: "name_too_long",
      field: "name",
      message: `name must be at most ${SKILL_NAME_MAX_LENGTH} characters (got ${characterLength(value)}).`,
    });
  } else if (!SKILL_NAME_PATTERN.test(value)) {
    issues.push({
      code: "name_invalid_format",
      field: "name",
      message:
        "name must be 1-64 characters of lowercase letters (a-z), digits and single hyphens, and must not start or end with a hyphen.",
    });
  }
  if (folderName !== undefined && value !== folderName) {
    issues.push({
      code: "name_folder_mismatch",
      field: "name",
      message: `name "${value}" must match the skill folder name "${folderName}".`,
    });
  }
  return issues;
}

export function isValidSkillName(value: unknown): value is string {
  return validateSkillName(value).length === 0;
}

/**
 * Name issues that only reflect upstream style: agents load such skills (under `name`, or under the
 * folder name), so they are warnings, not errors.
 */
export const STYLE_ONLY_NAME_ISSUES: ReadonlySet<string> = new Set([
  "name_invalid_format",
  "name_folder_mismatch",
]);

/**
 * The name the catalog shows, installs and packages a skill under: the declared `name` when it is a
 * valid skill name, else the folder name, else the folder name made valid. An invalid `name` (for
 * example `ui-toolkit/web` or `plugin:skill`) is never used as a path.
 */
export function safeSkillName(declared: unknown, folderName: string): string {
  if (isValidSkillName(declared)) return declared;
  if (validateSkillName(folderName).length === 0) return folderName;
  const slug = folderName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SKILL_NAME_MAX_LENGTH)
    .replace(/-+$/, "");
  return isValidSkillName(slug) ? slug : "skill";
}
