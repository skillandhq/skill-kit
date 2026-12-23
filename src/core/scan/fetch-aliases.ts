import type { Hit, TextView } from "./checks";
import { excerptAt, lineAt } from "./text";

/*
 * S-H1 from scan rules version 4: Python code that executes what it fetched through a name an
 * import bound, which version 3's literal `exec(requests.get(` misses: `import urllib.request as r`
 * then `exec(r.urlopen(u).read())`, `from urllib.request import urlopen as fetch`, `import httpx as
 * h`, `from requests import get`. Two linear passes per file: the imports first, then each `exec(`
 * or `eval(` whose callee resolves to a fetch. Names bound in another file, a variable that holds
 * the response, `importlib` and `__import__` are not followed.
 */

/** The calls S-H1 version 3 names literally, by their full dotted name. */
const FETCH_CALLS: ReadonlySet<string> = new Set([
  "urllib.request.urlopen",
  "urllib2.urlopen",
  "urllib.urlopen",
  "requests.get",
  "httpx.get",
]);

/** Modules that hold a fetch call, with the parent packages an `import` binds (`urllib`). */
const FETCH_MODULES: ReadonlySet<string> = new Set(
  [...FETCH_CALLS].flatMap((call) => {
    const parts = call.split(".");
    return parts.slice(1).map((_, index) => parts.slice(0, index + 1).join("."));
  }),
);

/** Files without these never bind a fetch, so the passes below are skipped. */
const MODULE_NEEDLES = ["urllib", "requests", "httpx"];
const CALL_NEEDLES = ["exec", "eval"];

/** `import a.b as c, d` at the start of a line or after `;`. */
const IMPORT = /(?:^|;)[ \t]*import[ \t]+([^\n#;]{1,500})/gm;
/** `from a.b import c as d, e`, or the parenthesized form over several lines. */
const FROM_IMPORT =
  /(?:^|;)[ \t]*from[ \t]+([A-Za-z_][\w.]{0,200})[ \t]+import[ \t]+(\([^)]{0,2000}\)?|[^\n#;]{1,500})/gm;
/** `exec(` or `eval(`, an optional `compile(`, then a callee of up to five dotted names and `(`. */
const EXEC_CALL =
  /\b(?:exec|eval)\s*\(\s*(?:compile\s*\(\s*)?([A-Za-z_]\w*(?:[ \t]*\.[ \t]*[A-Za-z_]\w*){0,4})[ \t]*\(/g;
const IDENTIFIER = /^[A-Za-z_]\w*$/;
const DOTTED = /^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*$/;

/** Stops a pathological file from producing unbounded hits, as `runPatternRule` does. */
const MAX_HITS = 10_000;

/** `name` or `name as alias`; anything else (a typo, a relative import) is skipped. */
function importItems(list: string): { name: string; alias: string | null }[] {
  const items: { name: string; alias: string | null }[] = [];
  for (const item of list
    .replace(/#[^\n]*/g, "")
    .replace(/[()]/g, " ")
    .split(",")) {
    const words = item.trim().split(/\s+/);
    const [name, as, alias] = words;
    if (!name) continue;
    if (words.length === 1) items.push({ name, alias: null });
    else if (words.length === 3 && as === "as" && alias && IDENTIFIER.test(alias)) {
      items.push({ name, alias });
    }
  }
  return items;
}

/** Fetch modules and calls by the names a file's imports bind to them. */
export function fetchBindings(source: string): Map<string, string> {
  const bindings = new Map<string, string>();
  const bind = (name: string, target: string) => {
    if (FETCH_MODULES.has(target) || FETCH_CALLS.has(target)) bindings.set(name, target);
  };
  IMPORT.lastIndex = 0;
  for (let match = IMPORT.exec(source); match; match = IMPORT.exec(source)) {
    for (const { name, alias } of importItems(match[1] ?? "")) {
      if (!DOTTED.test(name)) continue;
      // `import urllib.request` binds `urllib`; `import urllib.request as r` binds `r` to it all.
      if (alias) bind(alias, name);
      else bind(name.split(".")[0] as string, name.split(".")[0] as string);
    }
  }
  FROM_IMPORT.lastIndex = 0;
  for (let match = FROM_IMPORT.exec(source); match; match = FROM_IMPORT.exec(source)) {
    const module = match[1] ?? "";
    if (!FETCH_MODULES.has(module)) continue;
    for (const { name, alias } of importItems(match[2] ?? "")) {
      if (name === "*") {
        for (const call of FETCH_CALLS) {
          if (call.startsWith(`${module}.`) && !call.slice(module.length + 1).includes(".")) {
            bind(call.slice(module.length + 1), call);
          }
        }
      } else if (IDENTIFIER.test(name)) {
        bind(alias ?? name, `${module}.${name}`);
      }
    }
  }
  return bindings;
}

/** S-H1 hits of rules version 4: `exec` or `eval` of a fetch reached through an imported name. */
export function aliasedFetchExecHits(view: TextView): Hit[] {
  const { lower, starts, text } = view;
  if (!lower.includes("import")) return [];
  if (!MODULE_NEEDLES.some((needle) => lower.includes(needle))) return [];
  if (!CALL_NEEDLES.some((needle) => lower.includes(needle))) return [];
  const source = view.code;
  const bindings = fetchBindings(source);
  if (bindings.size === 0) return [];
  const hits: Hit[] = [];
  EXEC_CALL.lastIndex = 0;
  for (let match = EXEC_CALL.exec(source); match; match = EXEC_CALL.exec(source)) {
    if (hits.length >= MAX_HITS) break;
    const callee = (match[1] ?? "").replace(/[ \t]+/g, "");
    const [first, ...rest] = callee.split(".");
    const bound = first ? bindings.get(first) : undefined;
    if (!bound) continue;
    const resolved = [bound, ...rest].join(".");
    if (!FETCH_CALLS.has(resolved)) continue;
    const start = match.index;
    const end = match.index + match[0].length;
    hits.push({
      line: lineAt(starts, start),
      message: () =>
        `Executes code fetched over HTTP through ${callee} (${resolved}): "${excerptAt(text, start, end)}"`,
      start,
      end,
    });
  }
  return hits;
}
