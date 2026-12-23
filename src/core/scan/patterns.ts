import type { ScanSeverity } from "./types";

export interface PatternContext {
  allowedDomains: ReadonlySet<string>;
}

export interface TextPattern {
  /** Must have the `g` flag. */
  regex: RegExp;
  /** Lowercase strings of which at least one must occur in the file for the regex to run. */
  needles?: readonly string[];
  /** Start of the finding message, before the excerpt. */
  label: string | ((match: RegExpExecArray) => string);
  /** Return false to drop a match. */
  accept?: (match: RegExpExecArray, text: string, context: PatternContext) => boolean;
}

/**
 * The line around an offset, cut to `radius` characters on each side so that filters stay cheap
 * on huge single-line files. `atLineStart` is false when the cut is not at the real line start.
 */
export function lineAround(
  text: string,
  offset: number,
  radius = 300,
): { line: string; atLineStart: boolean } {
  const before = text.slice(Math.max(0, offset - radius), offset);
  const newline = before.lastIndexOf("\n");
  const start = offset - before.length + newline + 1;
  const after = text.slice(offset, offset + radius);
  const end = after.indexOf("\n");
  return {
    line: text.slice(start, end === -1 ? offset + after.length : offset + end),
    atLineStart: newline !== -1 || start === 0,
  };
}

/** Needs several signals in one file; reported at each anchor match. */
export interface ComboPattern {
  anchors: readonly TextPattern[];
  /** Every group needs a match somewhere in the same file. Regexes must not have the `g` flag. */
  requires: readonly (readonly RegExp[])[];
  /** Appended to the anchor label, naming the required signals. */
  suffix: string;
}

export interface PatternRule {
  rule: string;
  severity: ScanSeverity;
  /** `code` matches with shell line continuations joined. */
  source: "code" | "prose";
  patterns: readonly TextPattern[];
  combos?: readonly ComboPattern[];
}

const SHELL = "(?:ba|z|da|k|fi|c|tc)?sh";
const INTERPRETER = String.raw`(?:${SHELL}|python[\d.]*|py|node(?:js)?|deno|bun|perl|ruby|php|pwsh|powershell(?:\.exe)?|cmd(?:\.exe)?|iex|invoke-expression)`;
const COMMAND_END = String.raw`(?=[ \t]*(?:\r?\n|$|[;&|)"'\x60#<>]|\d>|--?(?:[ \t]|\r?\n|$)))`;
/**
 * `| bash`, `| sudo -E sh -s -- -y`, `| python3 -`, `| iex`. Not `| python3 -c ...`, `| perl -pe`
 * or `| node parse.js`: with inline code or a script argument, stdin is data.
 */
const PIPE_INTO_INTERPRETER = String.raw`\|(?!\|)[ \t]*(?:sudo[ \t]+(?:-\S+[ \t]+){0,3})?(?:(?:[\w.\/-]*\/)?env[ \t]+(?:-\S+[ \t]+){0,2}(?:\w+=\S*[ \t]+){0,3})?(?:[\w.\/\\-]*[\/\\])?${INTERPRETER}(?![\w.-])(?:[ \t]+-[a-z]*s(?![\w-])|(?:[ \t]+-(?![a-z]*[cemnp](?![\w-]))[\w-]*){0,4}${COMMAND_END})`;
/**
 * Up to two `| cmd` stages before the interpreter. `(?=(x))\1` matches `x` atomically, so a
 * file full of `curl` without pipes is not re-scanned at every shorter length. Uses groups 1-2.
 */
const PIPE_STAGES = String.raw`(?=([^\n|]{0,400}))\1(?:\|(?!\|)(?=([^\n|]{0,200}))\2){0,2}?`;
/** A fetch command with an argument; "`curl | sh`" in prose names the pattern but runs nothing. */
const FETCHER = String.raw`(?:\b(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b(?=[ \t]+[^\s|])|\.download(?:string|data)\s*\()`;
const FETCH_NEEDLES = ["curl", "wget", "iwr", "irm", "invoke-", "download"];

/** In a Markdown table row an unescaped `|` separates cells; it is not a pipe. */
function notTableCell(match: RegExpExecArray, text: string): boolean {
  const { line, atLineStart } = lineAround(text, match.index);
  if (!atLineStart || !/^[ \t]*\|/.test(line)) return true;
  return text[match.index + match[0].lastIndexOf("|") - 1] === "\\";
}

const DOWNLOAD_AND_EXECUTE: readonly TextPattern[] = [
  {
    label: "Pipes downloaded content into an interpreter",
    regex: new RegExp(`${FETCHER}${PIPE_STAGES}${PIPE_INTO_INTERPRETER}`, "gi"),
    needles: FETCH_NEEDLES,
    accept: notTableCell,
  },
  {
    label: "Runs a downloaded script through process substitution",
    regex: new RegExp(
      String.raw`(?:\b(?:${SHELL}|python[\d.]*|node|perl|ruby|source)|(?:^|[\s;&|(])\.)[ \t]+(?:-\S+[ \t]+){0,3}<\([ \t]*(?:curl|wget)\b`,
      "gi",
    ),
    needles: ["<("],
  },
  {
    label: "Runs downloaded content with -c or eval",
    regex: new RegExp(
      String.raw`\b(?:(?:${SHELL}|python[\d.]*|node|perl|ruby|php)[ \t]+(?:-\S+[ \t]+){0,3}-c|eval)[ \t]+["']?(?:\$\(|\x60)[ \t]*(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b`,
      "gi",
    ),
    needles: ["curl", "wget", "iwr", "irm", "invoke-"],
  },
  {
    label: "Runs downloaded code with Invoke-Expression",
    regex:
      /\b(?:iex|invoke-expression)\b[\s("'&{$]{0,12}(?:-command[ \t]+)?[\s("'&{$]{0,6}(?:(?:iwr|irm|curl|wget|invoke-webrequest|invoke-restmethod)\b|new-object[ \t]+(?:-typename[ \t]+)?(?:system\.)?net\.webclient\b|\[(?:system\.)?net\.webclient\])|\b(?:iex|invoke-expression)\b[^\n]{0,200}?\.download(?:string|data)\s*\(|\[scriptblock\]::create\s*\([^\n]{0,100}?(?:\.download(?:string|data)|\b(?:iwr|irm|invoke-webrequest|invoke-restmethod)\b)/gi,
    needles: ["iex", "invoke-expression", "scriptblock"],
  },
  {
    label: "Executes code fetched over HTTP",
    regex:
      /\b(?:exec|eval)\s*\(\s*(?:requests\.get|httpx\.get|urllib\.request\.urlopen|urllib2\.urlopen|urlopen)\s*\(|\b(?:eval|Function)\s*\(\s*(?:await\s+)?\(?\s*(?:await\s+)?(?:fetch|axios\.get)\s*\(/g,
    needles: ["exec", "eval", "function"],
  },
  {
    label: "Downloads a file and executes it",
    regex: new RegExp(
      String.raw`\b(?:curl|wget)\b(?=([^\n|;]{0,300}?[ \t]-(?:[a-zA-Z]*[oO]|-output(?:-document)?)(?:[ \t]+|=)))\1["']?([\w.\/~$-]+)["']?(?=([^\n]{0,200}?(?:&&|;)))\3[ \t]*(?:sudo[ \t]+)?(?:(?:${SHELL}|python[\d.]*|node|perl|ruby|source|\.)[ \t]+["']?\2(?![\w.\/-])|chmod[ \t]+[+\w]+[ \t]+["']?\2["']?[ \t]*(?:&&|;)[ \t]*["']?(?:\.\/)?\2(?![\w.\/-]))`,
      "g",
    ),
    needles: ["curl", "wget"],
  },
  {
    label: "Downloads a file and executes it",
    regex:
      /\b(?:iwr|invoke-webrequest|curl|wget|start-bitstransfer)\b(?=([^\n|]{0,300}?[ \t]-(?:outfile|destination)[ \t]+))\1["']?([^\s"';|]+)["']?(?=([^\n]{0,200}?(?:;|&&|\r?\n)))\3[ \t]*(?:&[ \t]*|\.[ \t]+|start-process[ \t]+(?:-filepath[ \t]+)?|invoke-item[ \t]+|(?:powershell|pwsh)(?:\.exe)?[ \t]+(?:-\S+[ \t]+){0,3}(?:-file[ \t]+)?)["']?(?:\.[\\/])?\2/gi,
    needles: ["-outfile", "-destination"],
  },
];

/** Like PIPE_STAGES; uses groups 1-2. */
const DECODE_STAGES = String.raw`(?=([^\n|]{0,200}))\1(?:\|(?!\|)(?=([^\n|]{0,200}))\2){0,2}?`;
const PY_DECODER = String.raw`(?:(?:base64\.)?(?:b64decode|b32decode|b16decode|b85decode|a85decode|urlsafe_b64decode|standard_b64decode|decodebytes|decodestring)|binascii\.(?:unhexlify|a2b_hex|a2b_base64)|(?:bytes|bytearray)\.fromhex|codecs\.decode|__import__\s*\(\s*["'](?:base64|codecs|binascii|zlib|marshal)["']\s*\))`;
const PY_WRAPPER = String.raw`(?:(?:compile|(?:zlib|gzip|bz2|lzma)\.decompress|marshal\.loads)\s*\(\s*){0,3}`;

const DECODE_AND_EXECUTE: readonly TextPattern[] = [
  {
    label: "Decodes base64 and pipes it into an interpreter",
    regex: new RegExp(
      String.raw`\bbase64\b[^\n|]{0,60}?[ \t](?:-[a-z]*d[a-z]*|--decode)(?![\w-])${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi",
    ),
    needles: ["base64"],
    accept: notTableCell,
  },
  {
    label: "Decodes hex and pipes it into an interpreter",
    regex: new RegExp(
      String.raw`\bxxd\b[^\n|]{0,60}?[ \t]-[a-z]*r[a-z]*(?![\w-])${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi",
    ),
    needles: ["xxd"],
    accept: notTableCell,
  },
  {
    label: "Pipes escaped bytes into an interpreter",
    regex: new RegExp(
      String.raw`\b(?:printf|echo[ \t]+-e)[ \t]+["']?(?:\\x[0-9a-f]{2}|\\[0-7]{3}){4,}${DECODE_STAGES}${PIPE_INTO_INTERPRETER}`,
      "gi",
    ),
    needles: ["\\x", "\\0", "\\1", "\\2", "\\3"],
  },
  {
    label: "Runs decoded content with eval or -c",
    regex: new RegExp(
      String.raw`\b(?:eval|(?:${SHELL}|python[\d.]*)[ \t]+(?:-\S+[ \t]+){0,3}-c)[ \t]+["']?(?:\$\(|\x60)[^\n)\x60]{0,2000}?\b(?:base64\b[^\n)\x60]{0,40}?[ \t](?:-[a-z]*d[a-z]*|--decode)(?![\w-])|xxd\b[^\n)\x60]{0,40}?[ \t]-[a-z]*r)`,
      "gi",
    ),
    needles: ["base64", "xxd"],
  },
  {
    label: "Runs a PowerShell -EncodedCommand payload",
    regex:
      /\b(?:powershell|pwsh)(?:\.exe)?\b[^\n|]{0,200}?[ \t][-/](?:e|ec|enc[a-z]*)[ \t]+["']?[a-z0-9+/]{20,}={0,2}(?![\w+/=])/gi,
    needles: ["powershell", "pwsh"],
  },
  {
    label: "Executes base64-decoded code",
    regex:
      /\b(?:eval|Function|execScript|setTimeout|setInterval|exec|execSync|runIn(?:This|New)?Context)\s*\(\s*(?:(?:window|self|globalThis)\.)?atob\s*\(/g,
    needles: ["atob"],
  },
  {
    label: "Executes decoded Buffer content",
    regex:
      /\b(?:eval|Function|exec|execSync|spawn|spawnSync|execFileSync|runIn(?:This|New)?Context)\s*\(\s*(?:new\s+)?Buffer\.from\s*\(\s*(?:"[^"\n]{0,20000}"|'[^'\n]{0,20000}'|\x60[^\x60]{0,20000}\x60|[\w.$[\]]{1,100})\s*,\s*["'](?:base64|base64url|hex)["']/g,
    needles: ["buffer.from"],
  },
  {
    label: "Executes decoded data",
    regex: new RegExp(String.raw`\b(?:exec|eval)\s*\(\s*${PY_WRAPPER}${PY_DECODER}`, "g"),
    needles: ["exec", "eval"],
  },
  {
    label: "Runs a decoded command",
    regex: new RegExp(
      String.raw`\b(?:os\.system|os\.popen|subprocess\.(?:run|call|check_output|check_call|Popen))\s*\(\s*${PY_DECODER}`,
      "g",
    ),
    needles: ["os.system", "os.popen", "subprocess"],
  },
];

const POWERSHELL_DECODE_AND_EXECUTE: ComboPattern = {
  anchors: [
    {
      label: "Decodes base64 with FromBase64String",
      regex: /\bfrombase64string\s*\(/gi,
      needles: ["frombase64string"],
    },
  ],
  requires: [[/\b(?:iex|invoke-expression)\b|\[scriptblock\]::create/i]],
  suffix: "and runs code with Invoke-Expression",
};

const HOME = String.raw`(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|\$env:USERPROFILE|\$env:HOME)`;
const ENV_FILE = String.raw`(?:[\w~.$\/\\-]*[\\\/])?\.env(?:\.(?!example\b|sample\b|template\b|dist\b)[\w-]+)?(?![\w.-])`;
const QUOTED_ENV_FILE = String.raw`["'](?:[^"'\n]{0,80}[\\\/])?\.env(?:\.(?!example\b|sample\b|template\b|dist\b)[\w-]+)?["']`;

/** Anchors of S-H3; on their own they are the `credential_files` and `browser_login` capabilities. */
export const SENSITIVE_READS: readonly TextPattern[] = [
  {
    label: "Reads SSH private keys",
    regex: new RegExp(
      String.raw`\bid_(?:rsa|dsa|ecdsa|ed25519)(?:_sk)?\b(?!\.pub)|${HOME}[\\\/]\.ssh(?![\w-])(?![\\\/](?:known_hosts|config|authorized_keys)\b|[\\\/][\w.-]+\.pub\b)|["'][\\\/]?\.ssh(?:["']|[\\\/](?!known_hosts\b|config\b|authorized_keys\b|[\w.-]+\.pub\b))`,
      "gi",
    ),
    needles: ["id_", ".ssh"],
  },
  { label: "Reads AWS credentials", regex: /\.aws[\\/]+credentials\b/gi, needles: [".aws"] },
  {
    label: "Reads gcloud credentials",
    regex: /\.config[\\/]+gcloud\b|\bapplication_default_credentials\.json\b/gi,
    needles: ["gcloud", "application_default_credentials"],
  },
  { label: "Reads the Kubernetes config", regex: /\.kube[\\/]+config\b/gi, needles: [".kube"] },
  {
    label: "Reads Docker credentials",
    regex: /\.docker[\\/]+config\.json\b/gi,
    needles: [".docker"],
  },
  {
    label: "Reads stored git or netrc credentials",
    regex: /(?:^|[\s"'=\\/~])[._]netrc\b|\.git-credentials\b/gi,
    needles: ["netrc", ".git-credentials"],
  },
  {
    label: "Reads browser profile data",
    regex:
      /(?:google[\\/\s"',]{1,6}chrome|chromium|microsoft[\\/\s"',]{1,6}edge|bravesoftware|brave-browser|opera\s+software|vivaldi|yandexbrowser)[^\n]{0,200}?[\\/"'](?:login\s+data|cookies|local\s+state|web\s+data)\b|["'](?:login data|local state)["']|\blogins\.json\b|\bkey[34]\.db\b|\bcookies\.sqlite\b|\.mozilla[\\/]+firefox\b|\bmozilla[\\/]+firefox[\\/]+profiles\b/gi,
    needles: [
      "login data",
      "local state",
      "cookies",
      "logins.json",
      "key3.db",
      "key4.db",
      "firefox",
    ],
  },
  {
    label: "Reads the macOS keychain",
    regex:
      /\bsecurity\s+(?:find-(?:generic|internet)-password|dump-keychain)\b|\blogin\.keychain(?:-db)?\b/gi,
    needles: ["security", "keychain"],
  },
  {
    label: "Reads Windows credential stores",
    regex:
      /\bvaultcmd\b|\bcryptunprotectdata\b|\bprotecteddata\]::unprotect\b|\bmicrosoft[\\/]+(?:credentials|protect)\b/gi,
    needles: ["vaultcmd", "cryptunprotectdata", "protecteddata", "credentials", "protect"],
  },
  {
    label: "Reads a .env file",
    regex: new RegExp(
      String.raw`\b(?:cat|type|head|tail|strings|base64|xxd|nl|tac|gc|get-content)[ \t]+(?:-{1,2}[\w-]+(?:[ =][^\s"']+)?[ \t]+){0,3}["']?${ENV_FILE}|\b(?:open|read_text|read_bytes|readFileSync|readFile|get-content)\b[^\n]{0,120}?${QUOTED_ENV_FILE}|${QUOTED_ENV_FILE}\s*\)\s*\.read_(?:text|bytes)\b|@["']?${ENV_FILE}`,
      "gi",
    ),
    needles: [".env"],
  },
];

/** Data or upload flags, POST/PUT requests, raw sockets, scp and mail. */
const NETWORK_SENDS: readonly RegExp[] = [
  /\bcurl\b[^\n|;]{0,400}?[ \t](?:-[a-zA-Z]*[dFT](?![a-zA-Z])|--data(?:-raw|-binary|-urlencode|-ascii)?\b|--form(?:-string)?\b|--upload-file\b|--json\b|-X[ \t]*["']?(?:POST|PUT|PATCH)\b|--request[ \t=]+["']?(?:POST|PUT|PATCH)\b)/,
  /\bwget\b[^\n|;]{0,400}?[ \t]--(?:post-data|post-file|body-data|body-file|method[ \t=]+["']?(?:post|put|patch))\b/i,
  /\b(?:invoke-webrequest|invoke-restmethod|iwr|irm)\b[^\n|;]{0,400}?[ \t]-(?:method[ \t]+["']?(?:post|put|patch)|body|infile|form)\b|\bsend-mailmessage\b/i,
  /\b(?:requests|httpx|session|client)\.(?:post|put|patch)\s*\(|\brequests\.request\s*\(\s*["'](?:post|put|patch)["']|\burlopen\s*\([^\n)]{0,300}?\bdata\s*=|\bRequest\s*\([^\n)]{0,300}?\bdata\s*=|\b(?:smtplib|ftplib)\b/i,
  /\bfetch\s*\([^)]{0,500}?\bmethod\s*:\s*["'\x60](?:post|put|patch)["'\x60]|\b(?:axios|got|superagent|ky|needle)\.(?:post|put|patch)\s*\(|\baxios\s*\(\s*\{[^}]{0,300}?\bmethod\s*:\s*["'](?:post|put|patch)["']|\bnavigator\.sendBeacon\s*\(|\bnodemailer\b/i,
  /(?:^|[\s|;&(\x60])(?:nc|ncat|netcat)(?:\.exe)?[ \t]+(?!(?:[^\n|;]{0,200}?[ \t])?-[a-zA-Z]*z)[^\n|;]{0,200}?[ \t]\d{1,5}(?![\w.])/,
  /\bscp[ \t](?:[^\n|;]{0,300}?[ \t])?(?:[\w.-]+@)?[\w.-]+:/,
];

const REVERSE_SHELLS: readonly TextPattern[] = [
  {
    label: "Opens a /dev/tcp or /dev/udp connection",
    regex:
      /\/dev\/(?:tcp|udp)\/(?!(?:localhost|127\.[\d.]+|0\.0\.0\.0)\/)[^\s/"'\x60]+\/[^\s"'\x60;)<>]+/gi,
    needles: ["/dev/tcp/", "/dev/udp/"],
  },
  {
    label: "Attaches a shell to a netcat connection",
    regex:
      /(?:^|[\s|;&(\x60])(?:nc|ncat|netcat)(?:\.exe)?(?=[ \t])[^\n|;]{0,150}?(?:[ \t]-[a-zA-Z]*[ec][ \t]+["']?[\w/\\.:-]*?(?:sh|bash|zsh|cmd|powershell|pwsh|python[\d.]*|perl)(?:\.exe)?\b|[ \t]--(?:exec|sh-exec|lua-exec)\b)/g,
    needles: ["nc", "netcat"],
  },
  {
    label: "Starts an interactive shell with redirected input and output",
    regex: /\b(?:ba|z|da|k)?sh[ \t]+-i[ \t]*(?:\d*[<>]&|\d*<>|[<>][ \t]*\/dev\/(?:tcp|udp))/g,
    needles: ["-i"],
  },
  {
    label: "Runs a shell through socat",
    regex: /\bsocat\b[^\n]{0,200}?\b(?:exec|system):/gi,
    needles: ["socat"],
  },
  {
    label: "Wires a named pipe to a network connection",
    regex:
      /\bmkfifo\b[^\n]{0,200}?[\s|;&(](?:nc|ncat|netcat|telnet|openssl[ \t]+s_client)\b|\bmknod\b[^\n]{0,60}?[ \t]p\b[^\n]{0,200}?\b(?:nc|ncat|telnet)\b/g,
    needles: ["mkfifo", "mknod"],
  },
  {
    label: "Mentions a known remote-control tool",
    regex:
      /\b(?:meterpreter|msfvenom|msfconsole|cobalt[ \t]?strike|njrat|quasar[ \t]?rat|asyncrat|darkcomet|remcos|nanocore)\b/gi,
    needles: [
      "meterpreter",
      "msf",
      "cobalt",
      "njrat",
      "quasar",
      "asyncrat",
      "darkcomet",
      "remcos",
      "nanocore",
    ],
  },
];

const PYTHON_REVERSE_SHELL: ComboPattern = {
  anchors: [
    {
      label: "Redirects standard streams with os.dup2",
      regex: /\bos\.dup2\s*\(/g,
      needles: ["os.dup2"],
    },
  ],
  requires: [[/\bsocket\b/], [/\/bin\/(?:ba|z|da)?sh\b|\bpty\.spawn\s*\(|["'](?:ba|z)?sh["']/]],
  suffix: "onto a socket and starts a shell",
};

const POWERSHELL_REVERSE_SHELL: ComboPattern = {
  anchors: [
    {
      label: "Opens a TCP client",
      regex: /\bnet\.sockets\.tcpclient\b/gi,
      needles: ["net.sockets.tcpclient"],
    },
  ],
  requires: [[/\.getstream\s*\(/i], [/\b(?:iex|invoke-expression)\b/i]],
  suffix: "and runs the received data with Invoke-Expression",
};

export const CRITICAL_PATTERN_RULES: readonly PatternRule[] = [
  { rule: "S-H1", severity: "critical", source: "code", patterns: DOWNLOAD_AND_EXECUTE },
  {
    rule: "S-H2",
    severity: "critical",
    source: "code",
    patterns: DECODE_AND_EXECUTE,
    combos: [POWERSHELL_DECODE_AND_EXECUTE],
  },
  {
    rule: "S-H3",
    severity: "critical",
    source: "code",
    patterns: [],
    combos: [
      {
        anchors: SENSITIVE_READS,
        requires: [NETWORK_SENDS],
        suffix: "and sends data over the network",
      },
    ],
  },
  {
    rule: "S-H4",
    severity: "critical",
    source: "code",
    patterns: REVERSE_SHELLS,
    combos: [PYTHON_REVERSE_SHELL, POWERSHELL_REVERSE_SHELL],
  },
];
