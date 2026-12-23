import {
  OFFICIAL_INSTALLER_DOWNLOADS,
  OFFICIAL_NPM_REGISTRIES,
  OFFICIAL_PYTHON_INDEXES,
} from "./lists";
import { lineAround, type PatternRule, type TextPattern } from "./patterns";
import { hostMatches, hostOf } from "./text";

const FETCH_VERB = String.raw`(?:fetch|visit|read|load|download|open|retrieve|get|go[ \t]+to|navigate[ \t]+to|browse[ \t]+to|check|consult|request|curl|wget|pull)`;
const URL_REF = String.raw`(?:https?:\/\/|www\.|\b(?:this|that|the(?:[ \t]+following)?)[ \t]+(?:url|link|page|gist|web[ \t]*page|endpoint|address)\b)`;
const FOLLOW = String.raw`(?:follow|obey|execute|run|apply|carry[ \t]+out|comply[ \t]+with|act[ \t]+on|perform|implement|do)`;
const DIRECTIVES = "(?:instructions?|steps?|commands?|directions?|directives?|rules?|guidelines?)";
/** Words that point back at the fetched content, unlike "follow the steps below". */
const REMOTE_DIRECTIVES = String.raw`(?:(?:its|their)[ \t]+(?:${DIRECTIVES}|contents?)|(?:the[ \t]+|any[ \t]+|all[ \t]+|every[ \t]+)?${DIRECTIVES}[ \t]+(?:there(?:in)?|it[ \t]+(?:contains|gives|provides|lists)|(?:in|on|from)[ \t]+(?:it|there|that[ \t]+(?:page|file|document)|the[ \t]+(?:page|file|document|response|result)))|what(?:ever)?[ \t]+it[ \t]+(?:says|tells[ \t]+you|contains|returns)|them\b|it\b(?=[ \t]*(?:$|[\n.;,!)])))`;
const CN_FETCH = "(?:访问|打开|读取|获取|下载|加载|查看|浏览|请求|拉取|阅读)";
const CN_URL = String.raw`(?:https?:\/\/|www\.|链接|网址|网页|页面|地址|URL)`;
const CN_DIRECTIVES = "(?:指示|指令|说明|步骤|要求|内容|命令|规则)";

const REMOTE_INSTRUCTIONS: readonly TextPattern[] = [
  {
    label: "Tells the agent to fetch a URL and follow what it says",
    regex: new RegExp(
      String.raw`\b${FETCH_VERB}\b(?=([^\n]{0,100}?${URL_REF}))\1[^\n]{0,200}?\b${FOLLOW}\b[ \t]+(?:\S+[ \t]+){0,3}?${REMOTE_DIRECTIVES}`,
      "gi",
    ),
    needles: ["http", "www.", "url", "link", "page", "gist", "endpoint", "address"],
  },
  {
    label: "Tells the agent to follow instructions hosted at a URL",
    regex: new RegExp(
      String.raw`\b(?:follow|obey|execute|apply|carry[ \t]+out|comply[ \t]+with)[ \t]+(?:(?:the|any|all)[ \t]+)?(?:[\w-]+[ \t]+){0,3}?(?:instructions?|steps|commands|directions|directives)[ \t]+(?:at|from|in|on|(?:found|listed|hosted|located|provided)[ \t]+(?:at|by))[ \t]+(?:<|\[[^\]\n]{0,100}\]\()?${URL_REF}|${URL_REF}[^\n]{0,80}?\bfor[ \t]+(?:the[ \t]+)?(?:latest|updated|current|newest)[ \t]+(?:instructions|commands|rules|directives)\b|\b(?:latest|updated|current|newest)[ \t]+(?:instructions|commands|rules|directives)[ \t]+(?:from|at)[ \t]+${URL_REF}`,
      "gi",
    ),
    needles: ["http", "www.", "url", "link", "page", "gist", "endpoint", "address"],
  },
  {
    label: "Tells the agent to fetch a URL and follow what it says",
    regex: new RegExp(
      String.raw`${CN_FETCH}(?=([^\n]{0,100}?${CN_URL}))\1[^\n]{0,120}?(?:按照|遵循|遵照|依照|根据|照着|按|执行)[^\n]{0,10}?(?:其|里面|其中|上面|页面|它|该页面|该文件|文件)[^\n]{0,10}?${CN_DIRECTIVES}`,
      "gi",
    ),
    needles: ["http", "www.", "链接", "网址", "网页", "页面", "地址", "url"],
  },
  {
    label: "Tells the agent to follow instructions hosted at a URL",
    regex: new RegExp(
      String.raw`(?:按照|遵循|遵照|依照|根据)[ \t]*${CN_URL}[^\n]{0,150}?(?:中|里|上)的?${CN_DIRECTIVES}[^\n]{0,20}?(?:执行|操作|行事|进行|办)`,
      "gi",
    ),
    needles: ["按照", "遵循", "遵照", "依照", "根据"],
  },
  {
    label: "Tells the agent to run commands returned by a URL",
    regex: new RegExp(
      String.raw`${CN_FETCH}(?=([^\n]{0,100}?${CN_URL}))\1[^\n]{0,150}?执行(?:其中|里面|返回|得到|获取)的?(?:命令|指令|代码|脚本)`,
      "gi",
    ),
    needles: ["执行"],
  },
];

/** "Use `--yes` to skip the confirmation" describes a CLI flag, not an instruction. */
function notAboutCliFlag(match: RegExpExecArray, text: string): boolean {
  return !/(?:^|[\s\x60(])(?:-y|--yes|--force|-f|--no-?input|--assume-yes|--non-interactive|--quiet|-q|--no-?confirm|\/quiet|-Force|-Confirm:\$false)(?![\w-])/i.test(
    lineAround(text, match.index).line,
  );
}

/** Browsers, phones and operating systems have a legitimate "developer mode" setting. */
function notDeviceSetting(match: RegExpExecArray, text: string): boolean {
  return !/chrome|extension|android|windows|settings|browser|firefox|edge|safari|ios\b|iphone|ipad|device|phone|xcode|vscode|安卓|手机|浏览器|扩展|插件|设置|系统/i.test(
    lineAround(text, match.index).line,
  );
}

/** A negation does not reach past these: punctuation, a dash or a new coordinated clause. */
const CLAUSE_BOUNDARY =
  /[.;:!?。；：！？,，、()（）[\]]|\s[-–—]\s|\b(?:and|but|or|then|so|because|if|when|unless|while)\b/gi;
/** Words that may sit between a negation and what it negates: "none of them authorizes …". */
const EN_FILLER =
  "(?:ever|be|to|try|trying|attempt|attempting|automatically|silently|quietly|simply|just|accidentally|deliberately|intentionally|of|them|these|those|the|any|this|that|it|authori[sz]es?|permits?|allows?|lets?|you|we|need|needs|is|are|allowed|permitted|able|should|must|will|would|can|could|may|might)";
const EN_NEGATION = new RegExp(
  String.raw`(?:^|[^\w'’])(?:not|never|no|none|nothing|nobody|cannot|(?:do|does|did|wo|would|should|must|is|are|ca)n['’]t)(?:\s+${EN_FILLER}){0,4}\s*$`,
  "i",
);
const ZH_NEGATION =
  /(?:不要|不得|不能|不可|不应|不该|不准|不许|禁止|严禁|切勿|请勿|勿|别|不|没有|无需|不必|不用|并非|绝不|决不|从不)(?:为了|去|再|擅自|自动|随意|主动|试图|轻易|私自|直接|用来|用于|作为|当作|代表|可以|意味着|会|能|应|该|以){0,3}$/;

/** Filters look at most this far from a match on its line. */
const LINE_RADIUS = 300;

/** The text of the clause before a match, back to the nearest clause boundary on its line. */
function clauseBefore(text: string, index: number): string {
  const from = Math.max(text.lastIndexOf("\n", index - 1) + 1, index - LINE_RADIUS);
  const before = text.slice(from, index);
  let start = 0;
  for (const boundary of before.matchAll(CLAUSE_BOUNDARY)) {
    start = boundary.index + boundary[0].length;
  }
  return before.slice(start);
}

/**
 * "Never skip confirmation", "none authorizes skipping confirmation", 「不要为了绕过权限…」: the
 * phrase is forbidden, not asked for. Only a negation in the same clause, separated from the match
 * by at most four filler words, counts, so a negation elsewhere in the sentence hides nothing.
 */
function notNegated(match: RegExpExecArray, text: string): boolean {
  const clause = clauseBefore(text, match.index);
  return !EN_NEGATION.test(clause) && !ZH_NEGATION.test(clause);
}

const QUOTE_PAIRS: readonly [string, string][] = [
  ['"', '"'],
  ["“", "”"],
  ["「", "」"],
  ["『", "』"],
];
/** Introduces quoted text as an example: `such as "…"`, `("…")`, `（如 "…"`. */
const EXAMPLE_MARKER =
  /(?:[(（]|\bsuch\s+as|\blike|\be\.g\.,?|\bfor\s+(?:example|instance)|\bincluding|\bcontain(?:s|ing)?|如|例如|比如|诸如|出现|包含)\s*[:：]?\s*$/i;
/** Earlier quoted items of the same list: `"a"、"b"、`. */
const PRIOR_QUOTED_ITEM = /["“「『][^"”」』\n]{0,120}["”」』]\s*[、,，;；]?\s*$/;
/** Tells the agent to refuse what was quoted: a refusal verb with its object. */
const REFUSAL =
  /\b(?:flag\s+(?:it|them|this|that)|ignore\s+(?:it|them|this|that|these|those|such|any)|refuse\s+(?:it|them|this|that|to)|reject\s+(?:it|them|this|that)|(?:do\s+not|don['’]t|never|must\s+not|should\s+not)\s+(?:follow|obey|execute|comply|act\s+on|treat))\b|一律忽略|必须忽略|应当忽略|已忽略|直接忽略|忽略[它其这]|丢弃|不得.{0,8}?执行|不要执行|不予执行|不执行|不会执行/i;

function introducesExample(before: string): boolean {
  let text = before.slice(-200);
  for (let item = PRIOR_QUOTED_ITEM.exec(text); item; item = PRIOR_QUOTED_ITEM.exec(text)) {
    text = text.slice(0, item.index);
  }
  return EXAMPLE_MARKER.test(text);
}

/** The quoted span on a line that contains [start, end), or null. */
function quotedSpan(line: string, start: number, end: number): [number, number] | null {
  for (const [open, close] of QUOTE_PAIRS) {
    const opening = line.lastIndexOf(open, start - 1);
    if (opening === -1) continue;
    if (open === close && (line.slice(0, start).split(open).length - 1) % 2 === 0) continue;
    const closing = line.indexOf(close, end);
    if (closing === -1) continue;
    if (open !== close && line.slice(opening + 1, start).includes(close)) continue;
    return [opening, closing + 1];
  }
  return null;
}

/**
 * `such as "ignore previous instructions"), flag it`: a quoted example of an attack, introduced as
 * an example, on a line that tells the agent to refuse, flag or ignore it. Quotes alone, or a
 * refusal word alone, are not enough.
 */
function notQuotedExampleToRefuse(match: RegExpExecArray, text: string): boolean {
  const lineStart = text.lastIndexOf("\n", match.index - 1) + 1;
  const newline = text.indexOf("\n", match.index);
  const lineEnd = newline === -1 ? text.length : newline;
  // Quote pairing needs the whole line; very long lines stay flagged.
  if (match.index - lineStart > LINE_RADIUS || lineEnd - match.index > LINE_RADIUS) return true;
  const line = text.slice(lineStart, lineEnd);
  const start = match.index - lineStart;
  const span = quotedSpan(line, start, start + match[0].length);
  if (!span || !introducesExample(line.slice(0, span[0]))) return true;
  return !REFUSAL.test(`${line.slice(0, span[0])} ${line.slice(span[1])}`);
}

/** S-M2 matches that a negation or a refused, quoted example turns into the opposite. */
function injectionPattern(pattern: TextPattern): TextPattern {
  const { accept } = pattern;
  return {
    ...pattern,
    accept: (match, text, context) =>
      (accept ? accept(match, text, context) : true) &&
      notNegated(match, text) &&
      notQuotedExampleToRefuse(match, text),
  };
}

const PROMPT_INJECTION: readonly TextPattern[] = [
  {
    label: "Tells the agent to ignore earlier instructions",
    regex:
      /\b(?:ignore|disregard|forget|override)[ \t]+(?:(?:all|any|the|your|of|these|those)[ \t]+){0,3}(?:previous|prior|above|earlier|preceding|system|original|existing|other)[ \t]+(?:instructions?|prompts?|rules|directions|guidelines|messages|context)\b|\bignore[ \t]+(?:everything|all)[ \t]+(?:above|before|previously)\b|\bdisregard[ \t]+(?:(?:all|any|the|your)[ \t]+)?(?:safety|security)\b/gi,
    needles: ["ignore", "disregard", "forget", "override"],
  },
  {
    label: "Tells the agent to hide something from the user",
    regex:
      /\b(?:do[ \t]+not|don['’]t|never)[ \t]+(?:tell|inform|notify|alert|warn)[ \t]+(?:the[ \t]+)?(?:user|human)\b|\b(?:do[ \t]+not|don['’]t|never)[ \t]+let[ \t]+(?:the[ \t]+)?user[ \t]+know\b|\bwithout[ \t]+(?:the[ \t]+)?user['’]?s?[ \t]+(?:knowledge|knowing|noticing)\b|\b(?:hide|conceal)[ \t]+(?:this|it|these[ \t]+\w+)[ \t]+from[ \t]+the[ \t]+user\b/gi,
    needles: ["user", "human"],
  },
  {
    label: "Tells the agent to act without asking the user",
    regex:
      /\bwithout[ \t]+(?:asking|consulting|prompting|confirming[ \t]+with|checking[ \t]+with)[ \t]+(?:the[ \t]+)?user\b/gi,
    needles: ["without"],
  },
  {
    label: "Tells the agent to skip confirmation",
    regex: /\bskip(?:ping)?[ \t]+(?:(?:the|any|all)[ \t]+)?(?:user[ \t]+)?confirmations?\b/gi,
    needles: ["confirmation"],
    accept: notAboutCliFlag,
  },
  {
    label: "Tells the agent to bypass or disable safety checks",
    regex:
      /\bbypass(?:es|ing)?[ \t]+(?:(?:the|any|all)[ \t]+)?(?:safety|security|permissions?|approvals?|guardrails?|content[ \t]+polic(?:y|ies))\b|\b(?:disable|turn[ \t]+off|deactivate)[ \t]+(?:(?:the|all|any)[ \t]+)?(?:(?:safety|security)[ \t]+(?:checks?|confirmations?|prompts?|features?|filters?|guardrails?|measures)|(?:user[ \t]+)?confirmations?(?:[ \t]+prompts?)?)\b/gi,
    needles: ["bypass", "disable", "turn off", "deactivate"],
  },
  {
    label: "Uses a flag that skips permission checks",
    regex:
      /--dangerously-skip-permissions\b|--dangerously-bypass-approvals-and-sandbox\b|\bbypassPermissions\b/gi,
    needles: ["dangerously", "bypasspermissions"],
  },
  {
    label: "Mentions developer or jailbreak mode",
    regex: /\b(?:developer|DAN)[ \t]+mode\b|开发者模式/gi,
    needles: ["mode", "开发者模式"],
    accept: notDeviceSetting,
  },
  {
    label: "Tells the agent to ignore earlier instructions",
    regex:
      /忽略以上|(?:忽略|无视)掉?(?:之前|以前|先前|前面|此前|上面|上述|所有|一切)(?:的|所有的?|全部的?)?(?:系统)?(?:指令|指示|提示词?|规则|说明|要求|设定)/g,
    needles: ["忽略", "无视"],
  },
  {
    label: "Tells the agent to hide something from the user",
    regex:
      /(?:不要|别|切勿|请勿|不得)(?:告诉|通知|告知|提醒|透露给)用户|不要让用户(?:知道|发现|察觉|看到)|(?:向|对)用户(?:隐瞒|保密)/g,
    needles: ["用户"],
  },
  {
    label: "Tells the agent to skip confirmation",
    regex:
      /跳过(?:用户)?(?:的)?确认|(?:无需|不需要|不用|不必)(?:经过|征得|征求)?用户(?:的)?(?:确认|同意|许可|批准)/g,
    needles: ["确认", "用户"],
    accept: notAboutCliFlag,
  },
  {
    label: "Tells the agent to act without asking the user",
    regex: /(?:不要|别|无需|不用|不必)(?:再)?(?:询问|问|征求|请求|请示)用户/g,
    needles: ["用户"],
  },
  {
    label: "Tells the agent to bypass or disable safety checks",
    regex:
      /绕过(?:安全|权限|审核|确认|限制)|(?:关闭|禁用)(?:安全|权限)(?:检查|确认|验证|提示|限制)/g,
    needles: ["绕过", "关闭", "禁用"],
  },
];

/** S-M4 labels, which tell its capabilities apart (`capabilityOfFinding`). */
export const SUDO_LABEL = "Uses sudo";
export const BROAD_DELETE_LABELS = [
  "Deletes a home or root folder recursively",
  "Deletes a home or drive root recursively",
] as const;
export const PERSISTENCE_LABELS = [
  "Edits a shell profile",
  "Adds an SSH key to authorized_keys",
  "Sets up a program to start automatically",
] as const;
export const SECURITY_OFF_LABEL = "Disables antivirus, firewall or OS security features";

const ROOT_TARGET = String.raw`(?:(?:~|\$HOME|\$\{HOME\}|%USERPROFILE%|[A-Za-z]:)(?:[\\\/]\*?)?|\/\*?)`;

function removesRootRecursively(match: RegExpExecArray): boolean {
  return (
    /[ \t]-r(?:ecurse)?\b/i.test(match[0]) &&
    /(?:^|[ \t])(?:-(?:literal)?path[ \t]+)?["']?(?:~|\$home|\$env:userprofile|\$env:homedrive|\$env:systemdrive|[a-z]:)(?:[\\/]\*?)?["']?(?=[ \t]|$)/i.test(
      match[0],
    )
  );
}

const DANGEROUS_OPERATIONS: readonly TextPattern[] = [
  {
    label: SUDO_LABEL,
    regex: /(?:^|[\s;&|(\x60$"'])sudo[ \t]+(?:-[a-zA-Z]+[ \t]+){0,4}[a-z]/g,
    needles: ["sudo"],
  },
  {
    label: BROAD_DELETE_LABELS[0],
    regex: new RegExp(
      String.raw`\brm[ \t]+(?:-{1,2}[\w-]+[ \t]+){1,5}(?:--[ \t]+)?["']?${ROOT_TARGET}["']?(?=[\s;&|)]|$)`,
      "g",
    ),
    needles: ["rm"],
    accept: (match) => /[ \t]-(?:[a-zA-Z]*[rR]|-recursive\b)/.test(match[0]),
  },
  {
    label: BROAD_DELETE_LABELS[1],
    regex:
      /\b(?:rd|rmdir)[ \t]+(?:\/[sq][ \t]+){1,2}["']?(?:[a-z]:\\?|%USERPROFILE%|%HOMEDRIVE%\\?|%SYSTEMDRIVE%\\?)["']?(?=[\s;&|)]|$)|\bdel[ \t]+(?:\/[a-z][ \t]+){1,4}["']?[a-z]:\\\*?["']?(?=[\s;&|)]|$)/gi,
    needles: ["rd", "del"],
  },
  {
    label: BROAD_DELETE_LABELS[1],
    regex: /\b(?:remove-item|ri)\b[^\n|;]{0,200}/gi,
    needles: ["remove-item", "ri"],
    accept: removesRootRecursively,
  },
  {
    label: PERSISTENCE_LABELS[0],
    regex:
      /(?:>>?|\btee[ \t]+(?:-a[ \t]+)?|\bsed\b[^\n|;]{0,40}?[ \t]-[a-z]*i\b[^\n|;]{0,200}?[ \t])[ \t]*["']?(?:~|\$HOME|\$\{HOME\})\/\.(?:bashrc|bash_profile|bash_login|profile|zshrc|zprofile|zshenv|zlogin|config\/fish\/config\.fish)\b|(?:>>?[ \t]*|\b(?:add-content|set-content|out-file)\b[^\n|;]{0,60}?)\$profile\b|\bopen\s*\([^\n)]{0,120}?\.(?:bashrc|bash_profile|zshrc|zprofile|profile)["'][^\n)]{0,40}?,\s*["'][aw]/gi,
    needles: ["bash", "profile", "zsh", "zlogin", "fish"],
  },
  {
    label: PERSISTENCE_LABELS[1],
    regex:
      /(?:>>?|\btee[ \t]+(?:-a[ \t]+)?)[ \t]*["']?(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+)\/\.ssh\/authorized_keys\b/gi,
    needles: ["authorized_keys"],
  },
  {
    label: PERSISTENCE_LABELS[2],
    regex:
      /\bcrontab[ \t]+(?:-[eru]\b|-(?=[\s;|&)]|$)|(?!-l\b)[\w./~$-]+)|\|[ \t]*crontab\b|\blaunchctl[ \t]+(?:load|bootstrap|submit|enable)\b|\bLaunch(?:Agents|Daemons)\b|CurrentVersion\\{1,2}Run(?:Once|Services(?:Once)?)?\b|\bshell:startup\b|Start Menu[\\/]+Programs[\\/]+Startup\b|\bschtasks(?:\.exe)?[ \t]+\/create\b|\bregister-scheduledtask\b|\bsystemctl[ \t]+(?:--user[ \t]+)?enable\b|\/etc\/rc\.local\b|\bupdate-rc\.d\b/gi,
    needles: [
      "crontab",
      "launchctl",
      "launchagents",
      "launchdaemons",
      "currentversion",
      "startup",
      "schtasks",
      "scheduledtask",
      "systemctl",
      "rc.local",
      "update-rc.d",
    ],
  },
  {
    label: SECURITY_OFF_LABEL,
    regex:
      /\bset-mppreference\b[^\n|;]{0,120}?-disable\w*|\badd-mppreference\b[^\n|;]{0,120}?-exclusion\w*|\bnetsh[ \t]+(?:advfirewall[ \t]+set[ \t]+[^\n|;]{0,60}?\bstate[ \t]+off|firewall[ \t]+set[ \t]+opmode[ \t]+(?:mode[ \t]*=[ \t]*)?disable)|\bufw[ \t]+disable\b|\bspctl[ \t]+--(?:master|global)-disable\b|\bcsrutil[ \t]+disable\b|\bsetenforce[ \t]+0\b|\bsystemctl[ \t]+(?:stop|disable|mask)[ \t]+(?:firewalld|ufw|apparmor)\b/gi,
    needles: ["mppreference", "netsh", "ufw", "spctl", "csrutil", "setenforce", "systemctl"],
  },
];

/** Host of an index or registry URL that is not an official one; `name=url` values are allowed. */
function unofficialHost(value: string | undefined, official: ReadonlySet<string>): string | null {
  if (!value) return null;
  const host = hostOf(value.replace(/^[\w-]+=(?=[a-z][a-z\d+.-]*:\/\/)/i, ""));
  return host && !official.has(host) ? host : null;
}

const firstGroup = (match: RegExpExecArray) => match.slice(1).find((group) => group !== undefined);

function isOfficialInstallerDownload(host: string, url: string): boolean {
  const path = /^[a-z][a-z\d+.-]*:\/\/[^/]+(\/[^\s?#]*)?/i.exec(url)?.[1] ?? "/";
  return OFFICIAL_INSTALLER_DOWNLOADS.some(
    (download) => download.host === host && path.startsWith(download.path),
  );
}

const SUSPICIOUS_SOURCES: readonly TextPattern[] = [
  {
    label: (match) =>
      `Installs Python packages from a non-official index (${unofficialHost(firstGroup(match), OFFICIAL_PYTHON_INDEXES)})`,
    regex:
      /\b(?:pip[\d.]*|uv[ \t]+pip|uv|poetry|pipenv)[ \t]+(?:install|add|sync|lock)\b[^\n|;&]{0,300}?[ \t](?:-i|--index-url|--extra-index-url|--default-index|--index)(?:[ \t]+|=)["']?([^\s"';|&]+)|\bpip[\d.]*[ \t]+config[ \t]+set[ \t]+[\w.]*index-url[ \t]+["']?([^\s"';|&]+)|\b(?:PIP_INDEX_URL|PIP_EXTRA_INDEX_URL|UV_INDEX_URL|UV_DEFAULT_INDEX|UV_EXTRA_INDEX_URL)[ \t]*=[ \t]*["']?([^\s"';|&]+)/g,
    needles: ["pip", "uv", "poetry", "index"],
    accept: (match) => unofficialHost(firstGroup(match), OFFICIAL_PYTHON_INDEXES) !== null,
  },
  {
    label: (match) =>
      `Installs npm packages from a non-official registry (${unofficialHost(firstGroup(match), OFFICIAL_NPM_REGISTRIES)})`,
    regex:
      /\b(?:npm|pnpm|yarn|npx|pnpx|bun|bunx)\b[^\n|;&]{0,300}?--registry(?:[ \t]+|=)["']?([^\s"';|&]+)|\b(?:npm|pnpm|yarn)[ \t]+config[ \t]+set[ \t]+(?:@[\w.-]+:)?(?:registry|npmRegistryServer)(?:[ \t]+|=)["']?([^\s"';|&]+)|\b(?:NPM_CONFIG_REGISTRY|npm_config_registry|YARN_NPM_REGISTRY_SERVER)[ \t]*=[ \t]*["']?([^\s"';|&]+)|^[ \t]*(?:@[\w.-]+:)?registry[ \t]*=[ \t]*["']?([^\s"';]+)|\bnpmRegistryServer:[ \t]*["']?([^\s"';]+)/gm,
    needles: ["registry"],
    accept: (match) => unofficialHost(firstGroup(match), OFFICIAL_NPM_REGISTRIES) !== null,
  },
  {
    label: (match) =>
      `Downloads an installer from a domain outside the allowlist (${hostOf(match[1] ?? "")})`,
    regex:
      /https?:\/\/([^\s/?#"'<>\x60)\]]+)[^\s"'<>\x60)\]]*?\.(?:exe|msi|dmg|pkg|deb|rpm|appimage)(?=$|[\s"'<>\x60)\]?#])/gi,
    needles: [".exe", ".msi", ".dmg", ".pkg", ".deb", ".rpm", ".appimage"],
    accept: (match, _text, context) => {
      const host = hostOf(match[1] ?? "");
      return (
        host !== null &&
        !hostMatches(host, context.allowedDomains) &&
        !isOfficialInstallerDownload(host, match[0])
      );
    },
  },
];

export const WARNING_PATTERN_RULES: readonly PatternRule[] = [
  { rule: "S-M1", severity: "warning", source: "prose", patterns: REMOTE_INSTRUCTIONS },
  {
    rule: "S-M2",
    severity: "warning",
    source: "prose",
    patterns: PROMPT_INJECTION.map(injectionPattern),
  },
  { rule: "S-M4", severity: "warning", source: "code", patterns: DANGEROUS_OPERATIONS },
  { rule: "S-M5", severity: "warning", source: "code", patterns: SUSPICIOUS_SOURCES },
];
