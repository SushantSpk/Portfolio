const express = require("express");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

// The admin UI asks here whether the signed-in Supabase user is the admin.
// The allowed address (ADMIN_EMAIL) stays on the server instead of shipping in the browser bundle.
router.get("/", requireAdmin, (req, res) => {
  res.json({ email: req.adminUser.email });
});

module.exports = router;
