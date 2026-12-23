# Security

## Secrets

Never commit `.env` files or real API keys. Use `client/.env.example` and `server/.env.example` as templates, then create local `.env` files on each machine or deployment platform.

If any secret was ever exposed in chat, source control, screenshots, logs, or a shared zip, rotate it immediately from the provider dashboard.

Rotate these especially carefully:

- Supabase service role key
- Supabase publishable/anon key if you want to invalidate exposed client configuration
- Resend API key

Keep production and development keys separate whenever possible.

## How the project is protected

### Admin access

- The admin logs in with Supabase Auth. Every admin API request is checked on the server: the Supabase session must be valid and its email must match `ADMIN_EMAIL`.
- The admin dashboard asks the server (`GET /api/admin/session`) whether the signed-in account is the admin, so the admin email is not shipped in the public JavaScript.
- Admin API responses are sent with `Cache-Control: no-store`, so browsers and proxies don't keep copies.
- New sign-ups should be turned off in Supabase Auth (see `DEPLOYMENT.md`).

### Database

- Row Level Security is on for every table, and the `anon` and `authenticated` roles have no direct table access. Only the Express API reads and writes data, using the service role key, which never leaves the server.

### Uploads

- The server checks each file's first bytes (JPEG, PNG or WebP only) instead of trusting its name or MIME type.
- Every upload is decoded and re-encoded as WebP, which strips EXIF and GPS metadata and scales large images down. Very large pixel counts are refused.

### Contact form

- Input is validated on the server, submissions are rate-limited per visitor, and a hidden field catches simple bots without telling them.
- The contact email address is left out of the pre-rendered HTML, so address scrapers that don't run JavaScript don't see it.

### Browser security headers

`vercel.json` and `client/public/_headers` send a Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, HSTS and `Cross-Origin-Opener-Policy`. The policy only allows scripts from the site itself plus the small theme script in `client/index.html`, which is allowed by its SHA-256 hash. The build and the tests fail if that script and the hash drift apart.

### Checks

`npm test` covers the API's security behaviour (admin checks, the spam trap, headers, CORS), upload processing, input validation and the hosting config. CI runs the tests, lints, builds and fails on high-severity advisories in production dependencies. Dependabot opens weekly update pull requests.

## Clean Sharing

Do not share zipped projects containing:

- `.env` files
- `node_modules`
- `dist` or `build` output
- logs
- browser profile folders
- `.git`

Use the clean export guidance in `EXPORT.md` before submitting or sharing the project.
