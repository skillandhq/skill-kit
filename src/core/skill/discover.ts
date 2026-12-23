import { isInExcludedDirectory } from "../hash";

export const SKILL_FILE_NAME = "SKILL.md";

/** One entry of a recursive git tree listing, as returned by GitHub's `GET /git/trees/{sha}`. */
export interface GitTreeEntry {
  path: string;
  type: "blob" | "tree" | "commit";
  mode: string;
  sha: string;
  size?: number;
}

export interface SkillFolderFile {
  /** Relative to the skill folder, `/`-separated. */
  path: string;
  /** Git blob SHA-1. */
  sha: string;
  size: number;
  executable: boolean;
}

export interface SkippedSkillEntry {
  /** Relative to the skill folder. */
  path: string;
  reason: "symlink" | "submodule";
}

export interface DiscoveredSkillFolder {
  /** Folder inside the repository, `/`-separated; empty for the repository root. */
  path: string;
  /** The folder's own name (the repository name for the root); a valid `name` must equal it. */
  folderName: string;
  /** Git tree SHA of the folder. It changes whenever anything inside the folder changes. */
  treeSha: string | null;
  /** Every regular file in the folder, sorted by path. Nested skill folders are included. */
  files: SkillFolderFile[];
  /** Entries that are not copied: symlinks and submodules. */
  skipped: SkippedSkillEntry[];
  /** Folders inside this one that also have a SKILL.md. They are part of this skill. */
  nestedSkillFolders: string[];
  totalBytes: number;
}

/** A SKILL.md that does not make its folder a skill. */
export interface IgnoredSkillFile {
  /** Repository path of the SKILL.md. */
  path: string;
  /** `test_folder`: under a test, fixture or example folder; `nested`: inside another skill. */
  reason: "test_folder" | "nested";
  /** The skill folder whose files include it, if any. */
  skillFolder: string | null;
}

export interface SkillDiscovery {
  folders: DiscoveredSkillFolder[];
  ignored: IgnoredSkillFile[];
}

/** Folders that hold test samples rather than skills, compared case-insensitively. */
export const TEST_FOLDER_NAMES: ReadonlySet<string> = new Set([
  "test",
  "tests",
  "__tests__",
  "fixture",
  "fixtures",
  "__fixtures__",
  "example",
  "examples",
]);

export interface DiscoverSkillFoldersOptions {
  /** Only look inside this folder of the repository; empty means the whole repository. */
  scope?: string;
  /** Folder name for a skill that lives at the repository root. */
  repositoryName: string;
  /** Change token for a skill at the repository root, which has no tree entry of its own. */
  rootTreeSha?: string | null;
}

const REGULAR_FILE_MODES = new Set(["100644", "100755"]);
const SYMLINK_MODE = "120000";

function trimSlashes(path: string): string {
  return path.replace(/^\/+|\/+$/g, "");
}

function parentOf(path: string): string {
  const index = path.lastIndexOf("/");
  return index === -1 ? "" : path.slice(0, index);
}

function isInside(path: string, folder: string): boolean {
  return folder === "" || path === folder || path.startsWith(`${folder}/`);
}

function skillFilePath(folder: string): string {
  return folder === "" ? SKILL_FILE_NAME : `${folder}/${SKILL_FILE_NAME}`;
}

/** True when a folder below the scope is, or is inside, a test, fixture or example folder. */
function inTestFolder(folder: string, scope: string): boolean {
  const relative = scope === "" ? folder : folder === scope ? "" : folder.slice(scope.length + 1);
  return (
    relative !== "" &&
    relative.split("/").some((segment) => TEST_FOLDER_NAMES.has(segment.toLowerCase()))
  );
}

/**
 * Finds the skills in a repository tree by the specification rules: a folder inside the scope with
 * a file named exactly SKILL.md is a skill, unless a folder on its path below the scope is a test,
 * fixture or example folder, or an outer folder is already a skill (agents install the outer
 * folder as a whole, so the inner SKILL.md is just one of its files). The SKILL.md files that do
 * not count are returned as `ignored`.
 */
export function discoverSkillFolders(
  entries: readonly GitTreeEntry[],
  options: DiscoverSkillFoldersOptions,
): SkillDiscovery {
  const scope = trimSlashes(options.scope ?? "");
  const treeShas = new Map(
    entries.filter((entry) => entry.type === "tree").map((entry) => [entry.path, entry.sha]),
  );

  const candidates = entries
    .filter(
      (entry) =>
        entry.type === "blob" &&
        REGULAR_FILE_MODES.has(entry.mode) &&
        (entry.path === SKILL_FILE_NAME || entry.path.endsWith(`/${SKILL_FILE_NAME}`)),
    )
    .map((entry) => parentOf(entry.path))
    .filter((folder) => isInside(folder, scope))
    .sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b));

  const folders: string[] = [];
  const ignored: IgnoredSkillFile[] = [];
  const outerOf = (candidate: string) =>
    folders.find((folder) => candidate !== folder && isInside(candidate, folder)) ?? null;
  for (const candidate of candidates) {
    const outer = outerOf(candidate);
    if (inTestFolder(candidate, scope)) {
      ignored.push({ path: skillFilePath(candidate), reason: "test_folder", skillFolder: outer });
    } else if (outer !== null) {
      ignored.push({ path: skillFilePath(candidate), reason: "nested", skillFolder: outer });
    } else {
      folders.push(candidate);
    }
  }
  ignored.sort((a, b) => a.path.localeCompare(b.path));

  // Accepted folders never contain one another, so the first one found walking up owns an entry.
  const contents = new Map(
    folders.map((folder) => [
      folder,
      { files: [] as SkillFolderFile[], skipped: [] as SkippedSkillEntry[] },
    ]),
  );
  for (const entry of entries) {
    if (entry.type === "tree") continue;
    let folder = parentOf(entry.path);
    while (!contents.has(folder) && folder !== "") folder = parentOf(folder);
    const owner = contents.get(folder);
    if (!owner) continue;
    const path = folder === "" ? entry.path : entry.path.slice(folder.length + 1);
    if (isInExcludedDirectory(path)) continue;
    if (entry.type === "commit") {
      owner.skipped.push({ path, reason: "submodule" });
    } else if (entry.mode === SYMLINK_MODE) {
      owner.skipped.push({ path, reason: "symlink" });
    } else {
      owner.files.push({
        path,
        sha: entry.sha,
        size: entry.size ?? 0,
        executable: entry.mode === "100755",
      });
    }
  }

  const discovered = folders
    .sort((a, b) => a.localeCompare(b))
    .map((folder) => {
      const { files, skipped } = contents.get(folder) ?? { files: [], skipped: [] };
      files.sort((a, b) => a.path.localeCompare(b.path));
      const nestedSkillFolders = ignored
        .filter((file) => file.skillFolder === folder)
        .map((file) => parentOf(file.path))
        .map((path) => (folder === "" ? path : path.slice(folder.length + 1)));
      return {
        path: folder,
        folderName: folder === "" ? options.repositoryName : (folder.split("/").pop() ?? folder),
        treeSha: folder === "" ? (options.rootTreeSha ?? null) : (treeShas.get(folder) ?? null),
        files,
        skipped,
        nestedSkillFolders,
        totalBytes: files.reduce((sum, file) => sum + file.size, 0),
      };
    });
  return { folders: discovered, ignored };
}
