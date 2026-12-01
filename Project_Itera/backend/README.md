# Cloud setup
Create a free Supabase project under your own account. Run sync.sql in the SQL editor once. Enable email authentication and configure email confirmation. Use only the publishable/anon key in a client. Never commit a service-role key or database password.

The snapshot RPC rejects stale versions instead of silently overwriting another device. A frontend conflict resolution UI and account-specific local storage must be implemented before enabling live sync. cloud.js is an unconnected client module, not a finished integration. Google OAuth and device testing remain pending.
