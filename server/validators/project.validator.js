const { z } = require("zod");
const { optionalText, optionalUrl } = require("./common");

const projectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required").max(140),
  category: optionalText(80),
  description: optionalText(1200),
  image_url: optionalUrl,
  shot_label: optionalText(120),
  tech_stack: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  live_url: optionalUrl,
  case_study_url: optionalUrl,
  github_url: optionalUrl,
  display_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_featured: z.boolean().optional().default(false),
});

module.exports = {
  projectSchema,
};
