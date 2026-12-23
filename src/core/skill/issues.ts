export type SkillIssueCode =
  | "frontmatter_missing"
  | "frontmatter_unterminated"
  | "frontmatter_invalid_yaml"
  | "frontmatter_not_mapping"
  | "plain_scalar_comment"
  | "name_missing"
  | "name_invalid_type"
  | "name_too_long"
  | "name_invalid_format"
  | "name_folder_mismatch"
  | "description_missing"
  | "description_invalid_type"
  | "description_empty"
  | "description_too_long"
  | "license_invalid_type"
  | "compatibility_invalid_type"
  | "compatibility_empty"
  | "compatibility_too_long"
  | "metadata_invalid_type"
  | "metadata_value_invalid"
  | "metadata_value_coerced"
  | "metadata_value_dropped"
  | "allowed_tools_invalid_type"
  | "allowed_tools_non_standard"
  | "unknown_field"
  | "body_empty"
  | "body_too_long";

export interface SkillIssue {
  code: SkillIssueCode;
  message: string;
  field?: string;
}
