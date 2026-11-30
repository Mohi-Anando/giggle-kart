import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://ozdumxarokzgmqtjwnol.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_pPG1w4gh1_-z9-UQzELNog_e7T6zF62";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
