// Required first by every test file. Fixed, fake settings mean tests never read the real
// server/.env values or reach real services: dotenv leaves variables that are already set alone.
Object.assign(process.env, {
  NODE_ENV: "test",
  PORT: "5099",
  CLIENT_URL: "http://localhost:5173",
  TRUST_PROXY: "0",
  // Nothing listens on port 9, so an accidental database call fails fast instead of hitting Supabase.
  SUPABASE_URL: "http://127.0.0.1:9",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
  SUPABASE_STORAGE_BUCKET: "test-bucket",
  RESEND_API_KEY: "re_test_key",
  RESEND_FROM_EMAIL: "Portfolio <portfolio@example.com>",
  ADMIN_EMAIL: "admin@example.com",
});
