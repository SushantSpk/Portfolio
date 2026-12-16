// Generates the site icons and the link-preview image from the name and role in
// src/data/fallbackData.js, in the site's font (Manrope) and colours:
//   public/favicon.svg, public/favicon-32.png, public/apple-touch-icon.png, public/og-image.jpg
// Run it again after changing the name or role:  npm run brand-assets
// It borrows sharp from the server, so run `npm install --prefix server` first.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { inflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { fallbackProfile } from '../src/data/fallbackData.js'
import { initialsOf } from '../src/utils/links.js'

const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(clientDir, 'public')
const sharp = createRequire(path.join(clientDir, '..', 'server', 'package.json'))('sharp')

// sharp's text renderer reads only TTF/OTF files, so the .woff files from the static
// Manrope package are unpacked to a temporary folder first (see woffToSfnt).
const fontDir = path.join(clientDir, 'node_modules', '@fontsource', 'manrope', 'files')
const fonts = { bold: '', extraBold: '' }

// Same values as the dark theme in src/styles.css.
const colors = {
  bg: '#0e0f12',
  text: '#f1f0ee',
  mute: '#a3a19b',
  accent: '#f28c4b',
  accentInk: '#1a0d04',
}

const name = fallbackProfile.full_name
const role = fallbackProfile.role
const initials = initialsOf(name)

// WOFF 1.0 is a TTF/OTF whose tables are zlib-compressed: inflate each table and
// rebuild the sfnt table directory around them.
function woffToSfnt(woff) {
  if (woff.toString('latin1', 0, 4) !== 'wOFF') throw new Error('Not a WOFF 1.0 font file.')
  const numTables = woff.readUInt16BE(12)
  const tables = []
  for (let i = 0; i < numTables; i += 1) {
    const entry = 44 + i * 20
    const offset = woff.readUInt32BE(entry + 4)
    const compLength = woff.readUInt32BE(entry + 8)
    const origLength = woff.readUInt32BE(entry + 12)
    const raw = woff.subarray(offset, offset + compLength)
    tables.push({
      tag: woff.toString('latin1', entry, entry + 4),
      checksum: woff.readUInt32BE(entry + 16),
      data: compLength < origLength ? inflateSync(raw) : raw,
    })
  }
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1))

  let entrySelector = 0
  while (2 ** (entrySelector + 1) <= numTables) entrySelector += 1
  const searchRange = 2 ** entrySelector * 16
  const header = Buffer.alloc(12 + numTables * 16)
  header.writeUInt32BE(woff.readUInt32BE(4), 0) // flavor
  header.writeUInt16BE(numTables, 4)
  header.writeUInt16BE(searchRange, 6)
  header.writeUInt16BE(entrySelector, 8)
  header.writeUInt16BE(numTables * 16 - searchRange, 10)

  const chunks = [header]
  let offset = header.length
  tables.forEach((table, i) => {
    const entry = 12 + i * 16
    header.write(table.tag, entry, 'latin1')
    header.writeUInt32BE(table.checksum, entry + 4)
    header.writeUInt32BE(offset, entry + 8)
    header.writeUInt32BE(table.data.length, entry + 12)
    const padded = Buffer.alloc((table.data.length + 3) & ~3)
    table.data.copy(padded)
    chunks.push(padded)
    offset += padded.length
  })
  return Buffer.concat(chunks)
}

async function unpackFont(file, tempDir) {
  const target = path.join(tempDir, path.basename(file, '.woff') + '.ttf')
  await writeFile(target, woffToSfnt(await readFile(file)))
  return target
}

const escapeMarkup = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

async function renderText(text, { size, color, bold = true, letterSpacingEm = 0, trim = false }) {
  const spacing = Math.round(letterSpacingEm * size * 1024)
  let image = sharp({
    text: {
      text: `<span foreground="${color}" letter_spacing="${spacing}">${escapeMarkup(text)}</span>`,
      font: `Manrope ${bold ? 'Bold' : 'ExtraBold'} ${size}`,
      fontfile: bold ? fonts.bold : fonts.extraBold,
      rgba: true,
      dpi: 72,
    },
  })
  if (trim) image = sharp(await image.png().toBuffer()).trim()
  const { data, info } = await image.png().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

// Initials centred on an accent square; `radius` 0 gives a full-bleed square.
async function monogram(size, radius) {
  const square = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${colors.accent}"/></svg>`,
  )
  const letters = await renderText(initials, {
    size: Math.round(size * 0.46),
    color: colors.accentInk,
    bold: false,
    letterSpacingEm: -0.02,
    trim: true,
  })
  return sharp(square)
    .composite([{
      input: letters.data,
      left: Math.round((size - letters.width) / 2),
      top: Math.round((size - letters.height) / 2),
    }])
    .png()
    .toBuffer()
}

function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${colors.accent}"/>
  <text x="32" y="42.5" fill="${colors.accentInk}" font-family="Manrope, 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif" font-size="29" font-weight="800" letter-spacing="-0.5" text-anchor="middle">${escapeMarkup(initials)}</text>
</svg>
`
}

// 1200x630 card shown when the site is shared: monogram, then name and role like the hero.
async function ogImage() {
  const W = 1200
  const H = 630
  const PAD = 80
  const maxTextWidth = W - PAD * 2

  let size = 84
  const widest = await renderText(role.length > name.length ? role : name, { size, color: colors.text, letterSpacingEm: -0.03 })
  if (widest.width > maxTextWidth) size = Math.floor((size * maxTextWidth) / widest.width)

  const nameLine = await renderText(name, { size, color: colors.text, letterSpacingEm: -0.03 })
  const roleLine = await renderText(role, { size, color: colors.mute, letterSpacingEm: -0.03 })
  const linePitch = Math.round(size * 1.1)
  const roleTop = H - PAD - roleLine.height + Math.round(size * 0.22)
  const nameTop = roleTop - linePitch

  return sharp({ create: { width: W, height: H, channels: 3, background: colors.bg } })
    .composite([
      { input: await monogram(72, 16), left: PAD, top: PAD },
      { input: nameLine.data, left: PAD, top: nameTop },
      { input: roleLine.data, left: PAD, top: roleTop },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer()
}

async function main() {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'brand-assets-'))
  try {
    fonts.bold = await unpackFont(path.join(fontDir, 'manrope-latin-700-normal.woff'), tempDir)
    fonts.extraBold = await unpackFont(path.join(fontDir, 'manrope-latin-800-normal.woff'), tempDir)
    await writeAssets()
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

async function writeAssets() {
  const favicon32 = await sharp(await monogram(128, 28)).resize(32, 32).png().toBuffer()
  // iOS rounds the corners itself, so the touch icon is a full square.
  const touchIcon = await sharp(await monogram(180, 0)).png().toBuffer()

  await writeFile(path.join(publicDir, 'favicon.svg'), faviconSvg())
  await writeFile(path.join(publicDir, 'favicon-32.png'), favicon32)
  await writeFile(path.join(publicDir, 'apple-touch-icon.png'), touchIcon)
  await writeFile(path.join(publicDir, 'og-image.jpg'), await ogImage())
  console.log(`Wrote favicon.svg, favicon-32.png, apple-touch-icon.png and og-image.jpg for "${name}".`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
