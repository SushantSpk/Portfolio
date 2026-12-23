# Sushant Sapkota Portfolio CMS

## Overview

This is a full-stack personal portfolio and content management system. The public site presents portfolio content, selected projects, capabilities, and a contact form. The admin dashboard allows authenticated management of profile content, project records, project screenshots, inbound contact messages, and email replies.

The project uses a React/Vite frontend, an Express backend, Supabase PostgreSQL/Storage, Supabase Auth for admin access, and Resend for message replies.

## Features

- Public responsive portfolio website with light and dark themes
- Motion on load, scroll and hover that switches off for visitors who prefer reduced motion
- Home page pre-rendered at build time, with link-preview tags and structured data
- Supabase-authenticated admin dashboard, with the admin check done on the server
- One-hour protected admin session timeout
- Editable profile/about content
- Project create, read, update, duplicate, delete, feature, order, and image upload
- Supabase PostgreSQL integration
- Supabase Storage image upload (converted to WebP, metadata stripped)
- Contact form message capture with spam protection
- Admin message inbox with search, filters, status updates, and Resend replies
- Security headers for Vercel, Netlify and Cloudflare Pages
- Automated tests for the API, image processing, validation and key page sections
- Root-level `npm run dev` workflow for client and server together

## Tech Stack

Frontend:
- React
- Vite
- React Router
- Axios
- Supabase JavaScript client (admin only)
- CSS, with the Archivo variable font self-hosted
- Vitest and Testing Library for tests

Backend:
- Node.js
- Express.js
- Supabase JavaScript client
- Resend
- Multer
- sharp (image processing)
- Helmet
- Express Rate Limit
- Zod
- Node's test runner and Supertest for tests

Database and Storage:
- Supabase PostgreSQL
- Supabase Storage
- Supabase Auth

## Folder Structure

```text
project-root/
  client/                  React + Vite frontend
  server/                  Express API and Supabase integration
  legacy-static-version/   Earlier static HTML/CSS/JS version kept for reference
  .github/workflows/       CI workflow
  README.md
  DEPLOYMENT.md
  SECURITY.md
  EXPORT.md
  package.json
  .gitignore
```

## Getting Started

Install root tooling:

```bash
npm install
```

Install frontend and backend dependencies:

```bash
npm run install:all
```

Start the full project from the root:

```bash
npm run dev
```

The client runs on the configured Vite development port. The server runs on the configured backend `PORT` from `server/.env`.

## Environment Variables

Copy the example files before running locally:

```bash
copy client\.env.example client\.env
copy server\.env.example server\.env
```

On macOS/Linux:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

| Variable | Location | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `client/.env` | Frontend API base URL |
| `VITE_SUPABASE_URL` | `client/.env` | Supabase project URL for auth |
| `VITE_SUPABASE_ANON_KEY` | `client/.env` | Supabase publishable/anon key for frontend auth |
| `VITE_SITE_URL` | `client/.env` | Public site address for link previews, canonical URL and sitemap (optional locally) |
| `PORT` | `server/.env` | Express server port |
| `CLIENT_URL` | `server/.env` | Allowed frontend origin for CORS |
| `TRUST_PROXY` | `server/.env` | Number of proxies in front of the API (`1` on Render, Railway or Fly.io) |
| `SUPABASE_URL` | `server/.env` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `server/.env` | Backend-only Supabase service role key |
| `SUPABASE_STORAGE_BUCKET` | `server/.env` | Supabase Storage bucket for uploaded images |
| `RESEND_API_KEY` | `server/.env` | Resend API key for replies |
| `RESEND_FROM_EMAIL` | `server/.env` | Verified sender identity for Resend |
| `ADMIN_EMAIL` | `server/.env` | The only account allowed into the admin dashboard |

Never commit real `.env` files.

## Database Setup

Use the SQL schema in:

```text
server/supabase-schema.sql
```

Open the Supabase SQL Editor, paste the schema, and run it once for your project. It creates the profile, projects, contact messages, reply tables, and the `portfolio-images` storage bucket setup.

## Available Scripts

Root scripts:

```bash
npm run dev          # Run server and client together
npm run install:all  # Install client and server dependencies
npm run build        # Build and pre-render the frontend
npm run lint         # Lint the frontend
npm test             # Run client and server tests
npm run start        # Start the backend
```

Client scripts:

```bash
npm run dev --prefix client
npm run build --prefix client
npm run lint --prefix client
npm test --prefix client
npm run preview --prefix client
npm run brand-assets --prefix client   # Regenerate icons and the link-preview image
```

Server scripts:

```bash
npm run dev --prefix server
npm start --prefix server
npm test --prefix server
```

## Editing Content

| What | Where |
| --- | --- |
| Name, role, bio, location, email, photo, résumé link | Admin dashboard, Profile |
| Projects, screenshots and project links | Admin dashboard, Projects |
| About text, experience, the moving band, skills, services, contact heading, social links, page title and description | `client/src/content/site.js` |
| Content shown if the API can't be reached | `client/src/data/fallbackData.js` |
| Colours, spacing and type (site and admin) | Tokens at the top of `client/src/styles.css` |
| Favicon and link-preview image | `npm run brand-assets --prefix client` (uses the name and role in `fallbackData.js`, and your current job and the moving band in `site.js`) |

Project links only appear on the site when they are full `https://` addresses, so placeholders such as `#contact` stay hidden.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for frontend, backend, Supabase, and Resend deployment guidance.

## Screenshots And Case Studies

Upload project screenshots in the admin dashboard; the server stores them as optimized WebP files in Supabase Storage.

TODO:
- Add real screenshots for each portfolio project.
- Add real live demo URLs where available.
- Add real GitHub or case study URLs where available.
- Replace the placeholder organisation names in the experience list.

## Clean Export

See [EXPORT.md](EXPORT.md) for creating a clean submission zip without secrets, dependencies, build output, logs, or `.git`.

## Future Improvements

- Add case-study pages for individual projects
- Add analytics
- Add CI/CD deployment steps
- Continue accessibility audits

## License

This project is for portfolio and educational purposes.
