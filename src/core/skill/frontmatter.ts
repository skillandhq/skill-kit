export interface FrontmatterBlock {
  /** Raw YAML between the `---` fences, without the fences. */
  yaml: string;
  /** Markdown that follows the closing fence. */
  body: string;
}

export type SplitFrontmatterResult =
  | { ok: true; frontmatter: FrontmatterBlock }
  | { ok: false; reason: "missing" | "unterminated"; body: string };

const FENCE = /^---[ \t]*$/;

/** Removes a leading BOM and converts CRLF/CR line endings to LF. */
export function normalizeNewlines(text: string): string {
  return text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
}

export function splitFrontmatter(content: string): SplitFrontmatterResult {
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
          body: lines.slice(index + 1).join("\n"),
        },
      };
    }
  }
  return { ok: false, reason: "unterminated", body: text };
}

/** Returns the Markdown body of a SKILL.md file, or the whole text when it has no frontmatter. */
export function stripFrontmatter(content: string): string {
  const result = splitFrontmatter(content);
  return result.ok ? result.frontmatter.body : result.body;
}
