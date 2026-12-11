// Leaderboard backend config. The anon key is public by design; Row Level
// Security and the submit_leaderboard_score RPC enforce what it can do
// (see docs/supabase-setup.md). Loaded right after the pinned Supabase CDN script.
const SUPABASE_URL = 'https://ezbkfhzddyjamndzhqxq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6YmtmaHpkZHlqYW1uZHpocXhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4OTk1MTksImV4cCI6MjA5OTQ3NTUxOX0.tbsZ_j8RG9vYIrypj6g5iv49J_n-AF6ixyKb6abmH9Q';
let supabaseClient = null;
try {
  supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch(e) {
  console.warn('Supabase client failed to initialize -- leaderboard will be unavailable.', e);
}
