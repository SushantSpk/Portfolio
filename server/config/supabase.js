const { createClient } = require("@supabase/supabase-js");
const env = require("./env");

let supabase;

function getSupabase() {
  if (supabase) return supabase;

  supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabase;
}

module.exports = {
  getSupabase,
};
