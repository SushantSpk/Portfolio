// Generates the site icons and the link-preview image in the site's font (Archivo) and colours:
//   public/favicon.svg, public/favicon-32.png, public/apple-touch-icon.png, public/og-image.jpg
// The words come from src/data/fallbackData.js (name, role) and src/content/site.js (current job,
// disciplines). Run it again after changing them:  npm run brand-assets
// It borrows sharp from the server, so run `npm install --prefix server` first.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { decompress } from 'wawoff2'
import { disciplines, experience } from '../src/content/site.js'
import { fallbackProfile } from '../src/data/fallbackData.js'
import { initialsOf } from '../src/utils/links.js'

const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(clientDir, 'public')
const sharp = createRequire(path.join(clientDir, '..', 'server', 'package.json'))('sharp')

// The same variable font file the site loads (see src/fonts.css).
const fontSource = path.join(clientDir, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')
let fontFile = ''

// Same values as src/styles.css.
const colors = { ink: '#0b0b0d', paper: '#f3f2ee', mute: '#a6a5a0', accent: '#c5f04a', accent2: '#c4b2ff' }

const name = fallbackProfile.full_name
const role = fallbackProfile.role
const job = experience.find((item) => /present/i.test(item.period))

const escapeMarkup = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Draws one line of text, trimmed to its ink. `wdth` and `wght` are the font's width and weight axes.
async function drawText(text, { size, color, wght = 900, wdth = 125, spacingEm = 0 }) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}" letter_spacing="${Math.round(spacingEm * size * 1024)}">${escapeMarkup(text)}</span>`,
      font: `Archivo ${size} @wdth=${wdth},wght=${wght}`,
      fontfile: fontFile,
      rgba: true,
      dpi: 72,
    },
  }).png().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

// Keeps only the edge of drawn text, like the outlined letters on the site. The text is drawn
// larger than needed and scaled down afterwards, which smooths the line.
async function drawOutline(text, { size, color, lineWidth }) {
  const scale = 3
  const big = await drawText(text, { size: size * scale, color })
  const { data, info } = await sharp(big.data).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const reach = Math.round(lineWidth * scale)
  const ring = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2
    return [Math.round(Math.cos(angle) * reach), Math.round(Math.sin(angle) * reach)]
  })
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 127
  const out = Buffer.from(data)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (inside(x, y) && ring.every(([dx, dy]) => inside(x + dx, y + dy))) out[(y * width + x) * 4 + 3] = 0
    }
  }
  const small = await sharp(out, { raw: { width, height, channels: 4 } })
    .resize(Math.round(width / scale))
    .png()
    .toBuffer({ resolveWithObject: true })
  return { data: small.data, width: small.info.width, height: small.info.height }
}

const svg = (width, height, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`)

// Initials centred on a lime square; `radius` 0 gives a full-bleed square.
async function monogram(size, radius) {
  const letters = await drawText(initialsOf(name), { size: Math.round(size * 0.44), color: colors.ink })
  return sharp(svg(size, size, `<rect width="${size}" height="${size}" rx="${radius}" fill="${colors.accent}"/>`))
    .composite([{ input: letters.data, left: Math.round((size - letters.width) / 2), top: Math.round((size - letters.height) / 2) }])
    .png()
    .toBuffer()
}

// 1200x630 card shown when the site is shared. It mirrors the first screen: the name over the lime
// block (first word solid, the rest outlined), the role, and the lilac band of disciplines.
async function ogImage() {
  const W = 1200
  const H = 630
  const PAD = 72
  const [first, ...rest] = name.toUpperCase().split(/\s+/)
  const last = rest.join(' ')

  const probe = await Promise.all([first, last || first].map((text) => drawText(text, { size: 100, color: colors.paper })))
  const size = Math.floor(Math.min(170, (100 * (W - PAD * 2)) / Math.max(...probe.map((line) => line.width))))
  const nameLines = async (color) => [
    await drawText(first, { size, color }),
    last && await drawOutline(last, { size, color, lineWidth: 2.4 }),
  ].filter(Boolean)
  const onPage = await nameLines(colors.paper)
  const onBlock = await nameLines(colors.ink)

  const lineGap = Math.round(size * 0.2)
  let y = 64
  const tops = onPage.map((line) => {
    const top = y
    y += line.height + lineGap
    return top
  })
  const block = { width: Math.round(size * 1.5), top: tops[0] - 24, bottom: y - lineGap + 24 }
  block.left = Math.round((W - block.width) / 2)

  const layers = onPage.map((line, i) => ({ input: line.data, left: Math.round((W - line.width) / 2), top: tops[i] }))
  layers.push({
    input: svg(block.width, block.bottom - block.top, `<rect width="100%" height="100%" rx="${Math.round(size * 0.08)}" fill="${colors.accent}"/>`),
    left: block.left,
    top: block.top,
  })
  // The same letters in ink, cut to the block, so they change colour where they cross it.
  for (const [i, line] of onBlock.entries()) {
    const lineLeft = Math.round((W - line.width) / 2)
    const from = Math.max(block.left, lineLeft)
    const to = Math.min(block.left + block.width, lineLeft + line.width)
    if (to <= from) continue
    const part = await sharp(line.data).extract({ left: from - lineLeft, top: 0, width: to - from, height: line.height }).png().toBuffer()
    layers.push({ input: part, left: from, top: tops[i] })
  }

  const label = { wdth: 112, wght: 700, spacingEm: 0.06 }
  const roleLine = await drawText(role.toUpperCase(), { size: 27, color: colors.paper, ...label })
  layers.push({ input: roleLine.data, left: PAD, top: block.bottom + 30 })
  if (job) {
    const jobText = `${job.role} at ${job.organization}`.toUpperCase()
    let jobLine = await drawText(jobText, { size: 21, color: colors.mute, ...label })
    if (jobLine.width > W - PAD * 2) jobLine = await drawText(jobText, { size: Math.floor((21 * (W - PAD * 2)) / jobLine.width), color: colors.mute, ...label })
    layers.push({ input: jobLine.data, left: PAD, top: block.bottom + 30 + roleLine.height + 18 })
  }

  layers.push({ input: await band(W), left: 0, top: H - 128 })

  return sharp({ create: { width: W, height: H, channels: 3, background: colors.ink } })
    .composite(layers)
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer()
}

// The tilted band of disciplines, as wide as the card.
async function band(width) {
  const long = width + 120 // the ends are cut off after tilting
  const height = 78
  const start = 60 + 28
  const text = await drawText([...disciplines, ...disciplines].join('  •  ').toUpperCase(), { size: 37, color: colors.ink, wght: 800 })
  const visible = Math.min(text.width, long - start)
  const strip = await sharp(svg(long, height, `<rect width="100%" height="100%" fill="${colors.accent2}"/>`))
    .composite([{
      input: await sharp(text.data).extract({ left: 0, top: 0, width: visible, height: text.height }).png().toBuffer(),
      left: start,
      top: Math.round((height - text.height) / 2),
    }])
    .png()
    .toBuffer()
  const tilted = await sharp(strip).rotate(-1.6, { background: '#00000000' }).png().toBuffer({ resolveWithObject: true })
  return sharp(tilted.data)
    .extract({ left: Math.round((tilted.info.width - width) / 2), top: 0, width, height: tilted.info.height })
    .png()
    .toBuffer()
}

async function writeAssets() {
  const icon = await monogram(256, 60)
  // The icon is embedded as an image because browsers can't load the site's font inside an SVG favicon.
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${icon.toString('base64')}"/></svg>\n`

  await writeFile(path.join(publicDir, 'favicon.svg'), faviconSvg)
  await writeFile(path.join(publicDir, 'favicon-32.png'), await sharp(icon).resize(32, 32).png().toBuffer())
  // iOS rounds the corners itself, so the touch icon is a full square.
  await writeFile(path.join(publicDir, 'apple-touch-icon.png'), await monogram(180, 0))
  await writeFile(path.join(publicDir, 'og-image.jpg'), await ogImage())
  console.log(`Wrote favicon.svg, favicon-32.png, apple-touch-icon.png and og-image.jpg for "${name}".`)
}

async function main() {
  // sharp's text renderer needs an uncompressed font file.
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'brand-assets-'))
  try {
    fontFile = path.join(tempDir, 'archivo.ttf')
    await writeFile(fontFile, Buffer.from(await decompress(await readFile(fontSource))))
    await writeAssets()
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
