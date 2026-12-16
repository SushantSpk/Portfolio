const { z } = require("zod");
const { optionalText, optionalUrl } = require("./common");

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  role: optionalText(140),
  bio: optionalText(2000),
  location: optionalText(120),
  profile_image_url: optionalUrl,
  resume_url: optionalUrl,
  email: z.string().trim().email("Email must be valid").max(140).optional().or(z.literal("")),
});

module.exports = {
  profileSchema,
};
