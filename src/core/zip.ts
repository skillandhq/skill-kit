import { deflateRawSync } from "node:zlib";

export interface ZipInputFile {
  /** Relative to the root folder, using "/" separators. */
  path: string;
  content: Uint8Array;
  /** Unpacks with mode 755 instead of 644. */
  executable?: boolean;
}

const LOCAL_FILE_HEADER = 0x04034b50;
const CENTRAL_DIRECTORY_HEADER = 0x02014b50;
const END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const METHOD_STORE = 0;
const METHOD_DEFLATE = 8;
const UTF8_FLAG = 0x0800;
const VERSION_MADE_BY_UNIX = 0x0314;
const VERSION_NEEDED = 20;
const MODE_FILE = 0o100644 << 16;
const MODE_EXECUTABLE = 0o100755 << 16;
// Fixed DOS timestamp (1980-01-01 00:00:00) for byte-for-byte reproducible archives.
const FIXED_TIME = 0;
const FIXED_DATE = 0x0021;

const encoder = new TextEncoder();

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = (CRC_TABLE[(c ^ (bytes[i] as number)) & 0xff] as number) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const FOLDER_NAME = /^[a-z0-9][a-z0-9._-]{0,127}$/i;

export function isValidFolderName(name: string): boolean {
  return FOLDER_NAME.test(name) && name !== "." && name !== "..";
}

function compareUtf8(a: Uint8Array, b: Uint8Array): number {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const d = (a[i] as number) - (b[i] as number);
    if (d !== 0) return d;
  }
  return a.length - b.length;
}

/** Creates a deterministic, cross-platform ZIP archive rooted under `rootFolder/`. */
export function createDeterministicZip(
  rootFolder: string,
  files: readonly ZipInputFile[],
): Uint8Array {
  if (!isValidFolderName(rootFolder)) {
    throw new Error(`Invalid ZIP root folder name: "${rootFolder}".`);
  }
  const seen = new Set<string>();
  const prepared = files
    .map((file) => {
      const clean = file.path.replaceAll("\\", "/").replace(/^\/+/, "");
      if (!clean || clean.split("/").some((p) => !p || p === "." || p === "..")) {
        throw new Error(`Invalid ZIP entry path: "${file.path}".`);
      }
      const fullPath = `${rootFolder}/${clean}`;
      const lower = fullPath.toLowerCase();
      if (seen.has(lower)) {
        throw new Error(`Duplicate ZIP entry path: "${fullPath}".`);
      }
      seen.add(lower);
      const name = encoder.encode(fullPath);
      const raw = file.content;
      const deflated = deflateRawSync(raw, { level: 9 });
      const useDeflate = deflated.length < raw.length;
      return {
        name,
        raw,
        data: useDeflate ? new Uint8Array(deflated.buffer, deflated.byteOffset, deflated.byteLength) : raw,
        method: useDeflate ? METHOD_DEFLATE : METHOD_STORE,
        crc: crc32(raw),
        attributes: file.executable ? MODE_EXECUTABLE : MODE_FILE,
      };
    })
    .sort((a, b) => compareUtf8(a.name, b.name));

  let localSize = 0;
  let centralSize = 0;
  for (const entry of prepared) {
    localSize += 30 + entry.name.length + entry.data.length;
    centralSize += 46 + entry.name.length;
  }
  const totalSize = localSize + centralSize + 22;
  const output = new Uint8Array(totalSize);
  const view = new DataView(output.buffer);

  const offsets: number[] = [];
  let cursor = 0;
  for (const entry of prepared) {
    offsets.push(cursor);
    view.setUint32(cursor, LOCAL_FILE_HEADER, true);
    view.setUint16(cursor + 4, VERSION_NEEDED, true);
    view.setUint16(cursor + 6, UTF8_FLAG, true);
    view.setUint16(cursor + 8, entry.method, true);
    view.setUint16(cursor + 10, FIXED_TIME, true);
    view.setUint16(cursor + 12, FIXED_DATE, true);
    view.setUint32(cursor + 14, entry.crc, true);
    view.setUint32(cursor + 18, entry.data.length, true);
    view.setUint32(cursor + 22, entry.raw.length, true);
    view.setUint16(cursor + 26, entry.name.length, true);
    view.setUint16(cursor + 28, 0, true);
    output.set(entry.name, cursor + 30);
    output.set(entry.data, cursor + 30 + entry.name.length);
    cursor += 30 + entry.name.length + entry.data.length;
  }

  const centralOffset = cursor;
  for (let i = 0; i < prepared.length; i++) {
    const entry = prepared[i]!;
    view.setUint32(cursor, CENTRAL_DIRECTORY_HEADER, true);
    view.setUint16(cursor + 4, VERSION_MADE_BY_UNIX, true);
    view.setUint16(cursor + 6, VERSION_NEEDED, true);
    view.setUint16(cursor + 8, UTF8_FLAG, true);
    view.setUint16(cursor + 10, entry.method, true);
    view.setUint16(cursor + 12, FIXED_TIME, true);
    view.setUint16(cursor + 14, FIXED_DATE, true);
    view.setUint32(cursor + 16, entry.crc, true);
    view.setUint32(cursor + 20, entry.data.length, true);
    view.setUint32(cursor + 24, entry.raw.length, true);
    view.setUint16(cursor + 28, entry.name.length, true);
    view.setUint16(cursor + 30, 0, true);
    view.setUint16(cursor + 32, 0, true);
    view.setUint16(cursor + 34, 0, true);
    view.setUint16(cursor + 36, 0, true);
    view.setUint32(cursor + 38, entry.attributes, true);
    view.setUint32(cursor + 42, offsets[i]!, true);
    output.set(entry.name, cursor + 46);
    cursor += 46 + entry.name.length;
  }

  view.setUint32(cursor, END_OF_CENTRAL_DIRECTORY, true);
  view.setUint16(cursor + 4, 0, true);
  view.setUint16(cursor + 6, 0, true);
  view.setUint16(cursor + 8, prepared.length, true);
  view.setUint16(cursor + 10, prepared.length, true);
  view.setUint32(cursor + 12, centralSize, true);
  view.setUint32(cursor + 16, centralOffset, true);
  view.setUint16(cursor + 20, 0, true);

  return output;
}
