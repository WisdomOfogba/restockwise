import { expect, mainNav, test } from './fixtures'

const WIDTHS = [360, 390, 430, 1024, 1280, 1440]
const ROUTES = ['/home', '/stock', '/sell', '/restock', '/more', '/more/sync', '/more/sales', '/more/reports', '/more/settings']

for (const width of WIDTHS) {
  test(`no horizontal overflow and navigation visible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 1024 ? 900 : 800 })
    for (const route of ROUTES) {
      await page.goto(route)
      await expect(mainNav(page)).toBeVisible()
      await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `${route} overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(0)
    }
  })
}
