/** Larger skills are not downloaded; they are flagged for manual handling. */
export const SKILL_MAX_FILES = 200;
export const SKILL_MAX_TOTAL_BYTES = 10 * 1024 * 1024;

export interface SkillSizeIssue {
  code: "too_many_files" | "too_large";
  message: string;
}

export function checkSkillSize(size: { fileCount: number; totalBytes: number }): SkillSizeIssue[] {
  const issues: SkillSizeIssue[] = [];
  if (size.fileCount > SKILL_MAX_FILES) {
    issues.push({
      code: "too_many_files",
      message: `The skill has ${size.fileCount} files; the limit is ${SKILL_MAX_FILES}.`,
    });
  }
  if (size.totalBytes > SKILL_MAX_TOTAL_BYTES) {
    const megabytes = (size.totalBytes / 1024 / 1024).toFixed(1);
    issues.push({
      code: "too_large",
      message: `The skill is ${megabytes} MB; the limit is ${SKILL_MAX_TOTAL_BYTES / 1024 / 1024} MB.`,
    });
  }
  return issues;
}
