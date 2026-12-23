# Deployment Guide

## Frontend

The frontend lives in `client/`. `npm run build --prefix client` builds the app and then pre-renders the home page (`client/scripts/prerender.mjs`): the build loads the profile and projects from the API and writes them into `index.html`, together with link-preview tags, `admin.html` (the shell for `/admin` pages), `404.html`, `robots.txt` and, when the site address is known, `sitemap.xml`.

### Vercel

`vercel.json` at the repository root holds the whole setup: install and build commands, the `client/dist` output folder, the `/admin` rewrites and the security headers. Import the repository with the root directory left as the repository root.

### Netlify or Cloudflare Pages

- Base (root) directory: `client`
- Build command: `npm run build`
- Publish (output) directory: `dist` inside `client`

`client/public/_headers` and `client/public/_redirects` are copied into the build and give these hosts the same security headers and `/admin` routing as `vercel.json`.

These host files follow each host's documented format but have not been tried on a live deploy yet. After the first deploy, check the response headers and that refreshing `/admin/login` loads the login page.

### Environment variables

- `VITE_API_BASE_URL`: the deployed backend URL. The build also uses it to pre-render the home page.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`: used only by the admin login.
- `VITE_SITE_URL`: the public address, such as `https://your-domain.com`. It is used for the canonical URL, the link-preview image and the sitemap. When it is empty, the build uses the production address that Vercel or Netlify provide.
- Optional: `PRERENDER_TIMEOUT_MS` (default `30000`) sets how long the build waits for the API. Raise it if your API host sleeps when idle. `PRERENDER_FETCH=0` skips the API and pre-renders the bundled fallback content.

`VITE_ADMIN_EMAIL` is no longer used: the server decides who the admin is. Remove it from your hosting settings.

### Content updates

The pre-rendered HTML is a snapshot of the content at build time. Visitors always see the latest content, because the page reloads it from the API, but search engines and link previews see the snapshot until the next deploy. Redeploy after editing content in the admin, or set up a deploy hook to do it for you.

### Security headers

`vercel.json` and `client/public/_headers` set the same Content-Security-Policy and other security headers. The policy allows the small theme script in `client/index.html` by its SHA-256 hash. If you change that script, the build and the tests fail and print the new hash to put in both files.

`connect-src` and `img-src` allow any `https:` address, so the site works with any API and Supabase project. To tighten them, replace `https:` with your API and Supabase origins.

## Backend

The backend lives in `server/` and can be deployed to Render, Railway, Fly.io, or another Node.js host.

Recommended settings:

- Install command: `npm install --prefix server`
- Start command: `npm start --prefix server`
- Environment variables:
  - `PORT`
  - `CLIENT_URL`
  - `TRUST_PROXY` (set to `1` on Render, Railway or Fly.io so rate limits see each visitor's real IP)
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `SUPABASE_STORAGE_BUCKET`
  - `RESEND_API_KEY`
  - `RESEND_FROM_EMAIL`
  - `ADMIN_EMAIL` (the only account allowed into the admin dashboard)

Set `CLIENT_URL` to the deployed frontend URL so CORS allows the production site.

## Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run `server/supabase-schema.sql`.
4. Confirm the storage bucket named in `SUPABASE_STORAGE_BUCKET` (default `portfolio-images`) exists and is public if the frontend should display uploaded images.
5. Keep the service role key backend-only. Never expose it in frontend code.
6. Under Authentication settings, turn off new user sign-ups. Only the admin account should exist.

### Row Level Security

The schema turns on Row Level Security for every table and revokes direct table access from the `anon` and `authenticated` roles. The browser only uses Supabase for admin login; all data goes through the Express API, which uses the service role key (it bypasses RLS).

If your project was set up with an older copy of the schema, run the "Row Level Security" block at the end of `server/supabase-schema.sql` in the SQL Editor. Afterwards, Advisors → Security Advisor should show no "RLS disabled" errors.

## Resend

1. Create a Resend API key.
2. Verify your sending domain or sender email.
3. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` on the backend host.

## Production Checklist

- Rotate any keys that were previously exposed.
- Use production environment variables on the hosting platforms.
- Confirm CORS `CLIENT_URL` matches the deployed frontend origin.
- Set `TRUST_PROXY=1` on the backend host.
- Confirm Supabase's Security Advisor reports no tables with RLS disabled.
- Confirm new user sign-ups are disabled in Supabase Auth.
- Confirm `ADMIN_EMAIL` on the backend is the admin account's email.
- Set `VITE_SITE_URL` and check the link preview by sharing the site address in a private message.
- Check the response headers of the deployed site, and that refreshing `/admin/login` works.
- Confirm the contact form posts to the deployed backend.
- Confirm image uploads reach Supabase Storage. Uploads are converted to WebP, so re-upload the profile photo once to replace the original 1.8 MB PNG.
