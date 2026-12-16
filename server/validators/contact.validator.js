const { z } = require("zod");
const { optionalText } = require("./common");

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Email must be valid").max(120),
  company: optionalText(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  // Honeypot: the form hides this field from people, so any value means a bot filled it in.
  website: z.string().max(200).optional(),
});

module.exports = {
  contactSchema,
};
