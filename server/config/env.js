const { z } = require("zod");
require("dotenv").config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  // Number of reverse proxies in front of the API (Render, Railway and Fly.io each add 1).
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_STORAGE_BUCKET: z.string().min(1).default("portfolio-images"),
  RESEND_API_KEY: z.string().optional().default(""),
  RESEND_FROM_EMAIL: z.string().optional().default(""),
  ADMIN_EMAIL: z.string().email(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const missing = parsedEnv.error.issues.map((issue) => issue.path.join(".")).join(", ");
  console.error(`Environment validation failed. Check server/.env for: ${missing}`);
  process.exit(1);
}

const env = parsedEnv.data;

if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
  console.warn("Resend is not fully configured. Admin email replies will be disabled until RESEND_API_KEY and RESEND_FROM_EMAIL are set.");
}

module.exports = env;
