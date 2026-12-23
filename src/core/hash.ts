export interface SkillFile {
  /** Path relative to the skill folder; `/` or `\` separators are accepted. */
  path: string;
  content: Uint8Array | string;
}

const EXCLUDED_DIRECTORIES = new Set([".git", "__pycache__", "__pypackages__"]);
const EXCLUDED_FILES = new Set(["metadata.json"]);
const encoder = new TextEncoder();

function normalizePath(path: string): string {
  return path
    .replaceAll("\\", "/")
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "");
}

/** True for files inside folders the installer never copies (`.git`, `__pycache__`, ...). */
export function isInExcludedDirectory(path: string): boolean {
  return normalizePath(path)
    .split("/")
    .slice(0, -1)
    .some((segment) => EXCLUDED_DIRECTORIES.has(segment));
}

function isExcluded(path: string): boolean {
  const fileName = path.split("/").pop() ?? "";
  return EXCLUDED_FILES.has(fileName) || isInExcludedDirectory(path);
}

/** Web Crypto only accepts views over a plain ArrayBuffer, so foreign buffers are copied. */
function toBytes(content: Uint8Array | string): Uint8Array<ArrayBuffer> {
  return typeof content === "string" ? encoder.encode(content) : new Uint8Array(content);
}

/** Text files (no NUL byte) get CRLF converted to LF; binary files are hashed as-is. */
function normalizeContent(bytes: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> {
  if (bytes.includes(0)) return bytes;
  let first = bytes.indexOf(0x0d);
  while (first !== -1 && bytes[first + 1] !== 0x0a) {
    first = bytes.indexOf(0x0d, first + 1);
  }
  if (first === -1) return bytes;
  const output = new Uint8Array(bytes.length - 1);
  output.set(bytes.subarray(0, first));
  let written = first;
  for (let index = first + 1; index < bytes.length; index++) {
    const byte = bytes[index] as number;
    if (byte === 0x0d && bytes[index + 1] === 0x0a) continue;
    output[written++] = byte;
  }
  return output.subarray(0, written);
}

function compareBytes(a: Uint8Array, b: Uint8Array): number {
  const length = Math.min(a.length, b.length);
  for (let index = 0; index < length; index++) {
    const difference = (a[index] as number) - (b[index] as number);
    if (difference !== 0) return difference;
  }
  return a.length - b.length;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Content hash of a skill folder, identical to the `computedHash` that Vercel's `skills` CLI
 * records in `skills-lock.json` (version 2), so catalog versions can be compared with installs.
 */
export async function computeSkillContentHash(files: readonly SkillFile[]): Promise<string> {
  const entries = files
    .map((file) => ({ path: normalizePath(file.path), content: file.content }))
    .filter((file) => !isExcluded(file.path))
    .map((file) => ({
      pathBytes: encoder.encode(file.path),
      content: normalizeContent(toBytes(file.content)),
    }))
    .sort((a, b) => compareBytes(a.pathBytes, b.pathBytes));

  const chunks: Uint8Array[] = [];
  const nul = Uint8Array.of(0);
  for (const entry of entries) {
    chunks.push(
      entry.pathBytes,
      nul,
      encoder.encode(String(entry.content.length)),
      nul,
      entry.content,
    );
  }

  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const data = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return toHex(await crypto.subtle.digest("SHA-256", data));
}

/** Lowercase hex SHA-256 of raw bytes or UTF-8 text (no newline normalization). */
export async function sha256Hex(content: Uint8Array | string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", toBytes(content)));
}
