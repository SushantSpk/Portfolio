# Clean Export Guide

Use Git to create a clean zip for submission:

```bash
git archive --format=zip --output portfolio-clean.zip HEAD
```

This includes tracked source files only and excludes `.git`.

Before sharing any manual zip, make sure it does not contain:

- `.env` files
- `node_modules`
- `dist` or `build` folders
- logs
- `.chrome-check` or `.chrome-profile`
- cache folders
- `.git`

If secrets were ever included in a zip or public repository, rotate them from Supabase, Resend, or the relevant provider dashboard.
