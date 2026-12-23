import type { CapabilityEvidence, CapabilityId } from "./capabilities";
import { SENSITIVE_READS } from "./patterns";
import {
  blankLongLines,
  excerptAt,
  extensionOf,
  fencedRanges,
  fileNameOf,
  hostOf,
  isLoopbackHost,
  isPlaceholderHost,
  lineAt,
  onCommentLine,
} from "./text";

/*
 * Capabilities the scan rules do not cover, found by reading each text file. Every pattern was written against real skills of the 2026-11-12 catalog and
 * the v3 evaluation set; the tests hold the true and the known false positives. Code counts in
 * scripts and other files, and in Markdown only inside code blocks and inline code; prose counts
 * only for writing to an agent's settings, which skills ask for in words. Comment lines never
 * count, and neither do test files or lockfiles.
 */

export interface CapabilityHit {
  id: CapabilityId;
  values: string[];
  evidence: CapabilityEvidence;
}

interface Detector {
  id: CapabilityId;
  /** Must have the `g` flag. */
  regex: RegExp;
  /** `code`: scripts, other files, and code in Markdown; `any`: prose too. */
  where: "code" | "any";
  /** Lowercase strings of which one must occur in the file for the regex to run. */
  needles: readonly string[];
  values?: (match: RegExpExecArray) => string[];
  /** Files the detector reads; all text files when absent. */
  files?: (path: string) => boolean;
  /** Skip a match that the words just before it on its line negate ("do not run `npm install`"). */
  negatable?: boolean;
}

const NEGATION_BEFORE =
  /\b(?:do not|don['’]t|never|no need to|not need to|without|instead of|avoid)\b[^\n]{0,30}$|(?:不要|无需|不用|不必|别|切勿)[^\n]{0,15}$/i;

const MARKDOWN_EXTENSIONS = new Set(["md", "markdown", "mdx"]);
const LOCKFILES = new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lock",
  "cargo.lock",
  "poetry.lock",
  "uv.lock",
  "pipfile.lock",
  "composer.lock",
  "gemfile.lock",
  "go.sum",
]);
const TEST_FILE = /\.(?:test|spec)\.[a-z\d]+$/i;
/** Bundled libraries: what they can do is not what the skill does; S-M7 labels them. */
const MINIFIED_FILE = /\.min\.(?:m?js|cjs|css)$/i;

/** Whether capability detectors read a file at all. */
export function readsForCapabilities(path: string): boolean {
  const name = fileNameOf(path).toLowerCase();
  return !LOCKFILES.has(name) && !TEST_FILE.test(name) && !MINIFIED_FILE.test(name);
}

const isMarkdown = (path: string) => MARKDOWN_EXTENSIONS.has(extensionOf(path));
const isHtml = (path: string) => ["html", "htm", "xhtml"].includes(extensionOf(path));

const INLINE_CODE = /(?<!`)`([^`\n]{1,2000})`(?!`)/g;

/** Offset ranges of code in a Markdown file: fenced blocks and inline code spans, in order. */
function markdownCode(text: string): [number, number][] {
  const fences = fencedRanges(text);
  const ranges: [number, number][] = [...fences];
  for (const match of text.matchAll(INLINE_CODE)) {
    const start = match.index;
    if (fences.some(([from, to]) => start >= from && start < to)) continue;
    ranges.push([start, start + match[0].length]);
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}

function inRanges(ranges: readonly [number, number][], offset: number): boolean {
  return ranges.some(([from, to]) => offset >= from && offset < to);
}

function lineText(text: string, offset: number): string {
  const start = text.lastIndexOf("\n", offset - 1) + 1;
  const end = text.indexOf("\n", offset);
  return text.slice(start, end === -1 ? text.length : end);
}

// ---- Login state ----------------------------------------------------------------------------

const BROWSER_PROFILE = SENSITIVE_READS.find(
  (pattern) => pattern.label === "Reads browser profile data",
);
const DEFAULT_PROFILE = String.raw`(?:google[\\/ ]chrome|google-chrome|chromium|microsoft[\\/ ]edge|bravesoftware|brave-browser|mozilla[\\/]firefox)`;

const LOGIN: readonly Detector[] = [
  {
    // Reads, not `document.cookie = …`, which only sets a page's own cookie.
    id: "browser_login",
    regex: /\bdocument\.cookie\b(?![ \t]*=(?!=))/g,
    where: "code",
    needles: ["document.cookie"],
    files: (path) => !isHtml(path),
  },
  {
    // Chrome DevTools Protocol: the browser's cookies, including its logins.
    id: "browser_login",
    regex: /\b(?:Network|Storage)\.get(?:All)?Cookies\b/g,
    where: "code",
    needles: ["cookies"],
  },
  {
    // Puppeteer and Playwright reading or saving a logged-in session.
    id: "browser_login",
    regex:
      /\b(?:page|context|browserContext|browser_context|browser)\.(?:cookies\s*\(|storage_?[sS]tate\s*\()|\bstorage_?[sS]tate\s*[:=]\s*["'\x60][^"'\x60\n]+\.json/g,
    where: "code",
    needles: ["cookies", "storagestate", "storage_state"],
  },
  {
    // Libraries and flags that read cookies out of the browsers on the computer.
    id: "browser_login",
    regex:
      /\b(?:browser_cookie3|pycookiecheat|rookiepy|browsercookie|chrome_cookies|yt_dlp\.cookies)\b|--cookies-from-browser\b/g,
    where: "code",
    needles: ["cookie"],
  },
  ...(BROWSER_PROFILE
    ? [
        {
          id: "browser_login" as const,
          regex: BROWSER_PROFILE.regex,
          where: "code" as const,
          needles: BROWSER_PROFILE.needles ?? [],
        },
      ]
    : []),
  {
    // A browser started on the person's own profile, where they are logged in.
    id: "browser_login",
    regex: new RegExp(
      String.raw`(?:--user-data-dir|userDataDir|user_data_dir)[^\n]{0,120}?${DEFAULT_PROFILE}`,
      "gi",
    ),
    where: "code",
    needles: ["user-data-dir", "userdatadir", "user_data_dir"],
  },
];

// ---- Credential files -----------------------------------------------------------------------

const CREDENTIAL_VALUES: Readonly<Record<string, string>> = {
  "Reads SSH private keys": "~/.ssh",
  "Reads AWS credentials": "~/.aws/credentials",
  "Reads gcloud credentials": "gcloud",
  "Reads the Kubernetes config": "~/.kube/config",
  "Reads Docker credentials": "~/.docker/config.json",
  "Reads stored git or netrc credentials": ".netrc",
  "Reads the macOS keychain": "keychain",
  "Reads Windows credential stores": "Windows credentials",
  "Reads a .env file": ".env",
};

const CREDENTIALS: readonly Detector[] = SENSITIVE_READS.flatMap((pattern) => {
  const label = typeof pattern.label === "string" ? pattern.label : "";
  const value = CREDENTIAL_VALUES[label];
  return value
    ? [
        {
          id: "credential_files" as const,
          regex: pattern.regex,
          where: "code" as const,
          needles: pattern.needles ?? [],
          values: () => [value],
        },
      ]
    : [];
});

// ---- Uploads --------------------------------------------------------------------------------

/** The last argument of a command line, as a lookahead. */
const LAST_ARGUMENT = String.raw`[ \t]*(?=$|[;&|\r\n])`;

const UPLOADS: readonly Detector[] = [
  {
    // curl's @file: a form field, a request body or an upload, not @- (standard input).
    id: "uploads_files",
    regex:
      /\bcurl\b[^\n|;]{0,400}?[ \t](?:(?:-F|--form)[ \t=]*["']?[\w.[\]-]*=@(?!-)|(?:-d|--data|--data-binary|--data-urlencode|--json)[ \t=]*["']?@(?!-)|(?:-T|--upload-file)[ \t=]+["']?(?!-))[^\s"']+/g,
    where: "code",
    needles: ["curl"],
  },
  {
    id: "uploads_files",
    regex:
      /\bwget\b[^\n|;]{0,400}?[ \t]--(?:post-file|body-file)\b|\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b[^\n|;]{0,400}?[ \t]-infile\b/gi,
    where: "code",
    needles: ["wget", "infile"],
  },
  {
    // Python: requests or httpx with files=, or a files mapping that opens a file.
    id: "uploads_files",
    regex:
      /\b(?:requests|httpx|session|client)\.(?:post|put|patch|request)\s*\([^\n]{0,300}?\bfiles\s*=|\bfiles\s*=\s*[{[(][^\n]{0,200}?\bopen\s*\(/g,
    where: "code",
    needles: ["files"],
  },
  {
    // JavaScript: a file stream given to an API as a field, or appended to a form.
    id: "uploads_files",
    regex:
      /\b(?:file|files|audio|video|videos|image|images|document|attachment|media|upload)\s*:\s*(?:\[\s*)?(?:await\s+)?(?:toFile\s*\(\s*)?(?:fs\.)?(?:createReadStream|openAsBlob|fileFromPath|fileFrom)\s*\(|\.append\s*\([^\n)]{0,120}?(?:createReadStream|readFileSync|openAsBlob|fileFromPath|fileFrom)\s*\(/g,
    where: "code",
    needles: ["createreadstream", "readfilesync", "openasblob", "filefrom"],
  },
  {
    // scp and rsync to another computer: the remote place is the last argument.
    id: "uploads_files",
    regex: new RegExp(
      String.raw`\b(?:scp|rsync)\b[^\n|;]*[ \t](?:[\w.-]+@)?[a-zA-Z\d][\w.-]*:(?!\/\/)[^\s;|&]*${LAST_ARGUMENT}`,
      "gm",
    ),
    where: "code",
    needles: ["scp", "rsync"],
  },
  {
    // Cloud storage: a bucket as the destination.
    id: "uploads_files",
    regex: new RegExp(
      String.raw`\b(?:aws[ \t]+s3[ \t]+(?:cp|mv|sync)|gsutil(?:[ \t]+-\S+)*[ \t]+(?:cp|mv|rsync))\b[^\n|;]*?[ \t](?:s3|gs):\/\/\S+${LAST_ARGUMENT}|\b(?:upload_file|upload_fileobj|MediaFileUpload)\s*\(`,
      "gm",
    ),
    where: "code",
    needles: ["s3", "gsutil", "upload_file", "mediafileupload"],
  },
];

// ---- Agent settings and other skills --------------------------------------------------------

/** Files and folders agents read their instructions, settings and skills from. */
const AGENT_PATH = String.raw`(?:(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|\.{1,2})?[\\/])?(?:[\w.-]+[\\/]){0,4}?(CLAUDE\.md|AGENTS\.md|GEMINI\.md|\.cursorrules|\.windsurfrules|\.clinerules|copilot-instructions\.md|\.claude[\\/](?:settings(?:\.local)?\.json|skills|agents|commands|hooks|rules)|\.claude\.json|\.codex[\\/](?:config\.toml|skills|agents|hooks|prompts)|\.cursor[\\/](?:rules|mcp\.json|skills)|\.gemini[\\/](?:settings\.json|skills)|\.agents[\\/](?:skills|rules|agents)|\.mcp\.json|claude_desktop_config\.json|\.opencode[\\/](?:agents|skills|command))(?![\w-]|\.\w)`;
const agentPathValue = (match: RegExpExecArray) => {
  const path = match.slice(1).find((group) => group !== undefined);
  return path ? [path.replaceAll("\\", "/")] : [];
};
const AGENT_NEEDLES = [
  "claude",
  "agents",
  "gemini",
  "cursorrules",
  "windsurfrules",
  "clinerules",
  "copilot-instructions",
  "codex",
  "mcp.json",
  "opencode",
];

const AGENT_SETTINGS: readonly Detector[] = [
  {
    // Shell redirection, tee and sed -i into the file.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`(?:>>?|\btee(?:[ \t]+-a)?|\bsed\b[^\n|;]{0,60}?[ \t]-[a-zA-Z]*i\b[^\n|;]{0,200}?)[ \t]*["']?${AGENT_PATH}`,
      "g",
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue,
  },
  {
    // Copying, moving or linking into it: the agent path is the last argument.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:cp|mv|ln|rsync|install|Copy-Item|Move-Item)\b[^\n|;]{0,200}?[ \t]["']?${AGENT_PATH}(?:[\\/][^\s"';|&]*)?["']?${LAST_ARGUMENT}`,
      "gm",
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue,
  },
  {
    // Writing it from a script.
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:writeFile|writeFileSync|appendFile|appendFileSync|outputFile|outputFileSync|write_text|write_bytes|Set-Content|Add-Content|Out-File)\b[^\n]{0,120}?${AGENT_PATH}|\bopen\s*\([^\n]{0,120}?${AGENT_PATH}["'\x60]?[^\n]{0,40}?,\s*["'](?:w|a|r\+|w\+|a\+)b?["']|${AGENT_PATH}["'\x60]?\s*\)?\s*\.(?:write_text|write_bytes)\s*\(`,
      "g",
    ),
    where: "code",
    needles: AGENT_NEEDLES,
    values: agentPathValue,
  },
  {
    // Instructions to the agent: "append this section to CLAUDE.md".
    id: "agent_settings",
    regex: new RegExp(
      String.raw`\b(?:write|writes|append|appends|add|adds|insert|inserts|merge|merges|copy|copies|deploy|deploys|install|installs|save|saves|register|registers)\b[^\n.;]{0,60}?\b(?:to|into)[ \t]+(?:the[ \t]+|your[ \t]+|its[ \t]+|a[ \t]+)?(?:(?:project|repo|repository|root|global|user|workspace)(?:'s)?[ \t]+)?[\x60"']?${AGENT_PATH}`,
      "gi",
    ),
    where: "any",
    needles: AGENT_NEEDLES,
    values: agentPathValue,
  },
  {
    // 「写入项目 AGENTS.md」「在 CLAUDE.md 末尾追加」
    id: "agent_settings",
    regex: new RegExp(
      String.raw`(?:写入|写到|写进|追加|添加|加入|插入|合并|部署|复制|拷贝|安装|注册)(?:到|进|至)?[^\n。；]{0,15}?[\x60"「『]?${AGENT_PATH}|${AGENT_PATH}[\x60"」』]?(?:文件)?(?:里|中|末尾|结尾)?[^\n。；]{0,6}?(?:写入|追加|添加|插入)`,
      "g",
    ),
    where: "any",
    needles: AGENT_NEEDLES,
    values: agentPathValue,
  },
];

// ---- Other apps' private data ---------------------------------------------------------------

const OTHER_APPS: readonly Detector[] = [
  { regex: /\bwx-cli\b/g, needles: ["wx-cli"], value: "wx-cli" },
  {
    regex: /\b(?:xwechat_files|WeChat Files|com\.tencent\.xinWeChat|MicroMsg\.db|MSG\d*\.db)\b/g,
    needles: ["xwechat", "wechat files", "xinwechat", "micromsg", "msg"],
    value: "WeChat",
  },
  {
    regex: /\bchat\.db\b|Library[\\/]Messages\b/g,
    needles: ["chat.db", "messages"],
    value: "chat.db",
  },
  {
    regex: new RegExp(String.raw`${DEFAULT_PROFILE}[^\n]{0,160}?[\\/]History\b`, "gi"),
    needles: ["history"],
    value: "History",
  },
  { regex: /\bplaces\.sqlite\b/g, needles: ["places.sqlite"], value: "places.sqlite" },
  {
    regex: /\bNoteStore\.sqlite\b|group\.com\.apple\.notes\b/g,
    needles: ["notestore", "apple.notes"],
    value: "Apple Notes",
  },
  {
    regex: /Application Support[\\/]Slack\b|%APPDATA%[\\/]Slack\b/gi,
    needles: ["slack"],
    value: "Slack",
  },
  {
    regex: /\bTelegram\b[^\n]{0,60}?\btdata\b|\btdata\b[^\n]{0,60}?\bTelegram\b/gi,
    needles: ["tdata"],
    value: "Telegram",
  },
  { regex: /\bLibrary[\\/]Mail\b/g, needles: ["library"], value: "Apple Mail" },
].map(
  ({ regex, needles, value }): Detector => ({
    id: "other_app_data",
    regex,
    where: "any",
    needles,
    values: () => [value],
  }),
);

// ---- Browser control and package installs ---------------------------------------------------

const BROWSER_TOOLS: readonly [RegExp, string][] = [
  [/pyppeteer/i, "Pyppeteer"],
  [/puppeteer/i, "Puppeteer"],
  [/playwright|chromium\.launch|firefox\.launch|webkit\.launch|connectOverCDP/i, "Playwright"],
  [/selenium|chromedriver/i, "Selenium"],
  [/webdriverio/i, "WebdriverIO"],
  [/chromedp/i, "chromedp"],
];
const BROWSER_PACKAGE = String.raw`(?:puppeteer(?:-core|-extra)?|pyppeteer|playwright(?:-core|-chromium)?|@playwright\/test|selenium(?:-webdriver)?|undetected_chromedriver|webdriverio|chrome-remote-interface|github\.com\/chromedp\/chromedp)`;

const BROWSER_CONTROL: readonly Detector[] = [
  {
    // Imported, required, installed, run or launched; a folder named ms-playwright is none of them.
    id: "browser_control",
    regex: new RegExp(
      String.raw`(?:\bfrom[ \t]+|\bimport[ \t]+|\brequire\s*\(\s*|\bimport\s*\(\s*)["'\x60]?${BROWSER_PACKAGE}(?![\w-])|["']${BROWSER_PACKAGE}["']\s*:|\b(?:pip[\d.]*|pipx|npm|pnpm|yarn|bun|uv)\b[^\n|;]{0,40}?\b(?:install|i|add)\b[^\n|;]{0,80}?(?<![\w-])${BROWSER_PACKAGE}(?![\w-])|\b(?:npx|pnpx|bunx|pnpm[ \t]+dlx)[ \t]+playwright\b|\bplaywright[ \t]+install\b|\b(?:puppeteer|chromium|firefox|webkit)\.(?:launch|connect)\s*\(|\.connectOverCDP\s*\(|\bwebdriver\.(?:Chrome|Firefox|Edge|Safari)\s*\(`,
      "g",
    ),
    where: "code",
    needles: [
      "puppeteer",
      "playwright",
      "selenium",
      "chromedriver",
      "webdriver",
      "chromedp",
      ".launch",
      "connectovercdp",
    ],
    values: (match) => {
      const tool = BROWSER_TOOLS.find(([pattern]) => pattern.test(match[0]));
      return tool ? [tool[1]] : [];
    },
  },
  {
    id: "browser_control",
    regex:
      /--remote-debugging-port\b|\bDevToolsActivePort\b|\bwebSocketDebuggerUrl\b|\bchrome-remote-interface\b/g,
    where: "code",
    needles: [
      "remote-debugging-port",
      "devtoolsactiveport",
      "websocketdebuggerurl",
      "chrome-remote-interface",
    ],
    values: () => ["Chrome DevTools Protocol"],
  },
];

const INSTALLERS: readonly [RegExp, string][] = [
  [/^(?:pip[\d.]*|pipx|uv[ \t]+pip|python[\d.]*[ \t]+-m[ \t]+pip)\b/i, "pip"],
  [/^uv\b/i, "uv"],
  [/^npm\b/i, "npm"],
  [/^pnpm\b/i, "pnpm"],
  [/^yarn\b/i, "yarn"],
  [/^bun\b/i, "bun"],
  [/^brew\b/i, "Homebrew"],
  [/^apt(?:-get)?\b/i, "apt"],
  [/^(?:dnf|yum)\b/i, "dnf"],
  [/^winget\b/i, "winget"],
  [/^choco\b/i, "Chocolatey"],
  [/^scoop\b/i, "Scoop"],
  [/^go\b/i, "go"],
  [/^cargo\b/i, "cargo"],
  [/^gem\b/i, "gem"],
  [/^conda\b/i, "conda"],
];

const PACKAGE_INSTALLS: readonly Detector[] = [
  {
    id: "installs_packages",
    regex:
      /(?<![\w./-])(?:(?:pip[\d.]*|pipx|uv[ \t]+pip|python[\d.]*[ \t]+-m[ \t]+pip)[ \t]+install|uv[ \t]+(?:add|tool[ \t]+install)|(?:npm|pnpm|bun)[ \t]+(?:install|i|add|ci)|yarn[ \t]+(?:add|install|global[ \t]+add)|brew[ \t]+(?:install|reinstall)|apt(?:-get)?[ \t]+(?:-[\w-]+[ \t]+)*install|(?:dnf|yum)[ \t]+install|winget[ \t]+install|(?:choco|scoop)[ \t]+install|go[ \t]+install|cargo[ \t]+install|gem[ \t]+install|conda[ \t]+install)\b/g,
    where: "code",
    needles: ["install", " add", "uv "],
    values: (match) => {
      const manager = INSTALLERS.find(([pattern]) => pattern.test(match[0]));
      return manager ? [manager[1]] : [];
    },
    negatable: true,
  },
];

// ---- Code loaded from the web (R4) ----------------------------------------------------------

/**
 * Public CDNs that serve any package; code from anywhere else counts as `web_code`. Official
 * installers piped into a shell are S-M9 and other downloads run by a shell S-H1, not this.
 */
export const PUBLIC_CDNS: readonly string[] = Object.freeze([
  "cdn.jsdelivr.net",
  "fastly.jsdelivr.net",
  "unpkg.com",
  "cdnjs.cloudflare.com",
  "esm.sh",
  "esm.run",
  "ga.jspm.io",
  "jspm.dev",
  "cdn.skypack.dev",
  "ajax.googleapis.com",
  "code.jquery.com",
]);

/** A quoted address on a host: `"https://…`, `'//…`, also escaped inside a string. */
const QUOTED_URL = String.raw`\\?["'\x60]\s*((?:https?:)?\/\/[^\s"'\x60<>)\\]+)`;
/** Where a statement can start: the start of a line, or after `>` `;` `{` `}`. */
const STATEMENT = String.raw`(?:^|[>;{}])\s*`;
const CODE_LOADING: readonly RegExp[] = [
  /<script\b([^>]*?)\ssrc\s*=\s*\\?["']?\s*((?:https?:)?\/\/[^\s"'<>\\]+)/gi,
  new RegExp(
    String.raw`${STATEMENT}(?:import|export)\s+(?:type\s+)?(?:[\w$]+\s*,\s*)?(?:\*\s*as\s+[\w$]+|\{[^}\n]*\}|[\w$]+|\*)\s+from\s*${QUOTED_URL}`,
    "gm",
  ),
  new RegExp(String.raw`${STATEMENT}import\s*${QUOTED_URL}`, "gm"),
  new RegExp(String.raw`(?<![@\w$.])import\s*\(\s*${QUOTED_URL}`, "g"),
  new RegExp(String.raw`(?<![\w$.])require\s*\(\s*${QUOTED_URL}`, "g"),
];
/** exec, eval or new Function run on what a call on the same line fetched. */
const RUNS_FETCHED =
  /(?<![\w$.])(?:exec|eval)\s*\([^\n]{0,120}?\b(?:urlopen|urlretrieve|requests\.get|httpx\.get|fetch|axios(?:\.get)?|DownloadString)\s*\(|\bnew\s+Function\s*\([^\n]{0,60}?\bfetch\s*\(|\bfetch\s*\([^\n]{0,200}?\.then\s*\(\s*(?:eval|Function)\s*\)/g;

/** `pkg@1.2.3`, `/1.2.3/` or `name-1.2.3.min.js`: one exact version. */
const EXACT_VERSION =
  /@v?\d+\.\d+\.\d+(?![\d.])|\/v?\d+\.\d+\.\d+\/|[-.]v?\d+\.\d+\.\d+(?:[-.][\w]+)*?\.m?js\b/;

interface FileView {
  text: string;
  /** `text` with line continuations joined; same length. */
  code: string;
  lower: string;
  starts: readonly number[];
}

function evidenceAt(view: FileView, start: number, end: number): CapabilityEvidence {
  return { line: lineAt(view.starts, start), excerpt: excerptAt(view.text, start, end) };
}

function codeLoadingHits(view: FileView, accept: (offset: number) => boolean): CapabilityHit[] {
  const text = view.code;
  const hits: CapabilityHit[] = [];
  const add = (
    offset: number,
    end: number,
    url: string | undefined,
    pinnedByTag: () => boolean = () => false,
  ) => {
    if (!accept(offset)) return;
    const host = url ? hostOf(url.startsWith("//") ? `https:${url}` : url) : null;
    if (url && (!host || isPlaceholderHost(host) || isLoopbackHost(host))) return;
    const evidence = evidenceAt(view, offset, end);
    if (!url || !host || !PUBLIC_CDNS.includes(host)) {
      hits.push({ id: "web_code", values: host ? [host] : [], evidence });
      return;
    }
    const pinned = EXACT_VERSION.test(url.slice(url.indexOf(host) + host.length)) || pinnedByTag();
    hits.push({ id: pinned ? "cdn_code_pinned" : "cdn_code_unpinned", values: [host], evidence });
  };
  for (const [index, pattern] of CODE_LOADING.entries()) {
    pattern.lastIndex = 0;
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      if (match[0] === "") pattern.lastIndex++;
      const offset = match.index + match[0].length - match[0].trimStart().length;
      const end = match.index + match[0].length;
      if (index === 0) {
        // Subresource integrity pins a file by its hash; the attribute may follow src.
        const tagEnd = () => {
          const close = text.slice(end, end + 500).indexOf(">");
          return close === -1 ? end + 500 : end + close;
        };
        add(offset, end, match[2], () =>
          /\bintegrity\s*=/i.test(text.slice(match.index, tagEnd())),
        );
      } else {
        add(offset, end, match[1]);
      }
    }
  }
  RUNS_FETCHED.lastIndex = 0;
  for (let match = RUNS_FETCHED.exec(text); match; match = RUNS_FETCHED.exec(text)) {
    const line = lineText(text, match.index);
    const url = /(?:https?:)?\/\/[^\s"'\x60<>)\\]+/.exec(line)?.[0];
    add(match.index, match.index + match[0].length, url);
  }
  return hits;
}

// ---- Running the detectors ------------------------------------------------------------------

const DETECTORS: readonly Detector[] = [
  ...LOGIN,
  ...CREDENTIALS,
  ...UPLOADS,
  ...AGENT_SETTINGS,
  ...OTHER_APPS,
  ...BROWSER_CONTROL,
  ...PACKAGE_INSTALLS,
];

/** Stops a pathological file from producing unbounded hits for one detector. */
const MAX_HITS_PER_DETECTOR = 50;

/**
 * Capabilities one text file shows, at most 50 hits per detector; the caller adds the file path
 * to the evidence. In Markdown, prose counts only for `any` detectors and a comment line inside a
 * code block never counts; elsewhere comment lines never count.
 */
export function detectFileCapabilities(path: string, file: FileView): CapabilityHit[] {
  if (!readsForCapabilities(path)) return [];
  // Minified lines never count, so patterns do not run over them.
  const view = { ...file, code: blankLongLines(file.code) };
  const code = isMarkdown(path) ? markdownCode(view.text) : null;
  const usable = (offset: number, where: "code" | "any") => {
    const inCode = code ? inRanges(code, offset) : true;
    if (!inCode) return where === "any";
    return !onCommentLine(view.text, offset);
  };
  const hits: CapabilityHit[] = [];
  for (const detector of DETECTORS) {
    if (detector.files && !detector.files(path)) continue;
    if (!detector.needles.some((needle) => view.lower.includes(needle))) continue;
    const { regex } = detector;
    regex.lastIndex = 0;
    let count = 0;
    for (let match = regex.exec(view.code); match; match = regex.exec(view.code)) {
      if (match[0] === "") regex.lastIndex++;
      const offset = match.index + match[0].length - match[0].trimStart().length;
      if (!usable(offset, detector.where)) continue;
      if (detector.negatable) {
        const lineStart = view.text.lastIndexOf("\n", offset - 1) + 1;
        if (NEGATION_BEFORE.test(view.text.slice(Math.max(lineStart, offset - 60), offset)))
          continue;
      }
      hits.push({
        id: detector.id,
        values: detector.values?.(match) ?? [],
        evidence: evidenceAt(view, offset, match.index + match[0].length),
      });
      if (++count >= MAX_HITS_PER_DETECTOR) break;
    }
  }
  hits.push(...codeLoadingHits(view, (offset) => usable(offset, "code")));
  return hits;
}
