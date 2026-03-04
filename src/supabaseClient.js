import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://krwlcdgdfedaxkcpnmnf.supabase.co'
const supabaseKey = 'sb_publishable_Q2i9zYKOay5A9OfWJ26ySg_8lxGKmLb'
export const supabase = createClient(supabaseUrl, supabaseKey)