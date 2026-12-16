const { z } = require("zod");

const messageStatusSchema = z.object({
  status: z.enum(["unread", "read", "replied"]),
});

const replySchema = z.object({
  reply_body: z.string().trim().min(2, "Reply body is required").max(5000),
});

module.exports = {
  messageStatusSchema,
  replySchema,
};
