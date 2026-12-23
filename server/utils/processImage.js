const sharp = require("sharp");

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_DIMENSION = 2000;
// Portraits are shown at most ~450px wide, so 1200px covers high-density screens.
const PROFILE_MAX_DIMENSION = 1200;
// Roughly 40 megapixels. Stops "decompression bomb" files that are small on disk but huge in memory.
const MAX_INPUT_PIXELS = 40_000_000;

// The MIME type in an upload comes from the browser and can be faked,
// so the file's first bytes decide what it really is.
function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

// Re-encodes an upload as WebP. Decoding it proves it is a real image, the output
// carries no EXIF/GPS metadata, and oversized images are scaled down.
function toOptimizedWebp(buffer, { maxDimension = MAX_DIMENSION } = {}) {
  return sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate() // apply the EXIF orientation before metadata is dropped
    .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

module.exports = {
  MAX_DIMENSION,
  PROFILE_MAX_DIMENSION,
  detectImageType,
  toOptimizedWebp,
};
