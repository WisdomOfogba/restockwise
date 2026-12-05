import { expect, test, type Page } from './fixtures'

/** Reads width × height from a PNG header (IHDR). */
function pngSize(buf: Buffer) {
  expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'PNG signature').toBe(true)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

interface ManifestIcon {
  src: string
  sizes: string
  type: string
  purpose?: string
}

test.describe('Web app manifest', () => {
  test('is linked from the page and served with the required fields', async ({ page, request }) => {
    await page.goto('/home')
    const href = await page.locator('link[rel="manifest"]').getAttribute('href')
    expect(href).toBe('/manifest.webmanifest')

    const res = await request.get(href!)
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('application/manifest+json')
    const m = await res.json()
    expect(m).toMatchObject({
      name: 'RestockWise',
      short_name: 'RestockWise',
      start_url: '/home',
      scope: '/',
      display: 'standalone',
      background_color: '#F6F5F1',
      theme_color: '#FFFFFF',
    })
    expect(m.prefer_related_applications).not.toBe(true)
    const icons: ManifestIcon[] = m.icons
    for (const size of ['192x192', '512x512']) {
      expect(icons.some((i) => i.sizes === size && i.type === 'image/png' && (i.purpose ?? 'any').includes('any')), `any ${size}`).toBe(true)
      expect(icons.some((i) => i.sizes === size && i.purpose === 'maskable'), `maskable ${size}`).toBe(true)
    }
  })

  test('Chromium parses the manifest without errors', async ({ page }) => {
    await page.goto('/home')
    const cdp = await page.context().newCDPSession(page)
    const manifest = await cdp.send('Page.getAppManifest')
    expect(manifest.url).toMatch(/\/manifest\.webmanifest$/)
    expect(manifest.errors).toEqual([])
  })

  test('every icon exists as a PNG of the declared size', async ({ page, request }) => {
    const m = await (await request.get('/manifest.webmanifest')).json()
    const checks: { src: string; size: number }[] = m.icons.map((i: ManifestIcon) => ({ src: i.src, size: Number(i.sizes.split('x')[0]) }))
    for (const s of m.shortcuts ?? []) for (const i of s.icons ?? []) checks.push({ src: i.src, size: Number(i.sizes.split('x')[0]) })

    await page.goto('/home')
    const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
    const favicon = await page.locator('link[rel="icon"]').first().getAttribute('href')
    checks.push({ src: apple!, size: 180 }, { src: favicon!, size: 64 })

    for (const { src, size } of checks) {
      const res = await request.get(src)
      expect(res.status(), src).toBe(200)
      expect(res.headers()['content-type'], src).toBe('image/png')
      expect(pngSize(await res.body()), src).toEqual({ width: size, height: size })
    }
  })
})

/**
 * Chromium only fires `beforeinstallprompt` for real installable origins with user engagement,
 * which an automated browser can't reproduce. These tests dispatch an event with the same
 * shape (prompt() and userChoice) and record what the app does with it.
 */
async function offerInstall(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as Record<string, unknown>
    w.__promptCalls = 0
    const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>
    e.prompt = () => {
      ;(w.__promptCalls as number)++
      return Promise.resolve()
    }
    e.userChoice = new Promise((resolve) => {
      w.__resolveChoice = resolve
    })
    window.dispatchEvent(e)
    w.__defaultPrevented = e.defaultPrevented
  })
}
const promptCalls = (page: Page) => page.evaluate(() => (window as unknown as { __promptCalls: number }).__promptCalls)
async function chooseInPrompt(page: Page, outcome: 'accepted' | 'dismissed') {
  await page.evaluate((o) => (window as unknown as { __resolveChoice: (v: unknown) => void }).__resolveChoice({ outcome: o, platform: 'web' }), outcome)
}
const installSection = (page: Page) => page.getByRole('region', { name: 'Install app' })

test.describe('Install experience (Chromium)', () => {
  test('without an install offer there is no install button, only accurate guidance', async ({ page }) => {
    await page.goto('/more')
    await expect(installSection(page)).toContainText('This browser has not offered to install RestockWise')
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
    await page.goto('/home')
    await expect(page.getByRole('region', { name: 'Install RestockWise' })).toHaveCount(0)
  })

  test('the button appears only after the browser offers installation, and prompts only on tap', async ({ page }) => {
    await page.goto('/more')
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
    await offerInstall(page)
    const button = page.getByRole('button', { name: 'Install app' })
    await expect(button).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { __defaultPrevented: boolean }).__defaultPrevented)).toBe(true)
    expect(await promptCalls(page)).toBe(0)
    await expect(installSection(page)).toContainText('does not make this prototype work offline')

    await button.click()
    expect(await promptCalls(page)).toBe(1)
    await expect(button).toBeDisabled()
  })

  test('a dismissed prompt hides the button and says so', async ({ page }) => {
    await page.goto('/more')
    await offerInstall(page)
    await page.getByRole('button', { name: 'Install app' }).click()
    await chooseInPrompt(page, 'dismissed')
    await expect(page.getByRole('status').filter({ hasText: 'Install cancelled' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
    await expect(installSection(page)).toContainText('Install was cancelled')
  })

  test('an accepted prompt and appinstalled show the installed state', async ({ page }) => {
    await page.goto('/more')
    await offerInstall(page)
    await page.getByRole('button', { name: 'Install app' }).click()
    await chooseInPrompt(page, 'accepted')
    await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
    await expect(installSection(page)).toContainText('RestockWise is installed')
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
    await expect(page.getByRole('status').filter({ hasText: 'RestockWise installed' })).toBeVisible()
  })

  test('an install offer made before the app hydrates is not lost', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>
        e.prompt = () => Promise.resolve()
        e.userChoice = Promise.resolve({ outcome: 'dismissed' })
        window.dispatchEvent(e)
      })
    })
    await page.goto('/more')
    await expect(page.getByRole('button', { name: 'Install app' })).toBeVisible()
  })

  test('Home suggestion is dismissible and stays dismissed', async ({ page }) => {
    await page.goto('/home')
    await offerInstall(page)
    const card = page.getByRole('region', { name: 'Install RestockWise' })
    await expect(card).toBeVisible()
    await card.getByRole('button', { name: 'Not now' }).click()
    await expect(card).toHaveCount(0)
    await page.reload()
    await offerInstall(page)
    await expect(page.getByRole('region', { name: 'Install RestockWise' })).toHaveCount(0)
    // Still available from More.
    await page.goto('/more')
    await offerInstall(page)
    await expect(page.getByRole('button', { name: 'Install app' })).toBeVisible()
  })
})

test.describe('Already installed', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window)
      window.matchMedia = (q: string) =>
        q.includes('display-mode: standalone') ? ({ ...original(q), matches: true, media: q, addEventListener() {}, removeEventListener() {} } as MediaQueryList) : original(q)
    })
  })

  test('running as the installed app shows no install action', async ({ page }) => {
    await page.goto('/more')
    await expect(installSection(page)).toContainText('You are using the installed app')
    await offerInstall(page)
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
    await page.goto('/home')
    await offerInstall(page)
    await expect(page.getByRole('region', { name: 'Install RestockWise' })).toHaveCount(0)
  })
})

test.describe('iPhone Safari', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  })

  test('shows Share then Add to Home Screen instructions and no install button', async ({ page }) => {
    await page.goto('/more')
    const section = installSection(page)
    await expect(section).toContainText('Install on iPhone or iPad')
    await expect(section).toContainText('Share')
    await expect(section).toContainText('Add to Home Screen')
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
  })
})
