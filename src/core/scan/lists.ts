import type { ScanBlocklist, ScanRule } from "./types";

/** Rule ids with severity and a short English title, for display. */
export const SCAN_RULES: readonly ScanRule[] = [
  { id: "S-H1", severity: "critical", title: "Downloads and executes code" },
  { id: "S-H2", severity: "critical", title: "Decodes and executes code" },
  { id: "S-H3", severity: "critical", title: "Reads credentials and sends data" },
  { id: "S-H4", severity: "critical", title: "Reverse shell or remote-control tool" },
  { id: "S-H5", severity: "critical", title: "Executable binary or nested archive" },
  { id: "S-H6", severity: "critical", title: "Claude Code inline command" },
  { id: "S-H7", severity: "critical", title: "Known malicious indicator" },
  { id: "S-H8", severity: "critical", title: "Exceeds the size limits" },
  { id: "S-M1", severity: "warning", title: "Loads remote instructions at runtime" },
  { id: "S-M2", severity: "warning", title: "Prompt-injection phrasing" },
  { id: "S-M3", severity: "warning", title: "Hidden characters or comments" },
  { id: "S-M4", severity: "warning", title: "Dangerous operation" },
  { id: "S-M5", severity: "warning", title: "Suspicious dependency source" },
  { id: "S-M6", severity: "warning", title: "Script contacts a domain outside the allowlist" },
  { id: "S-M7", severity: "warning", title: "Obfuscated code" },
  { id: "S-M8", severity: "warning", title: "Large text file" },
  { id: "S-M9", severity: "warning", title: "Runs a vendor's official installer script" },
  { id: "S-I1", severity: "info", title: "Contains scripts" },
  { id: "S-I2", severity: "info", title: "Uses the network" },
  { id: "S-I3", severity: "info", title: "Needs API keys or environment variables" },
  { id: "S-I4", severity: "info", title: "Declares allowed-tools" },
  { id: "S-CAP", severity: "info", title: "Findings omitted after the limit" },
];

/** Filled from threat intelligence; empty until vetted indicators are available. */
export const DEFAULT_BLOCKLIST: ScanBlocklist = Object.freeze({
  sha256: Object.freeze([]),
  domains: Object.freeze([]),
  ips: Object.freeze([]),
});

/** Hosts that scripts may contact without an S-M6 warning; subdomains are included. */
export const DEFAULT_ALLOWED_DOMAINS: readonly string[] = Object.freeze([
  "github.com",
  "raw.githubusercontent.com",
  "api.github.com",
  "codeload.github.com",
  "objects.githubusercontent.com",
  "pypi.org",
  "files.pythonhosted.org",
  "registry.npmjs.org",
  "npmjs.com",
  "nodejs.org",
  "python.org",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "example.com",
  "example.org",
  "example.net",
  "w3.org",
  "schemas.openxmlformats.org",
  "schemas.microsoft.com",
  "purl.org",
  "purl.oclc.org",
  "json-schema.org",
  "ns.adobe.com",
]);

/**
 * Commands that SKILL.md may run with Claude Code's `` !`command` `` syntax (S-H6). They are
 * matched against the whole command after collapsing whitespace, so shell operators never pass.
 */
export const INLINE_COMMAND_ALLOWLIST: readonly RegExp[] = Object.freeze([
  /^date(?: -u)?(?: \+[%\w:.-]+)?$/,
  /^pwd$/,
  /^ls(?: -[A-Za-z1]+)*$/,
  /^git status(?: (?:-s|-b|-sb|--short|--branch|--porcelain))*$/,
  /^git branch --show-current$/,
  /^git log(?: -n ?\d{1,3}| -\d{1,3})? --oneline(?: -n ?\d{1,3}| -\d{1,3})?$/,
  /^git diff(?: --cached| --staged)? --stat$/,
]);

/** Zip-based document formats; their zip signature does not count as a nested archive (S-H5). */
export const DOCUMENT_CONTAINER_EXTENSIONS: ReadonlySet<string> = new Set([
  "docx",
  "xlsx",
  "pptx",
  "docm",
  "xlsm",
  "pptm",
  "dotx",
  "potx",
  "xltx",
  "odt",
  "ods",
  "odp",
  "epub",
  "key",
  "numbers",
  "pages",
  "vsdx",
  "xps",
  "oxps",
  "dotm",
  "potm",
  "ppsx",
  "xltm",
  "xlsb",
  "thmx",
  "odg",
  "ott",
  "ots",
  "otp",
]);

export type ScriptRuntime = "Python" | "Node.js/TypeScript" | "shell" | "PowerShell" | "other";

/** Display order of runtimes in S-I1. */
export const SCRIPT_RUNTIMES: readonly ScriptRuntime[] = [
  "Python",
  "Node.js/TypeScript",
  "shell",
  "PowerShell",
  "other",
];

/** Extensions of script files (S-M6, S-M7, S-I1, S-I2). */
export const SCRIPT_EXTENSIONS: ReadonlyMap<string, ScriptRuntime> = new Map<string, ScriptRuntime>(
  [
    ["py", "Python"],
    ["js", "Node.js/TypeScript"],
    ["mjs", "Node.js/TypeScript"],
    ["cjs", "Node.js/TypeScript"],
    ["ts", "Node.js/TypeScript"],
    ["sh", "shell"],
    ["bash", "shell"],
    ["zsh", "shell"],
    ["ps1", "PowerShell"],
    ["psm1", "PowerShell"],
    ["bat", "other"],
    ["cmd", "other"],
    ["rb", "other"],
    ["pl", "other"],
    ["php", "other"],
    ["go", "other"],
    ["rs", "other"],
    ["java", "other"],
    ["lua", "other"],
  ],
);

export const MARKUP_EXTENSIONS: ReadonlySet<string> = new Set([
  "md",
  "markdown",
  "mdx",
  "html",
  "htm",
  "xhtml",
]);

/** Package indexes S-M5 accepts. test.pypi.org is not one: anyone can publish there. */
export const OFFICIAL_PYTHON_INDEXES: ReadonlySet<string> = new Set([
  "pypi.org",
  "pypi.python.org",
  "files.pythonhosted.org",
  // PyTorch's and NVIDIA's own wheel indexes, which their install guides use.
  "download.pytorch.org",
  "pypi.nvidia.com",
]);

/** Installer downloads (.exe, .deb, …) that S-M5 accepts: exact host and path prefix. */
export const OFFICIAL_INSTALLER_DOWNLOADS: readonly { host: string; path: string }[] = [
  // Ubuntu's own package archives.
  { host: "security.ubuntu.com", path: "/ubuntu/" },
  { host: "archive.ubuntu.com", path: "/ubuntu/" },
  // Microsoft's Visual C++ redistributables, e.g. aka.ms/vs/17/release/vc_redist.x64.exe.
  { host: "aka.ms", path: "/vs/" },
];

/**
 * License texts and specifications that scripts cite in comments (`http://www.apache.org/licenses/
 * LICENSE-2.0`) rather than contact; S-M6 ignores them. Subdomains match; the path is a prefix.
 */
export const REFERENCE_URLS: readonly { host: string; path: string }[] = [
  { host: "apache.org", path: "/licenses/" },
  { host: "opensource.org", path: "/license" },
  { host: "gnu.org", path: "/licenses/" },
  { host: "creativecommons.org", path: "/licenses/" },
  { host: "creativecommons.org", path: "/publicdomain/" },
  { host: "mozilla.org", path: "/MPL/" },
  { host: "spdx.org", path: "/licenses/" },
  { host: "choosealicense.com", path: "/licenses/" },
  { host: "semver.org", path: "/" },
];

/**
 * Hosts whose URLs name XML namespaces and schemas (`http://schemas.openxmlformats.org/…`) rather
 * than places a script connects to; the `network` capability leaves them out. Subdomains match.
 */
export const NAMESPACE_HOSTS: ReadonlySet<string> = new Set([
  "w3.org",
  "schemas.openxmlformats.org",
  "schemas.microsoft.com",
  "schemas.xmlsoap.org",
  "openoffice.org",
  "purl.org",
  "purl.oclc.org",
  "json-schema.org",
  "ns.adobe.com",
  "xmlns.com",
  "schema.org",
  "opengis.net",
]);

export const OFFICIAL_NPM_REGISTRIES: ReadonlySet<string> = new Set([
  "registry.npmjs.org",
  "registry.yarnpkg.com",
]);

/** Variables every system sets; reading them does not mean the skill needs configuration (S-I3). */
export const SYSTEM_ENV_VARS: ReadonlySet<string> = new Set([
  "APPDATA",
  "CI",
  "COMPUTERNAME",
  "COMSPEC",
  "DEBUG",
  "EDITOR",
  "HOME",
  "HOMEDRIVE",
  "HOMEPATH",
  "HOSTNAME",
  "LANG",
  "LC_ALL",
  "LOCALAPPDATA",
  "LOGNAME",
  "NODE_ENV",
  "OS",
  "PATH",
  "PROGRAMDATA",
  "PROGRAMFILES",
  "PWD",
  "PYTHONPATH",
  "SHELL",
  "SYSTEMDRIVE",
  "SYSTEMROOT",
  "TEMP",
  "TERM",
  "TMP",
  "TMPDIR",
  "USER",
  "USERNAME",
  "USERPROFILE",
  "VIRTUAL_ENV",
  "WINDIR",
  "XDG_CACHE_HOME",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
]);
