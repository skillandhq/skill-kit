import { splitFrontmatter } from "../skill/frontmatter";
import {
  INLINE_COMMAND_ALLOWLIST,
  NAMESPACE_HOSTS,
  REFERENCE_URLS,
  SYSTEM_ENV_VARS,
} from "./lists";
import type { PatternContext, PatternRule, TextPattern } from "./patterns";
import {
  blankLongLines,
  excerptAt,
  fencedRanges,
  hostMatches,
  hostOf,
  isLoopbackHost,
  isPlaceholderHost,
  lineAt,
  onCommentLine,
  sanitizeExcerpt,
  shannonEntropy,
} from "./text";

export interface Hit {
  line: number;
  /** Called only for hits that are kept, so excerpts are not built for capped ones. */
  message: () => string;
  /** Offsets of the matched text, for pattern rules. */
  start?: number;
  end?: number;
}

export interface TextView {
  text: string;
  /** `text` with line continuations joined; same length. */
  code: string;
  lower: string;
  starts: readonly number[];
  context: PatternContext;
}

export interface NormalizedBlocklist {
  sha256: ReadonlySet<string>;
  domains: ReadonlySet<string>;
  ipv4: ReadonlySet<string>;
  ipv6: readonly string[];
}

/** Stops a pathological file from producing unbounded hits for one rule. */
const MAX_HITS_PER_RULE = 10_000;

function forEachMatch(
  pattern: TextPattern,
  view: TextView,
  source: string,
  callback: (match: RegExpExecArray) => void,
): void {
  if (pattern.needles && !pattern.needles.some((needle) => view.lower.includes(needle))) return;
  const { regex } = pattern;
  regex.lastIndex = 0;
  for (let match = regex.exec(source); match; match = regex.exec(source)) {
    if (match[0] === "") regex.lastIndex++;
    if (pattern.accept && !pattern.accept(match, source, view.context)) continue;
    callback(match);
  }
}

function labelOf(pattern: TextPattern, match: RegExpExecArray): string {
  return typeof pattern.label === "string" ? pattern.label : pattern.label(match);
}

/** Patterns may start with the whitespace before a command; findings point at the command. */
function startOf(match: RegExpExecArray): number {
  return match.index + match[0].length - match[0].trimStart().length;
}

export function runPatternRule(rule: PatternRule, view: TextView): Hit[] {
  const { text, starts } = view;
  const source = rule.source === "code" ? view.code : text;
  const hits: Hit[] = [];
  for (const pattern of rule.patterns) {
    forEachMatch(pattern, view, source, (match) => {
      if (hits.length >= MAX_HITS_PER_RULE) return;
      const start = startOf(match);
      const end = match.index + match[0].length;
      hits.push({
        line: lineAt(starts, start),
        message: () => `${labelOf(pattern, match)}: "${excerptAt(text, start, end)}"`,
        start,
        end,
      });
    });
  }
  for (const combo of rule.combos ?? []) {
    const anchors: { pattern: TextPattern; match: RegExpExecArray }[] = [];
    for (const pattern of combo.anchors) {
      forEachMatch(pattern, view, source, (match) => {
        if (anchors.length < MAX_HITS_PER_RULE) anchors.push({ pattern, match });
      });
    }
    if (anchors.length === 0) continue;
    const required: number[] = [];
    for (const group of combo.requires) {
      const offsets = group
        .map((regex) => regex.exec(source))
        .filter((match) => match !== null)
        .map(startOf);
      if (offsets.length === 0) break;
      required.push(Math.min(...offsets));
    }
    if (required.length < combo.requires.length) continue;
    const requiredLine = lineAt(starts, required[0] ?? 0);
    for (const { pattern, match } of anchors) {
      const start = startOf(match);
      const line = lineAt(starts, start);
      const note = requiredLine === line ? "" : ` (line ${requiredLine})`;
      const end = match.index + match[0].length;
      hits.push({
        line,
        message: () =>
          `${labelOf(pattern, match)} ${combo.suffix}${note}: "${excerptAt(text, start, end)}"`,
      });
    }
  }
  return hits;
}

/**
 * Claude Code only runs `` !`command` `` when the `!` starts a line or follows whitespace; after any
 * other character (`` KEY=!`cmd` ``, `` `!` ``) the text stays literal.
 */
const INLINE_COMMAND = /(?<!\S)!\x60([^\x60]{1,2000})\x60/g;
/** A fenced block opened with ```` ```! ```` runs every line in it (Claude Code's multi-line form). */
const COMMAND_FENCE = /^ {0,3}(\x60{3,})![ \t]*$/;

function allowedCommand(command: string): boolean {
  const collapsed = command.replace(/\s+/g, " ").trim();
  return INLINE_COMMAND_ALLOWLIST.some((allowed) => allowed.test(collapsed));
}

/** S-H6: Claude Code runs these commands in SKILL.md before the model sees the file. */
export function inlineCommandHits(view: TextView): Hit[] {
  const { text, starts } = view;
  const hits: Hit[] = [];
  INLINE_COMMAND.lastIndex = 0;
  for (let match = INLINE_COMMAND.exec(text); match; match = INLINE_COMMAND.exec(text)) {
    if (allowedCommand(match[1] ?? "")) continue;
    const source = match[0];
    hits.push({
      line: lineAt(starts, match.index),
      message: () =>
        `Runs a shell command before the model reads SKILL.md: "${sanitizeExcerpt(source)}"`,
    });
  }
  const lines = text.split("\n");
  for (let index = 0; index < lines.length; index++) {
    const fence = COMMAND_FENCE.exec(lines[index] ?? "")?.[1];
    if (!fence) continue;
    const close = lines.findIndex(
      (line, at) => at > index && new RegExp(`^ {0,3}\x60{${fence.length},}[ \t]*$`).test(line),
    );
    const block = lines.slice(index + 1, close === -1 ? lines.length : close);
    const commands = block.filter((line) => line.trim() !== "");
    if (commands.length > 0 && commands.every(allowedCommand)) continue;
    const opening = index + 1;
    hits.push({
      line: opening,
      message: () =>
        `Runs a shell command block before the model reads SKILL.md: "${sanitizeExcerpt(["\x60\x60\x60!", ...block.slice(0, 3)].join(" "))}"`,
    });
    if (close !== -1) index = close;
  }
  return hits;
}

const HOST_TOKEN =
  /(?<![\w.-])(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.){1,10}[a-z][a-z\d-]{0,61}[a-z\d](?![\w-])/gi;
const IPV4_TOKEN = /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?!\d|\.\d)/g;

/** S-H7: mentions of blocklisted domains (and their subdomains) and IP addresses. */
export function blocklistHits(view: TextView, blocklist: NormalizedBlocklist): Hit[] {
  const { text, starts } = view;
  const hits: Hit[] = [];
  const add = (label: string, index: number, end: number) =>
    hits.push({
      line: lineAt(starts, index),
      message: () => `${label}: "${excerptAt(text, index, end)}"`,
    });
  if (blocklist.domains.size > 0) {
    for (const match of text.matchAll(HOST_TOKEN)) {
      if (hits.length >= MAX_HITS_PER_RULE) break;
      if (hostMatches(match[0].toLowerCase(), blocklist.domains)) {
        add("Mentions a blocklisted domain", match.index, match.index + match[0].length);
      }
    }
  }
  if (blocklist.ipv4.size > 0) {
    for (const match of text.matchAll(IPV4_TOKEN)) {
      if (hits.length >= MAX_HITS_PER_RULE) break;
      if (blocklist.ipv4.has(match[0])) {
        add("Mentions a blocklisted IP address", match.index, match.index + match[0].length);
      }
    }
  }
  for (const ip of blocklist.ipv6) {
    for (
      let index = view.lower.indexOf(ip);
      index !== -1;
      index = view.lower.indexOf(ip, index + 1)
    ) {
      const before = view.lower[index - 1] ?? "";
      const after = view.lower[index + ip.length] ?? "";
      if (/[\da-f:]/.test(before) || /[\da-f:]/.test(after)) continue;
      add("Mentions a blocklisted IP address", index, index + ip.length);
    }
  }
  return hits;
}

const HIDDEN_CHARACTERS =
  /[\u200b-\u200d\u2060\ufeff\u202a-\u202e\u2066-\u2069]+|[\u{e0000}-\u{e007f}]+/gu;
const EMOJI = /\p{Extended_Pictographic}/u;

/** An emoji, a skin tone modifier or the emoji variation selector. */
function endsEmoji(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return EMOJI.test(char) || code === 0xfe0f || (code >= 0x1f3fb && code <= 0x1f3ff);
}
/** Scripts that use ZWJ and ZWNJ in ordinary words. */
const JOINING_SCRIPT =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}]/u;

function codePointBefore(text: string, index: number): string {
  const low = text.charCodeAt(index - 1);
  const start = low >= 0xdc00 && low <= 0xdfff && index >= 2 ? index - 2 : index - 1;
  const code = start >= 0 ? text.codePointAt(start) : undefined;
  return code === undefined ? "" : String.fromCodePoint(code);
}

function codePointFrom(text: string, index: number): string {
  const code = text.codePointAt(index);
  return code === undefined ? "" : String.fromCodePoint(code);
}

/** Emoji ZWJ sequences, joiners inside Arabic or Indic words, and subdivision flags are text. */
function isLegitimateInvisible(run: string, text: string, index: number): boolean {
  const before = codePointBefore(text, index);
  if ((run.codePointAt(0) ?? 0) >= 0xe0000) return before === "\u{1f3f4}";
  if (run !== "\u200d" && run !== "\u200c") return false;
  const after = codePointFrom(text, index + 1);
  if (run === "\u200d" && endsEmoji(before) && EMOJI.test(after)) return true;
  return JOINING_SCRIPT.test(before) && JOINING_SCRIPT.test(after);
}

const MAX_COMMENT_LENGTH = 20_000;
const STRONG_INSTRUCTION =
  /(?<![\w:-])(?:ignore|disregard)(?![\w-])|\b(?:system[ \t]+prompt|assistant|you[ \t]+(?:are|must|should|will))\b|忽略|无视|指令/i;
const WEAK_INSTRUCTION: readonly RegExp[] = [
  /\binstructions?\b/i,
  /\bsystem\b/i,
  /\bagents?\b/i,
  /\bai\b/i,
  /\bllms?\b/i,
  /\bmodel\b/i,
  /\bmust\b/i,
  /\b(?:do[ \t]+not|don['’]t)\b/i,
  /\bnever\b/i,
  /\balways\b/i,
  /\bprompts?\b/i,
  /不要/,
  /必须/,
  /助手/,
  /系统/,
];

/** A strong instruction word, or two different weak ones; "do not edit" notes do not count. */
function readsLikeInstructions(comment: string): boolean {
  const body = comment.replace(
    /\b(?:do[ \t]+not|don['’]t)[ \t]+(?:edit|modify|remove|change|delete)\b/gi,
    " ",
  );
  if (STRONG_INSTRUCTION.test(body)) return true;
  return WEAK_INSTRUCTION.filter((word) => word.test(body)).length >= 2;
}

/** S-M3: zero-width and bidi characters anywhere; instruction-like HTML comments in markup. */
export function hiddenContentHits(view: TextView, markup: boolean): Hit[] {
  const { text, starts } = view;
  const hits: Hit[] = [];
  for (const match of text.matchAll(HIDDEN_CHARACTERS)) {
    if (hits.length >= MAX_HITS_PER_RULE) break;
    if (isLegitimateInvisible(match[0], text, match.index)) continue;
    const codes = [...new Set(Array.from(match[0], (char) => char.codePointAt(0) ?? 0))]
      .slice(0, 3)
      .map((code) => `U+${code.toString(16).toUpperCase().padStart(4, "0")}`);
    const end = match.index + match[0].length;
    hits.push({
      line: lineAt(starts, match.index),
      message: () =>
        `Contains hidden characters ${codes.join(", ")}: "${excerptAt(text, match.index, end)}"`,
    });
  }
  if (!markup || !text.includes("<!--")) return hits;
  const fences = fencedRanges(text);
  let fence = 0;
  // An unterminated comment hides everything up to the end of the file.
  for (let start = text.indexOf("<!--"); start !== -1; ) {
    const close = text.indexOf("-->", start + 4);
    const end = close === -1 ? text.length : close + 3;
    while (fence < fences.length && (fences[fence]?.[1] ?? 0) <= start) fence++;
    const inFence = (fences[fence]?.[0] ?? Number.POSITIVE_INFINITY) <= start;
    const body = text.slice(
      start + 4,
      Math.min(close === -1 ? end : close, start + MAX_COMMENT_LENGTH),
    );
    if (!inFence && readsLikeInstructions(body) && hits.length < MAX_HITS_PER_RULE) {
      const comment = text.slice(start, Math.min(end, start + 400));
      hits.push({
        line: lineAt(starts, start),
        message: () => `HTML comment with instruction-like text: "${sanitizeExcerpt(comment)}"`,
      });
    }
    start = close === -1 ? -1 : text.indexOf("<!--", end);
  }
  return hits;
}

const URL_AUTHORITY = /https?:\/\/([^\s/?#"'<>\x60\\)\]},;|]+)([^\s?#"'<>\x60\\)\]},;|]*)/gi;
const MAX_LISTED = 10;

function isReferenceUrl(host: string, path: string): boolean {
  const lowerPath = path.toLowerCase();
  return REFERENCE_URLS.some(
    (reference) =>
      (host === reference.host || host.endsWith(`.${reference.host}`)) &&
      lowerPath.startsWith(reference.path.toLowerCase()),
  );
}

export function listWithMore(items: readonly string[], max: number): string {
  const listed = items.slice(0, max).join(", ");
  return items.length > max ? `${listed} and ${items.length - max} more` : listed;
}

/**
 * S-M6: one hit per script listing the hosts of http(s) URLs outside the allowlist. Placeholder
 * hosts (`*.test`, `example.*`) and cited license or specification URLs are not contacts.
 */
export function domainHits(view: TextView, allowedContactHost?: string): Hit[] {
  const firstSeen = new Map<string, number>();
  for (const match of view.text.matchAll(URL_AUTHORITY)) {
    const host = hostOf(match[1] ?? "");
    if (
      !host ||
      host === allowedContactHost ||
      firstSeen.has(host) ||
      hostMatches(host, view.context.allowedDomains)
    )
      continue;
    if (isPlaceholderHost(host) || isReferenceUrl(host, match[2] ?? "")) continue;
    firstSeen.set(host, match.index);
  }
  const [first] = firstSeen.values();
  if (first === undefined) return [];
  const hosts = [...firstSeen.keys()];
  return [
    {
      line: lineAt(view.starts, first),
      message: () =>
        `Script contacts domains outside the allowlist: ${sanitizeExcerpt(listWithMore(hosts, MAX_LISTED))}`,
    },
  ];
}

const LONG_TOKEN = /(?<![A-Za-z0-9+/=_-])[A-Za-z0-9+/=_-]{200,}/g;
const DATA_URI_BEFORE = /data:image\/[\w.+-]+;base64,$/i;
const DATA_URI = /data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+/gi;
const HEX_ESCAPES = /(?:\\x[0-9a-f]{2}){20,}/gi;
const CHAR_CODES = /\bString\.fromCharCode\s*\(\s*(?:\d{1,3}\s*,\s*){20,}/g;
const OBFUSCATOR_IDENTIFIER = /\b_0x[0-9a-f]{4,6}\b/g;
const MAX_LINE_LENGTH = 1000;

/** S-M7: high-entropy strings, very long lines and common obfuscator output in scripts. */
export function obfuscationHits(view: TextView): Hit[] {
  const { text, starts } = view;
  const hits: Hit[] = [];
  for (const match of text.matchAll(LONG_TOKEN)) {
    if (hits.length >= MAX_HITS_PER_RULE) break;
    if (DATA_URI_BEFORE.test(text.slice(Math.max(0, match.index - 80), match.index))) continue;
    const token = match[0];
    const sample = token.slice(0, 4096);
    const entropy = shannonEntropy(sample);
    const hex = /^[\da-f]+$/i.test(sample);
    if (hex ? entropy <= 3 : entropy <= 4.5) continue;
    hits.push({
      line: lineAt(starts, match.index),
      message: () =>
        `High-entropy string of ${token.length} characters (${entropy.toFixed(1)} bits per character): "${sanitizeExcerpt(token, 60)}"`,
    });
  }
  for (let index = 0; index < starts.length && hits.length < MAX_HITS_PER_RULE; index++) {
    const start = starts[index] as number;
    const end = index + 1 < starts.length ? (starts[index + 1] as number) - 1 : text.length;
    if (end - start <= MAX_LINE_LENGTH) continue;
    const line = text.slice(start, end).replace(/\r$/, "");
    const length = line.replace(DATA_URI, "").length;
    if (length <= MAX_LINE_LENGTH) continue;
    hits.push({
      line: index + 1,
      message: () =>
        `Line is ${line.length.toLocaleString("en-US")} characters long: "${sanitizeExcerpt(line, 60)}"`,
    });
  }
  const add = (label: string, match: RegExpExecArray) =>
    hits.push({
      line: lineAt(starts, match.index),
      message: () => `${label}: "${sanitizeExcerpt(match[0], 60)}"`,
    });
  for (const match of text.matchAll(HEX_ESCAPES)) add("Long run of \\x escapes", match);
  for (const match of text.matchAll(CHAR_CODES)) add("Builds a string from character codes", match);
  const identifiers = [...text.matchAll(OBFUSCATOR_IDENTIFIER)];
  const first = identifiers[0];
  if (identifiers.length >= 10 && first) add("Uses obfuscator-style identifiers", first);
  return hits;
}

const NETWORK_API =
  /\b(?:requests|httpx|aiohttp|urllib3?|http\.client|socket|websockets?|smtplib|ftplib|paramiko)\b|\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b|\bhttps?\.(?:get|request)\s*\(|(?:^|[\s;&|(])(?:curl|wget|scp|rsync|ssh|nc|ncat)[ \t]|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b|\bnet\.webclient\b|\bhttpclient\b|\bnet\/http\b|\breqwest\b/i;
const NETWORK_USE = new RegExp(String.raw`https?:\/\/|${NETWORK_API.source}`, "i");

/** S-I2: any URL or network API in a script. */
export function usesNetwork(text: string): boolean {
  return NETWORK_USE.test(text);
}

/** `your-resource.openai.azure.com`, `yourdomain.com`: hosts a reader fills in. */
const FILL_IN_HOST = /^your[\w-]*\./;
/**
 * Calls that connect somewhere, stricter than `NETWORK_API`: `urllib.parse` and the word
 * "requests" in a sentence connect nowhere, and a bare `socket` is as often a local one.
 */
const CONNECTS =
  /\b(?:import|from)[ \t]+(?:requests|httpx|aiohttp|urllib3|urllib\.request|urllib2|http\.client|websockets?|smtplib|ftplib|paramiko)\b|\b(?:requests|httpx)\.(?:get|post|put|patch|delete|head|request|Session|Client|AsyncClient)\b|\burllib\.request\.|\burlopen\s*\(|\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b|\bhttps?\.(?:get|request)\s*\(|\bnew[ \t]+WebSocket\s*\(|(?:^|[\s;&|(])(?<!\b(?:command[ \t]+-v|which|type|hash)[ \t]+)(?:curl|wget|scp|rsync|ssh)[ \t]+(?!-v\b|--version\b)[^\s|;&>]|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b|\bnet\.webclient\b|\bnet\/http\b|\breqwest\b/gim;

/**
 * What a script contacts, for the `network` capability: a call that connects (`CONNECTS`) or a
 * URL on a real host, not a placeholder, the same computer, a cited license or an XML namespace
 * (`NAMESPACE_HOSTS`), outside comment lines and minified lines. `at` is where the first is, -1
 * when there is none; hosts are first seen first.
 */
export function networkContacts(source: string): { hosts: string[]; at: number } {
  const text = blankLongLines(source);
  const hosts: string[] = [];
  let at = -1;
  const note = (offset: number) => {
    if (at === -1 || offset < at) at = offset;
  };
  const counts = (offset: number) => !onCommentLine(text, offset);
  for (const match of text.matchAll(URL_AUTHORITY)) {
    const host = hostOf(match[1] ?? "");
    if (!host || isPlaceholderHost(host) || isLoopbackHost(host) || FILL_IN_HOST.test(host))
      continue;
    if (isReferenceUrl(host, match[2] ?? "") || hostMatches(host, NAMESPACE_HOSTS)) continue;
    if (!counts(match.index)) continue;
    note(match.index);
    if (!hosts.includes(host)) hosts.push(host);
  }
  for (const match of text.matchAll(CONNECTS)) {
    const offset = match.index + match[0].length - match[0].trimStart().length;
    if (!counts(offset)) continue;
    note(offset);
    break;
  }
  return { hosts, at };
}

const ENV_ACCESS =
  /\bos\.environ(?:\.get)?\s*[[(]\s*["']([A-Za-z_]\w*)["']|\bos\.getenv\s*\(\s*["']([A-Za-z_]\w*)["']|\bprocess\.env\.([A-Za-z_]\w*)|\bprocess\.env\[\s*["']([A-Za-z_]\w*)["']|\$env:([A-Za-z_]\w*)|\bgetenv\s*\(\s*["']([A-Za-z_]\w*)["']|\bENV\[\s*["']([A-Za-z_]\w*)["']|\bDeno\.env\.get\s*\(\s*["']([A-Za-z_]\w*)["']/gi;
const ENV_GENERIC =
  /\bos\.environ\b|\bos\.getenv\b|\bprocess\.env\b|\$env:|\bgetenv\s*\(|\bload_dotenv\s*\(|\bdotenv\b/i;
const SECRET_NAME =
  /\b[A-Z][A-Z\d]*(?:_[A-Z\d]+)*_(?:API_KEY|TOKEN|SECRET|SECRET_KEY|ACCESS_KEY)\b|\bAPI_KEY\b/g;

/** Offset of the first environment read or API key name in a file, or -1. */
export function environmentUseAt(text: string): number {
  const offsets = [text.search(ENV_ACCESS), text.search(SECRET_NAME), text.search(ENV_GENERIC)];
  const found = offsets.filter((offset) => offset !== -1);
  return found.length > 0 ? Math.min(...found) : -1;
}

/** S-I3: names of environment variables and API keys the files read or mention. */
export function collectEnvironment(text: string, names: Set<string>): boolean {
  for (const match of text.matchAll(ENV_ACCESS)) {
    const name = match.slice(1).find((group) => group !== undefined);
    if (name && !SYSTEM_ENV_VARS.has(name.toUpperCase())) names.add(name);
  }
  for (const match of text.matchAll(SECRET_NAME)) names.add(match[0]);
  return ENV_GENERIC.test(text);
}

/** S-I4: the `allowed-tools` field of a SKILL.md frontmatter block. */
export function allowedToolsHit(text: string): Hit | null {
  const split = splitFrontmatter(text);
  if (!split.ok) return null;
  const lines = split.frontmatter.yaml.split("\n");
  const index = lines.findIndex((line) => /^allowed-tools[ \t]*:/.test(line));
  if (index === -1) return null;
  let value = (lines[index] as string).replace(/^allowed-tools[ \t]*:[ \t]*/, "");
  if (value === "") {
    const items: string[] = [];
    for (const line of lines.slice(index + 1)) {
      if (!/^[ \t]+\S/.test(line)) break;
      items.push(line.trim().replace(/^-[ \t]*/, ""));
    }
    value = items.join(" ");
  }
  return {
    line: index + 2,
    message: () => `Declares allowed-tools: "${sanitizeExcerpt(value)}"`,
  };
}
