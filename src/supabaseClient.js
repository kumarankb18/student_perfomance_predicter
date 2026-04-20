import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = "https://mbdoigzxwzozebmmpatz.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_Jsrfo_tYP1l_1L6_h5HapQ_v3sl-8Of"

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('http') &&
  typeof SUPABASE_ANON_KEY === 'string' &&
  SUPABASE_ANON_KEY.length > 0

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase is not configured correctly. Update src/supabaseClient.js with a valid Supabase URL and anon key.',
  )
}
