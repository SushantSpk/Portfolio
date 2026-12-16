const { z } = require("zod");

const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""));

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true;
    if (value.startsWith("#")) return true;
    // A path on this site. "//host/..." is a link to another site, so it must be a full URL.
    if (value.startsWith("/") && !value.startsWith("//")) return true;

    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:";
    } catch {
      return false;
    }
  }, "Must be a valid URL or anchor link")
  .optional()
  .or(z.literal(""));

module.exports = {
  optionalText,
  optionalUrl,
};
