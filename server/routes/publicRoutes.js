const express = require("express");
const { getSupabase } = require("../config/supabase");
const asyncHandler = require("../utils/asyncHandler");
const validate = require("../middleware/validate");
const { contactSchema } = require("../validators/contact.validator");

const router = express.Router();

function requireSupabase(req, res, next) {
  const supabase = getSupabase();

  if (!supabase) {
    return res.status(500).json({
      error: "Supabase is not configured. Check server/.env.",
    });
  }

  req.supabase = supabase;
  return next();
}

function assertRequired(value, label) {
  if (!value || String(value).trim() === "") {
    const error = new Error(`${label} is required.`);
    error.statusCode = 400;
    throw error;
  }
}

// Public uptime check. Configuration details stay out of the response.
router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.get(
  "/profile",
  requireSupabase,
  asyncHandler(async (req, res) => {
    const { data, error } = await req.supabase
      .from("profile")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    res.json(data || null);
  })
);

router.get(
  "/projects",
  requireSupabase,
  asyncHandler(async (req, res) => {
    const { data, error } = await req.supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data || []);
  })
);

router.post(
  "/contact",
  requireSupabase,
  validate(contactSchema),
  asyncHandler(async (req, res) => {
    const { name, email, company, message, website } = req.body;

    // Honeypot filled in: answer like a normal success so the bot learns nothing, but store nothing.
    if (website) {
      return res.status(201).json({ message: "Message received." });
    }

    assertRequired(name, "Name");
    assertRequired(email, "Email");
    assertRequired(message, "Message");

    const { error } = await req.supabase.from("contact_messages").insert({
      name: name.trim(),
      email: email.trim(),
      company: company ? company.trim() : null,
      message: message.trim(),
    });

    if (error) throw error;

    // Don't echo the stored row (ids, status) back to anonymous visitors.
    return res.status(201).json({ message: "Message received." });
  })
);

module.exports = router;
