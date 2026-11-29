import { closeSync, openSync, readSync } from "node:fs";
import { join } from "node:path";

const cache = new Map<string, [number, number] | null>();

/**
 * Width and height of an image in `public/` (PNG, JPEG or WebP), read from its header at build time,
 * so a frame can take the picture's own proportions instead of cropping it. null if unknown. Server only
 * (it reads the file system).
 */
export function imageSize(publicPath: string): [number, number] | null {
  if (cache.has(publicPath)) return cache.get(publicPath)!;
  let size: [number, number] | null = null;
  try {
    const fd = openSync(join(process.cwd(), "public", publicPath), "r");
    const b = Buffer.alloc(64 * 1024);
    const n = readSync(fd, b, 0, b.length, 0);
    closeSync(fd);
    size = parse(b.subarray(0, n));
  } catch {
    size = null;
  }
  cache.set(publicPath, size);
  return size;
}

function parse(b: Buffer): [number, number] | null {
  // PNG: the IHDR chunk follows the 8-byte signature
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  // WebP: RIFF....WEBP then VP8 / VP8L / VP8X
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8L") {
      const v = b.readUInt32LE(21);
      return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)];
    }
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    return null;
  }
  // JPEG: walk the segments to the first start-of-frame marker
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}
