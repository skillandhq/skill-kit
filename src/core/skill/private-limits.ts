import { SKILL_MAX_FILES, SKILL_MAX_TOTAL_BYTES } from "./limits";

/**
 * Private skills an owner may keep: what the pricing page
 * promises and what the quota check will enforce, from this one place. Sizes are of the unpacked
 * files, as people see them on their computer; one skill is at most SKILL_MAX_TOTAL_BYTES.
 */
export const PRIVATE_SKILL_LIMITS = {
  free: { skills: 3, totalBytes: 3 * SKILL_MAX_TOTAL_BYTES },
  pro: { skills: 50, totalBytes: 100 * 1024 * 1024 },
} as const;

/** Versions a member keeps of each private skill, and of all of them together (design A.6). */
export const PRIVATE_HISTORY_LIMITS = { versions: 10, totalBytes: 200 * 1024 * 1024 } as const;

/**
 * What one private upload may hold (pro-extras design A.5). The `skilland` CLI keeps a copy of
 * these numbers and of PRIVATE_EXTENSIONS (it cannot import this package); a parity test compares
 * both readers over the same zips.
 */
export const PRIVATE_LIMITS = {
  /** An uploaded zip, or one SKILL.md, before unpacking. */
  uploadBytes: SKILL_MAX_TOTAL_BYTES,
  /** One request's body: Vercel takes at most 4.5 MB, so bigger zips come in parts. */
  partBytes: 4 * 1024 * 1024,
  parts: 3,
  files: SKILL_MAX_FILES,
  totalBytes: SKILL_MAX_TOTAL_BYTES,
  fileBytes: 5 * 1024 * 1024,
  /** A SKILL.md uploaded on its own. */
  skillMdBytes: 1024 * 1024,
  /** Every entry of the zip's directory, folders and ignored files included. */
  entries: 1000,
  /** Unpacked to packed, checked for entries above `ratioFloorBytes` and for the whole zip. */
  ratio: 100,
  ratioFloorBytes: 64 * 1024,
  depth: 10,
  pathLength: 255,
} as const;

/** File extensions a private skill may contain, lower case (design A.5). */
export const PRIVATE_EXTENSIONS: ReadonlySet<string> = new Set([
  // text and code
  ...["md", "markdown", "txt", "json", "jsonc", "yaml", "yml", "toml", "ini", "cfg", "conf"],
  ...["csv", "tsv", "xml", "html", "htm", "css", "scss", "js", "mjs", "cjs", "ts", "tsx", "jsx"],
  ...["py", "rb", "sh", "bash", "zsh", "ps1", "psm1", "bat", "cmd", "go", "rs", "java", "kt"],
  ...["swift", "c", "h", "cpp", "hpp", "cs", "php", "lua", "r", "sql", "graphql", "tex", "bib"],
  ...["rst", "adoc"],
  // templates and documents
  ...["docx", "xlsx", "pptx", "dotx", "xltx", "potx", "odt", "ods", "odp", "pdf", "rtf"],
  // images
  ...["png", "jpg", "jpeg", "gif", "webp", "svg", "ico"],
  // fonts
  ...["ttf", "otf", "woff", "woff2"],
]);

/** Files without an extension that a private skill may contain, compared without case. */
export const PRIVATE_BARE_NAMES: ReadonlySet<string> = new Set([
  "license",
  "notice",
  "readme",
  "makefile",
  "dockerfile",
  "changelog",
  "authors",
  "copying",
  ".gitignore",
  ".gitattributes",
  ".editorconfig",
]);

/**
 * Files and folders an upload may carry that are left out instead of refused: what Finder,
 * Explorer and git leave behind. Folder names count at any depth.
 */
export const PRIVATE_IGNORED_FILES: ReadonlySet<string> = new Set([
  ".ds_store",
  "thumbs.db",
  "desktop.ini",
]);
export const PRIVATE_IGNORED_FOLDERS: ReadonlySet<string> = new Set([
  "__macosx",
  ".git",
  "__pycache__",
  "__pypackages__",
]);

/** Whether a private skill may contain a file at `path` (`/`-separated), by its name only. */
export function privateFileAllowed(path: string): boolean {
  const name = (path.split("/").pop() ?? "").toLowerCase();
  if (PRIVATE_BARE_NAMES.has(name)) return true;
  const dot = name.lastIndexOf(".");
  return dot > 0 && PRIVATE_EXTENSIONS.has(name.slice(dot + 1));
}

/** Whether an upload's file at `path` is left out: system clutter or a git or cache folder. */
export function privateFileIgnored(path: string): boolean {
  const segments = path.toLowerCase().split("/");
  const name = segments.at(-1) ?? "";
  return (
    PRIVATE_IGNORED_FILES.has(name) ||
    segments.slice(0, -1).some((segment) => PRIVATE_IGNORED_FOLDERS.has(segment))
  );
}
