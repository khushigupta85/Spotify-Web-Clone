// Add your Supabase project URL and anon/publishable key here.
// Supabase Dashboard -> Project Settings -> API. Never put the service_role key here.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://djwzbddxwpoquxyjwznj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_f1YvqSi4CjVOSZ0QjVjQdQ_2Js_mdND";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const isSupabaseConfigured =
  !SUPABASE_URL.includes("YOUR_SUPABASE") &&
  !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
