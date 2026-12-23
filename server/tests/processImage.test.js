const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const {
  MAX_DIMENSION,
  PROFILE_MAX_DIMENSION,
  detectImageType,
  toOptimizedWebp,
} = require("../utils/processImage");

function makeImage(format, width = 64, height = 48) {
  return sharp({ create: { width, height, channels: 3, background: "#f28c4b" } })[format]().toBuffer();
}

describe("detectImageType", () => {
  test("recognises JPEG, PNG and WebP by their first bytes", async () => {
    assert.equal(detectImageType(await makeImage("jpeg")), "image/jpeg");
    assert.equal(detectImageType(await makeImage("png")), "image/png");
    assert.equal(detectImageType(await makeImage("webp")), "image/webp");
  });

  test("rejects anything else, whatever the file name or MIME type claims", () => {
    assert.equal(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
    assert.equal(detectImageType(Buffer.from("GIF89a-not-allowed")), null);
    assert.equal(detectImageType(Buffer.alloc(4)), null);
    assert.equal(detectImageType("not a buffer"), null);
  });
});

describe("toOptimizedWebp", () => {
  test("re-encodes as WebP and drops EXIF metadata", async () => {
    const input = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#000" } })
      .withExif({ IFD0: { Copyright: "Test fixture" } })
      .jpeg()
      .toBuffer();
    assert.ok((await sharp(input).metadata()).exif, "the fixture should carry EXIF data");

    const output = await sharp(await toOptimizedWebp(input)).metadata();
    assert.equal(output.format, "webp");
    assert.equal(output.exif, undefined);
  });

  test("scales large images down and leaves small ones alone", async () => {
    const large = await sharp(await toOptimizedWebp(await makeImage("png", MAX_DIMENSION + 400, 1000))).metadata();
    assert.equal(large.width, MAX_DIMENSION);

    const small = await sharp(await toOptimizedWebp(await makeImage("png", 300, 200))).metadata();
    assert.deepEqual([small.width, small.height], [300, 200]);
  });

  test("uses the smaller limit for profile photos", async () => {
    const portrait = await makeImage("jpeg", 1600, 2000);
    const output = await sharp(await toOptimizedWebp(portrait, { maxDimension: PROFILE_MAX_DIMENSION })).metadata();
    assert.equal(output.height, PROFILE_MAX_DIMENSION);
  });

  test("fails on files that only pretend to be images", async () => {
    const fake = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from("this is not really a JPEG")]);
    await assert.rejects(toOptimizedWebp(fake));
  });
});
