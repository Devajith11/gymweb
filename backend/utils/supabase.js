const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_KEY || '';

// Detect placeholder values (not a real project yet)
const isConfigured =
  url && !url.includes('your-project-id') &&
  key && !key.includes('your-service-role-key');

const supabaseAdmin = isConfigured ? createClient(url, key) : null;

module.exports = { supabaseAdmin, supabaseConfigured: !!isConfigured };
