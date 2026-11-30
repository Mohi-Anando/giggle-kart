# Giggle Kart

Premium Bengali-first product landing page and Supabase order foundation for Giggle Kart.

## Local setup (Windows 11)

1. Install Node.js LTS and Git for Windows.
2. Open this folder in your preferred editor and create a `.env` file from `.env.example`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using your Supabase project's **Project Settings → API**. The public publishable/anon key is intended for browser use; never put a service-role key here.
4. Install project dependencies using your editor's package manager or the development environment's dependency install action, then start the Vite development server.
5. In Supabase SQL Editor, run `supabase/schema.sql`, then run `supabase/admin_schema.sql`.
6. Submit one test order using a valid Bangladesh mobile number, and verify it in Supabase Table Editor → `orders`.

## Admin provisioning

1. In Supabase Authentication, disable public sign-ups and create the owner account manually (invite/create user).
2. Copy that user's UUID from Authentication → Users.
3. As project owner, add only that UUID to the admin allowlist in SQL Editor: `insert into public.admin_profiles (user_id) values ('YOUR_AUTH_USER_UUID');`
4. Log in at `/admin/login`. Admin access requires an allowlisted authenticated user for database operations. Never add public registration or expose a service-role key.

## Database notes

`supabase/schema.sql` creates the order table with RLS, server-calculated totals, a privileged RPC for anonymous customer orders, and short duplicate-submit throttling. Customers cannot directly select or modify orders. `supabase/admin_schema.sql` adds admin allowlisting and timestamped status history. Execute the SQL in Supabase SQL Editor; migration files are not automatically applied by this static frontend.

## Hosting

This Vite frontend can be deployed as static assets on Cloudflare Pages. The Cloudflare account/project connection and repository authorization are not available from this workspace, so no deployment has been performed and no live URL is claimed. For Pages, connect the GitHub repository, set the build command to `npm run build`, output directory to `dist`, and add the two `VITE_SUPABASE_*` variables in project settings. Add your deployed origin and the preview origin to Supabase Authentication URL Configuration if you later enable email/OAuth flows. Connect a custom domain in Cloudflare Pages → Custom domains; Cloudflare provisions HTTPS after DNS verification. Review Cloudflare's then-current terms/pricing for your specific use before launch.

## Current scope and security

Implemented: responsive product landing page, provided logo/product imagery, color gallery and lightbox, size selector, phone validation, delivery calculator, server-side order submission contract, order confirmation only after persistence, Supabase Auth login gate, SQL order schema, and admin allowlist/status-history foundation.

Not complete: full admin order table, editable CMS/product catalog, image upload UI/storage policies, invoice/export, delivery/exchange page, and live deployment. A secure full management system depends on the actual Supabase project being reachable and configured; the connected project lookup failed during this session. Do not accept live customer orders until SQL has been run against the intended project and a test order is verified.

Security: no service-role key is used by the frontend. Customer order reads are denied by RLS; only the validation RPC can insert. The admin SQL restricts management to explicitly allowlisted Auth users. Do not set broad public table grants or policies.
