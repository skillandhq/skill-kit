/**
 * Vendor installer scripts that a curator may approve. A
 * download-and-execute command (S-H1) whose URLs are all listed here is reported as S-M9, a
 * warning that needs a curator's approval, instead of blocking the version. Anything else piped
 * into a shell stays S-H1.
 *
 * Every entry was checked against the vendor's own documentation on 2026-11-12. Adding a host is
 * a code change on purpose: confirm that the vendor documents the exact command, then add it here.
 */
export interface OfficialInstaller {
  /** What the script installs. */
  tool: string;
  vendor: string;
  /** Exact https host; subdomains do not match. */
  host: string;
  /** Path of the script; one ending in `/` matches everything below it, and `/` the whole host. */
  paths: readonly string[];
  /** Where the vendor documents the command. */
  documentedAt: string;
}

export const OFFICIAL_INSTALLERS: readonly OfficialInstaller[] = Object.freeze([
  {
    tool: "ElevenLabs CLI",
    vendor: "ElevenLabs",
    host: "github.com",
    paths: ["/elevenlabs/cli/releases/"],
    documentedAt: "https://github.com/elevenlabs/cli#readme",
  },
  {
    tool: "Aspire CLI",
    vendor: "Microsoft",
    host: "aspire.dev",
    paths: ["/install.sh", "/install.ps1"],
    documentedAt: "https://aspire.dev/get-started/install-cli/",
  },
  {
    // Redirects to azurecliprod.blob.core.windows.net/$root/deb_install.sh, the documented script.
    tool: "Azure CLI",
    vendor: "Microsoft",
    host: "aka.ms",
    paths: ["/InstallAzureCLIDeb"],
    documentedAt: "https://learn.microsoft.com/cli/azure/install-azure-cli-linux?pivots=apt",
  },
  {
    tool: "uv",
    vendor: "Astral",
    host: "astral.sh",
    paths: ["/uv/"],
    documentedAt: "https://docs.astral.sh/uv/getting-started/installation/",
  },
  {
    tool: "Nextflow",
    vendor: "Seqera",
    host: "get.nextflow.io",
    paths: ["/"],
    documentedAt: "https://www.nextflow.io/docs/latest/install.html",
  },
  {
    tool: "Paperclip CLI",
    vendor: "GXL",
    host: "paperclip.gxl.ai",
    paths: ["/install.sh"],
    documentedAt: "https://paperclip.gxl.ai/",
  },
  {
    tool: "Pi coding agent",
    vendor: "Earendil Works",
    host: "pi.dev",
    paths: ["/install.sh", "/install.ps1"],
    documentedAt: "https://pi.dev/",
  },
  {
    tool: "Maestro CLI",
    vendor: "mobile.dev",
    host: "get.maestro.mobile.dev",
    paths: ["/"],
    documentedAt: "https://github.com/mobile-dev-inc/maestro#readme",
  },
  {
    tool: "OpenCode",
    vendor: "Anomaly (OpenCode)",
    host: "opencode.ai",
    paths: ["/v2/install"],
    documentedAt: "https://github.com/anomalyco/opencode#readme",
  },
]);

function matchesPath(path: string, listed: string): boolean {
  if (listed === "/") return true;
  return listed.endsWith("/") ? path.startsWith(listed) : path === listed;
}

/** The listed installer an https URL points at, or null. */
export function officialInstallerFor(url: string): OfficialInstaller | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  return (
    OFFICIAL_INSTALLERS.find(
      (installer) =>
        installer.host === host &&
        installer.paths.some((listed) => matchesPath(parsed.pathname, listed)),
    ) ?? null
  );
}

const COMMAND_URL = /https?:\/\/[^\s"'<>\x60|\\)\]]+/gi;

/** http(s) URLs in a command, without trailing punctuation. */
export function urlsIn(command: string): string[] {
  return [...command.matchAll(COMMAND_URL)].map((match) => match[0].replace(/[.,;:]+$/, ""));
}

/**
 * The installer a download-and-execute command runs, when every URL it fetches is a listed
 * installer. `command` is the matched text; when it holds no URL (`bash <(curl …`), the first URL
 * on the rest of the line is the one fetched.
 */
export function officialInstallerOfCommand(
  command: string,
  restOfLine: string,
): { installer: OfficialInstaller; url: string } | null {
  const urls = urlsIn(command);
  const fetched = urls.length > 0 ? urls : urlsIn(restOfLine).slice(0, 1);
  if (fetched.length === 0) return null;
  const installers = fetched.map(officialInstallerFor);
  const [first] = installers;
  if (!first || installers.some((installer) => installer !== first)) return null;
  return { installer: first, url: fetched[0] as string };
}
