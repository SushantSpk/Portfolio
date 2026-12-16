import { supabase } from '../lib/supabaseClient.js'

// Admin-only module. Keeping the Supabase import here (and out of axios.js)
// keeps the Supabase SDK out of the bundle public visitors download.
export async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  return token ? { Authorization: `Bearer ${token}` } : {}
}
