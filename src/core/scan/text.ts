import { MARKUP_EXTENSIONS, SCRIPT_EXTENSIONS, type ScriptRuntime } from "./lists";

/** Pattern rules read at most this many bytes of each text file. */
export const MAX_SCAN_BYTES = 2 * 1024 * 1024;
export const EXCERPT_MAX_LENGTH = 120;

const BINARY_SNIFF_BYTES = 8000;
const utf8 = new TextDecoder("utf-8");
const utf16 = new TextDecoder("utf-16le");

export function normalizePath(path: string): string {
  return path
    .replaceAll("\\", "/")
    .replace(/^(?:\.\/)+/, "")
    .replace(/^\/+/, "");
}

export function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Lowercase extension without the dot; empty for dotfiles and names without one. */
export function extensionOf(path: string): string {
  const name = fileNameOf(path);
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
}

export function isMarkup(path: string): boolean {
  return MARKUP_EXTENSIONS.has(extensionOf(path));
}

/**
 * Decodes the first `limit` bytes as text, or returns null for binary files (a NUL byte in the
 * first 8,000 bytes). Files with a UTF-16 byte order mark are text even though they contain NULs.
 * A leading BOM is dropped.
 */
export function decodeText(bytes: Uint8Array, limit = MAX_SCAN_BYTES): string | null {
  const head = bytes.subarray(0, limit);
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return utf16.decode(head.subarray(0, head.length & ~1));
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    const swapped = new Uint8Array(head.length & ~1);
    for (let index = 0; index < swapped.length; index += 2) {
      swapped[index] = head[index + 1] as number;
      swapped[index + 1] = head[index] as number;
    }
    return utf16.decode(swapped);
  }
  if (bytes.subarray(0, BINARY_SNIFF_BYTES).includes(0)) return null;
  return utf8.decode(head);
}

/** Offsets where each line starts. */
export function lineStarts(text: string): number[] {
  const starts = [0];
  for (let index = text.indexOf("\n"); index !== -1; index = text.indexOf("\n", index + 1)) {
    starts.push(index + 1);
  }
  return starts;
}

/** 1-based line of an offset. */
export function lineAt(starts: readonly number[], offset: number): number {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if ((starts[middle] as number) <= offset) low = middle;
    else high = middle - 1;
  }
  return low + 1;
}

/**
 * Replaces shell (`\`), batch (`^`) and PowerShell (`` ` ``) line continuations with spaces of the
 * same length, so commands split over lines match while offsets stay valid.
 */
export function joinContinuations(text: string): string {
  return text.replace(/[\\^]\r?\n| `\r?\n/g, (match) => " ".repeat(match.length));
}

const WHITESPACE_RUN = /[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/g;
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u115f\u1160\u3164\uffa0]|\u034f|\u17b4|\u17b5/u;

function escapeCodePoint(char: string): string {
  const code = char.codePointAt(0) ?? 0;
  const hex = code.toString(16).toUpperCase();
  return code > 0xffff ? `\\u{${hex}}` : `\\u${hex.padStart(4, "0")}`;
}

/**
 * Collapses whitespace, replaces control, format (zero-width, bidi) and private-use characters
 * with a visible `\uXXXX` escape, and truncates to `maxLength` characters, so an excerpt can never
 * reorder or hide text in the admin UI.
 */
export function sanitizeExcerpt(text: string, maxLength = EXCERPT_MAX_LENGTH): string {
  const tokens: string[] = [];
  let length = 0;
  for (const char of text.replace(WHITESPACE_RUN, " ").trim()) {
    const token = INVISIBLE.test(char) ? escapeCodePoint(char) : char;
    if (length + token.length > maxLength) {
      while (tokens.length > 0 && length + 1 > maxLength) {
        length -= (tokens.pop() as string).length;
      }
      return `${tokens.join("")}…`;
    }
    tokens.push(token);
    length += token.length;
  }
  return tokens.join("");
}

/** Sanitized excerpt of the line around a match, starting a little before the match. */
export function excerptAt(text: string, start: number, end: number): string {
  const before = text.slice(Math.max(0, start - 20), start);
  let from = start - before.length + before.lastIndexOf("\n") + 1;
  const code = text.charCodeAt(from);
  if (from < start && code >= 0xdc00 && code <= 0xdfff) from++;
  const limit = from + 400;
  const newline = text.slice(start, limit).indexOf("\n");
  const lineEnd = newline === -1 ? Math.min(text.length, limit) : start + newline;
  return sanitizeExcerpt(text.slice(from, Math.min(Math.max(lineEnd, end), limit)));
}

/** Shannon entropy in bits per character. */
export function shannonEntropy(value: string): number {
  const counts = new Map<number, number>();
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const probability = count / value.length;
    entropy -= probability * Math.log2(probability);
  }
  return entropy;
}

export function normalizeDomain(domain: string): string {
  return domain
    .trim()
    .toLowerCase()
    .replace(/^\*?\./, "")
    .replace(/\.+$/, "");
}

/** Lowercase host of a URL or `host/path` value without port; null when it is not a host name. */
export function hostOf(value: string): string | null {
  const match = /^(?:[a-z][a-z\d+.-]*:\/\/)?(?:[^@/?#\s]*@)?(\[[\da-f:.]+\]|[^/?#:\s]+)/i.exec(
    value.trim(),
  );
  if (!match?.[1]) return null;
  const host = normalizeDomain(match[1]);
  if (host.startsWith("[")) return host.slice(1, -1);
  if (!/^[a-z\d.-]+$/.test(host)) return null;
  return host.includes(".") || host === "localhost" ? host : null;
}

/**
 * Hosts that cannot be on the internet: reserved names (RFC 2606 and 6761) such as `*.test`,
 * `*.invalid`, `*.example` and `localhost`, mDNS `*.local`, and placeholders like `example.edu`
 * or `example.openai.azure.com` whose first label is `example`.
 */
export function isPlaceholderHost(host: string): boolean {
  return (
    host === "localhost" ||
    /\.(?:test|invalid|example|localhost|local)$/.test(host) ||
    host.startsWith("example.")
  );
}

/** True when the host is listed or is a subdomain of a listed domain; IPs must match exactly. */
export function hostMatches(host: string, domains: ReadonlySet<string>): boolean {
  if (domains.has(host)) return true;
  if (/^[\d.]+$/.test(host) || host.includes(":")) return false;
  for (let dot = host.indexOf("."); dot !== -1; dot = host.indexOf(".", dot + 1)) {
    if (domains.has(host.slice(dot + 1))) return true;
  }
  return false;
}

function runtimeOfInterpreter(interpreter: string): ScriptRuntime {
  if (/^python/.test(interpreter)) return "Python";
  if (/^(?:node|nodejs|deno|bun|ts-node|tsx)$/.test(interpreter)) return "Node.js/TypeScript";
  if (/^(?:sh|bash|zsh|dash|ksh|ash|fish)$/.test(interpreter)) return "shell";
  if (/^(?:pwsh|powershell)$/.test(interpreter)) return "PowerShell";
  return "other";
}

/** Runtime of a script file by extension, or by shebang for files without an extension. */
export function scriptRuntimeOf(path: string, text: string): ScriptRuntime | null {
  const extension = extensionOf(path);
  const known = SCRIPT_EXTENSIONS.get(extension);
  if (known) return known;
  if (extension !== "" || !text.startsWith("#!")) return null;
  const match = /^#!\s*(\S+)(?:[ \t]+(?:-\S+[ \t]+)*(\S+))?/.exec(text);
  if (!match?.[1]) return null;
  const program = fileNameOf(match[1]);
  return runtimeOfInterpreter(program === "env" ? fileNameOf(match[2] ?? "") : program);
}

/** Lines that are only a comment: `#`, `//`, `/*`, ` * `, `<!--`, `-- ` or `rem`. */
const COMMENT_LINE = /^[ \t]*(?:#(?!!)|\/\/|\/\*|\*(?![*/])|<!--|--[ \t]|rem[ \t])/i;

/** Whether the line around an offset is only a comment. */
export function onCommentLine(text: string, offset: number): boolean {
  const start = text.lastIndexOf("\n", offset - 1) + 1;
  return COMMENT_LINE.test(text.slice(start, Math.min(text.length, start + 200)));
}

/** Lines longer than this are minified or generated code (S-M7). */
export const LONG_LINE_LENGTH = 1000;

/**
 * `text` with every line longer than `LONG_LINE_LENGTH` replaced by spaces of the same length, so
 * offsets stay valid and patterns never run over minified or crafted single-line input.
 */
export function blankLongLines(text: string): string {
  const parts: string[] = [];
  let start = 0;
  let changed = false;
  while (start <= text.length) {
    const newline = text.indexOf("\n", start);
    const end = newline === -1 ? text.length : newline;
    const line = text.slice(start, end);
    if (line.length > LONG_LINE_LENGTH) {
      parts.push(" ".repeat(line.length));
      changed = true;
    } else {
      parts.push(line);
    }
    if (newline === -1) break;
    start = newline + 1;
  }
  return changed ? parts.join("\n") : text;
}

/** Loopback hosts: a script talking to them talks to the same computer. */
export function isLoopbackHost(host: string): boolean {
  return host === "localhost" || host === "::1" || host === "0.0.0.0" || /^127\./.test(host);
}

/** Offset ranges of fenced code blocks in Markdown. */
export function fencedRanges(text: string): [number, number][] {
  const ranges: [number, number][] = [];
  let open: { marker: string; start: number } | null = null;
  let offset = 0;
  for (const line of text.split("\n")) {
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence && !open) {
      open = { marker: fence, start: offset };
    } else if (
      fence &&
      open &&
      fence[0] === open.marker[0] &&
      fence.length >= open.marker.length &&
      line.trim() === fence
    ) {
      ranges.push([open.start, offset + line.length]);
      open = null;
    }
    offset += line.length + 1;
  }
  if (open) ranges.push([open.start, text.length]);
  return ranges;
}
