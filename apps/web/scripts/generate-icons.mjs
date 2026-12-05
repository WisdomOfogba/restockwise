/**
 * Generates the RestockWise PWA icons from the temporary typographic identity:
 * a white IBM Plex Sans "R" on petrol-600 with the wordmark's saffron bar.
 * Renders HTML in Chromium (the Playwright dev dependency) and writes PNGs.
 *
 *   node scripts/generate-icons.mjs        (from apps/web)
 *
 * Output (committed):
 *   public/icons/icon-192.png, icon-512.png          purpose "any"
 *   public/icons/maskable-192.png, maskable-512.png  purpose "maskable" (content inside the 80% safe zone)
 *   src/app/apple-icon.png (180)                      iOS home screen
 *   src/app/icon.png (64)                             browser tab
 */
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const font = pathToFileURL(join(root, 'node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2')).href

const PETROL = '#0F5E63'
const SAFFRON = '#F2B13C'

/** scale: glyph cap height as a fraction of the canvas. */
const ICONS = [
  { out: 'public/icons/icon-192.png', size: 192, scale: 0.56 },
  { out: 'public/icons/icon-512.png', size: 512, scale: 0.56 },
  { out: 'public/icons/maskable-192.png', size: 192, scale: 0.42 },
  { out: 'public/icons/maskable-512.png', size: 512, scale: 0.42 },
  { out: 'src/app/apple-icon.png', size: 180, scale: 0.5 },
  { out: 'src/app/icon.png', size: 64, scale: 0.66 },
]

function html({ size, scale }) {
  const cap = size * scale // IBM Plex cap height ≈ 0.698 em
  const fontSize = cap / 0.698
  const bar = { w: Math.max(2, size * 0.045), h: cap }
  const gap = size * 0.035
  return `<!doctype html><html><head><style>
    @font-face { font-family: Plex; src: url(${font}) format('woff2'); font-weight: 600; }
    html, body { margin: 0; }
    .c { width: ${size}px; height: ${size}px; background: ${PETROL}; display: flex; align-items: center; justify-content: center; }
    .m { display: flex; align-items: center; gap: ${gap}px; transform: translateX(${-(bar.w + gap) / 2}px); }
    .bar { width: ${bar.w}px; height: ${bar.h}px; border-radius: ${bar.w}px; background: ${SAFFRON}; }
    .r { font: 600 ${fontSize}px/1 Plex; color: #fff; height: ${cap}px; display: flex; align-items: flex-end; }
    .r span { display: block; transform: translateY(${fontSize * 0.13}px); }
  </style></head><body><div class="c"><div class="m"><div class="bar"></div><div class="r"><span>R</span></div></div></div></body></html>`
}

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })
for (const icon of ICONS) {
  const file = join(tmpdir(), `rw-icon-${icon.size}-${icon.scale}.html`)
  writeFileSync(file, html(icon))
  await page.setViewportSize({ width: icon.size, height: icon.size })
  await page.goto(pathToFileURL(file).href)
  await page.evaluate(() => document.fonts.ready)
  const out = join(root, icon.out)
  mkdirSync(dirname(out), { recursive: true })
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: icon.size, height: icon.size }, omitBackground: false })
  console.log('wrote', icon.out)
}
await browser.close()
