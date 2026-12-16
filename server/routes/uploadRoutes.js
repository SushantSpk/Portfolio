const crypto = require("crypto");
const express = require("express");
const env = require("../config/env");
const requireAdmin = require("../middleware/requireAdmin");
const upload = require("../middleware/upload");
const asyncHandler = require("../utils/asyncHandler");
const { PROFILE_MAX_DIMENSION, detectImageType, toOptimizedWebp } = require("../utils/processImage");

const router = express.Router();

function cleanFolderName(value) {
  const fallback = "uploads";
  const folder = String(value || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9-_/]/g, "-")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");

  return folder || fallback;
}

router.post(
  "/",
  requireAdmin,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded. Use a multipart field named file.",
      });
    }

    if (!detectImageType(req.file.buffer)) {
      return res.status(400).json({
        error: "File content is not a valid JPG, PNG, or WEBP image.",
      });
    }

    const folder = cleanFolderName(req.body.folder);
    const maxDimension = folder.startsWith("profile") ? PROFILE_MAX_DIMENSION : undefined;

    let optimizedImage;
    try {
      optimizedImage = await toOptimizedWebp(req.file.buffer, { maxDimension });
    } catch {
      return res.status(400).json({
        error: "The image could not be processed. Try exporting it again as JPG or PNG.",
      });
    }

    const bucket = env.SUPABASE_STORAGE_BUCKET;
    const storagePath = `${folder}/${Date.now()}-${crypto.randomUUID()}.webp`;

    const { error: uploadError } = await req.supabase.storage
      .from(bucket)
      .upload(storagePath, optimizedImage, {
        contentType: "image/webp",
        // File names are unique, so browsers and CDNs can safely cache them for a year.
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = req.supabase.storage.from(bucket).getPublicUrl(storagePath);

    res.status(201).json({
      path: storagePath,
      publicUrl: data.publicUrl,
    });
  })
);

module.exports = router;
