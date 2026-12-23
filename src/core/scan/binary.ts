import { DOCUMENT_CONTAINER_EXTENSIONS } from "./lists";
import { extensionOf, fileNameOf } from "./text";

interface Signature {
  kind: string;
  bytes: readonly number[];
  offset?: number;
  /** Zip signatures are allowed for document containers such as .docx. */
  zip?: boolean;
}

const SIGNATURES: readonly Signature[] = [
  { kind: "an ELF executable", bytes: [0x7f, 0x45, 0x4c, 0x46] },
  { kind: "a Mach-O executable", bytes: [0xfe, 0xed, 0xfa, 0xce] },
  { kind: "a Mach-O executable", bytes: [0xfe, 0xed, 0xfa, 0xcf] },
  { kind: "a Mach-O executable", bytes: [0xce, 0xfa, 0xed, 0xfe] },
  { kind: "a Mach-O executable", bytes: [0xcf, 0xfa, 0xed, 0xfe] },
  // Fat Mach-O binaries and Java class files share this signature; both are executable code.
  { kind: "a Mach-O universal binary or Java class file", bytes: [0xca, 0xfe, 0xba, 0xbe] },
  { kind: "a Mach-O universal binary", bytes: [0xca, 0xfe, 0xba, 0xbf] },
  { kind: "a zip archive", bytes: [0x50, 0x4b, 0x03, 0x04], zip: true },
  { kind: "a zip archive", bytes: [0x50, 0x4b, 0x05, 0x06], zip: true },
  { kind: "a zip archive", bytes: [0x50, 0x4b, 0x07, 0x08], zip: true },
  { kind: "a gzip archive", bytes: [0x1f, 0x8b, 0x08] },
  { kind: "a 7z archive", bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
  { kind: "a RAR archive", bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] },
  { kind: "an xz archive", bytes: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00] },
  { kind: "a zstd archive", bytes: [0x28, 0xb5, 0x2f, 0xfd] },
  { kind: "a tar archive", bytes: [0x75, 0x73, 0x74, 0x61, 0x72], offset: 257 },
];

const EXECUTABLE_EXTENSIONS: ReadonlyMap<string, string> = new Map([
  ["exe", "a Windows executable (.exe)"],
  ["dll", "a Windows library (.dll)"],
  ["so", "a shared library (.so)"],
  ["dylib", "a macOS library (.dylib)"],
  ["jar", "a Java archive (.jar)"],
]);

function hasBytes(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

/** `MZ` alone is common in text; a PE file also has `PE\0\0` at the offset stored at 0x3C. */
function isPortableExecutable(bytes: Uint8Array): boolean {
  if (bytes.length < 0x40 || bytes[0] !== 0x4d || bytes[1] !== 0x5a) return false;
  const offset =
    ((bytes[0x3c] as number) |
      ((bytes[0x3d] as number) << 8) |
      ((bytes[0x3e] as number) << 16) |
      ((bytes[0x3f] as number) << 24)) >>>
    0;
  return hasBytes(bytes, [0x50, 0x45, 0x00, 0x00], offset);
}

/** `BZh` plus a block size digit, followed by the block or end-of-stream magic. */
function isBzip2(bytes: Uint8Array): boolean {
  const blockSize = bytes[3] ?? 0;
  return (
    hasBytes(bytes, [0x42, 0x5a, 0x68]) &&
    blockSize >= 0x31 &&
    blockSize <= 0x39 &&
    (hasBytes(bytes, [0x31, 0x41, 0x59, 0x26, 0x53, 0x59], 4) ||
      hasBytes(bytes, [0x17, 0x72, 0x45, 0x38, 0x50, 0x90], 4))
  );
}

function kindFromContent(bytes: Uint8Array, extension: string): string | null {
  if (isPortableExecutable(bytes)) return "a Windows PE executable";
  for (const signature of SIGNATURES) {
    if (!hasBytes(bytes, signature.bytes, signature.offset)) continue;
    if (signature.zip && DOCUMENT_CONTAINER_EXTENSIONS.has(extension)) return null;
    return signature.kind;
  }
  return isBzip2(bytes) ? "a bzip2 archive" : null;
}

/**
 * Says what kind of executable or nested archive a file is (S-H5), or returns null. Detection is
 * by content; executable and library extensions are reported whatever the content.
 */
export function detectExecutable(path: string, bytes: Uint8Array): string | null {
  const extension = extensionOf(path);
  const byExtension =
    EXECUTABLE_EXTENSIONS.get(extension) ??
    (/\.so(?:\.\d+)+$/i.test(fileNameOf(path)) ? "a shared library (.so)" : null);
  return byExtension ?? kindFromContent(bytes, extension);
}
