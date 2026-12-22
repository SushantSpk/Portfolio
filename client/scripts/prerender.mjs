// Runs after `vite build`. Turns the empty app shell into a complete home page:
//   1. loads live profile and projects from the API (falls back to src/data/fallbackData.js),
//   2. renders the page to HTML so visitors and search engines get content without waiting for JS,
//   3. adds link-preview (Open Graph / Twitter) tags and Person structured data,
//   4. writes admin.html (the shell for /admin routes), 404.html, robots.txt and sitemap.xml,
//   5. stops the build if the Content-Security-Policy no longer allows the inline theme script.
import { createHash } from 'node:crypto'
import { access, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repoDir = path.resolve(clientDir, '..')
const distDir = path.join(clientDir, 'dist')
const ssrDir = path.join(clientDir, 'dist-ssr')

const FETCH_TIMEOUT_MS = Number(process.env.PRERENDER_TIMEOUT_MS) || 30_000
const PROFILE_FIELDS = ['full_name', 'role', 'bio', 'location', 'profile_image_url', 'resume_url', 'email']
const PROJECT_FIELDS = [
  'id', 'title', 'category', 'description', 'image_url', 'tech_stack',
  'live_url', 'case_study_url', 'github_url', 'is_featured', 'display_order',
]

const log = (message) => console.log(`[prerender] ${message}`)
const warn = (message) => console.warn(`[prerender] warning: ${message}`)

const escapeHtml = (value) =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// JSON inside <script> must not be able to close the tag early.
const jsonForScript = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

const pick = (source, fields) =>
  Object.fromEntries(fields.filter((field) => source?.[field] !== undefined).map((field) => [field, source[field]]))

const isHttpUrl = (value) => /^https?:\/\/\S+$/i.test(String(value ?? '').trim())

function originOf(value) {
  if (!value) return ''
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : ''
  } catch {
    return ''
  }
}

// The public address of the site, needed for absolute link-preview URLs.
// VITE_SITE_URL wins; otherwise the production address that Vercel or Netlify provide.
function resolveSiteUrl(ssr) {
  return [
    process.env.VITE_SITE_URL,
    ssr.siteUrl,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.URL, // Netlify
  ].map(originOf).find(Boolean) || ''
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

async function loadContent(apiBaseUrl) {
  if (process.env.PRERENDER_FETCH === '0') {
    log('PRERENDER_FETCH=0, using the bundled fallback content.')
    return {}
  }
  const base = apiBaseUrl.replace(/\/+$/, '')
  try {
    const [profile, projects] = await Promise.all([
      fetchJson(`${base}/api/profile`),
      fetchJson(`${base}/api/projects`),
    ])
    log(`Loaded content from ${base}.`)
    return { profile, projects }
  } catch (error) {
    warn(`could not load content from ${base} (${error.message}); using the bundled fallback content.`)
    return {}
  }
}

async function exists(file) {
  try {
    await access(file)
    return true
  } catch {
    return false
  }
}

// The display font draws the name on the first screen. Preloading it starts the download with the
// HTML instead of after the stylesheet, so the name appears in its real face sooner.
async function fontPreloadTag() {
  const files = await readdir(path.join(distDir, 'assets'))
  const font = files.find((file) => /^archivo-latin-standard-normal-[\w-]+\.woff2$/.test(file))
  if (!font) warn('the Archivo font file was not found; it will not be preloaded.')
  return font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />` : ''
}

function headTags({ site, profile, siteUrl }) {
  const title = escapeHtml(site.title)
  const description = escapeHtml(site.description)
  const pageUrl = siteUrl ? `${siteUrl}/` : ''
  const imageUrl = siteUrl ? `${siteUrl}/og-image.jpg` : ''
  const imageAlt = escapeHtml(`${profile.full_name}, ${profile.role || 'portfolio'}`)

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.full_name,
    jobTitle: profile.role || undefined,
    description: profile.bio || undefined,
    url: pageUrl || undefined,
    image: isHttpUrl(profile.profile_image_url) ? profile.profile_image_url : undefined,
    sameAs: Object.values(site.social || {}).filter(isHttpUrl),
  }

  return [
    pageUrl && `<link rel="canonical" href="${pageUrl}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${escapeHtml(profile.full_name)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    pageUrl && `<meta property="og:url" content="${pageUrl}" />`,
    imageUrl && `<meta property="og:image" content="${imageUrl}" />`,
    imageUrl && '<meta property="og:image:width" content="1200" />',
    imageUrl && '<meta property="og:image:height" content="630" />',
    imageUrl && `<meta property="og:image:alt" content="${imageAlt}" />`,
    `<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    imageUrl && `<meta name="twitter:image" content="${imageUrl}" />`,
    `<script type="application/ld+json">${jsonForScript(person)}</script>`,
  ].filter(Boolean).join('\n    ')
}

function notFoundPage(name) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>Page not found - ${escapeHtml(name)}</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0b0d; color: #f3f2ee; font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
      main { padding: 24px; text-align: center; }
      h1 { margin: 0 0 8px; font-size: 28px; letter-spacing: -0.02em; }
      p { margin: 0 0 24px; color: #a6a5a0; }
      a { color: #c5f04a; font-weight: 600; }
    </style>
  </head>
  <body>
    <main>
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <a href="/">Go to the home page</a>
    </main>
  </body>
</html>
`
}

// Every executable inline <script> must be allowed by hash in each host's CSP.
async function checkContentSecurityPolicy(html) {
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
  const hashes = inlineScripts.map((code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
  const configs = [path.join(distDir, '_headers'), path.join(repoDir, 'vercel.json')]
  let checked = 0

  for (const file of configs) {
    if (!(await exists(file))) continue
    checked += 1
    const contents = await readFile(file, 'utf8')
    const missing = hashes.filter((hash) => !contents.includes(hash))
    if (missing.length > 0) {
      throw new Error(
        `${path.relative(repoDir, file)} does not allow the inline script in index.html. ` +
          `Add ${missing.join(' ')} to script-src in client/public/_headers and vercel.json.`,
      )
    }
  }
  if (checked === 0) warn('no _headers or vercel.json found; the Content-Security-Policy was not checked.')
}

async function main() {
  const ssr = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
  const template = await readFile(path.join(distDir, 'index.html'), 'utf8')
  for (const marker of ['<!--app-head-->', '<!--app-html-->']) {
    if (!template.includes(marker)) throw new Error(`dist/index.html is missing the ${marker} marker.`)
  }

  const siteUrl = resolveSiteUrl(ssr)
  if (!siteUrl) warn('no site URL (set VITE_SITE_URL); link previews will have no image and there is no sitemap.')

  const content = await loadContent(ssr.apiBaseUrl)
  const profile = { ...ssr.fallbackProfile, ...(content.profile || {}) }
  const projects = Array.isArray(content.projects) && content.projects.length > 0 ? content.projects : ssr.fallbackProjects

  // The email address stays out of the static HTML so address scrapers don't pick it up;
  // the browser fetches it from the API after the page loads.
  const initialData = {
    profile: { ...pick(profile, PROFILE_FIELDS), email: '' },
    projects: projects.map((project) => pick(project, PROJECT_FIELDS)),
  }

  const appHtml = ssr.render(initialData)
  const page = template
    .replace('<!--app-head-->', [await fontPreloadTag(), headTags({ site: ssr.site, profile, siteUrl })].filter(Boolean).join('\n    '))
    .replace(
      '<div id="root"><!--app-html--></div>',
      `<div id="root">${appHtml}</div>\n    <script type="application/json" id="initial-data">${jsonForScript(initialData)}</script>`,
    )

  const adminShell = template
    .replace('<!--app-head-->', '<meta name="robots" content="noindex, nofollow" />')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>Admin - ${escapeHtml(profile.full_name)}</title>`)
    .replace('<!--app-html-->', '')

  await checkContentSecurityPolicy(page)

  await writeFile(path.join(distDir, 'index.html'), page)
  await writeFile(path.join(distDir, 'admin.html'), adminShell)
  await writeFile(path.join(distDir, '404.html'), notFoundPage(profile.full_name))
  await writeFile(
    path.join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`,
  )
  if (siteUrl) {
    await writeFile(
      path.join(distDir, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc></url>\n</urlset>\n`,
    )
  }

  await rm(ssrDir, { recursive: true, force: true })
  log(`Wrote index.html (${projects.length} projects), admin.html, 404.html, robots.txt${siteUrl ? ', sitemap.xml' : ''}.`)
}

main().catch((error) => {
  console.error(`[prerender] ${error.message}`)
  process.exit(1)
})
