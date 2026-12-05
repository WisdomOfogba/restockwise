import { test as base, expect, type Page } from '@playwright/test'

/**
 * Every test starts with an empty browser context, so the prototype reseeds its sample shop.
 * Any console error or uncaught page error fails the test.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('pageerror', (e) => errors.push(e.message))
      await use(errors)
      expect(errors, 'console errors during test').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
export type { Page }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A product row in the Stock list. Its accessible name starts with the product name and size. */
export function stockRow(page: Page, product: string) {
  return page.getByRole('list', { name: 'Products' }).getByRole('button', { name: new RegExp(`^${esc(product)}`) })
}

/** A product tile on Sell. */
export function sellTile(page: Page, product: string) {
  return page.getByRole('button', { name: new RegExp(`^Add ${esc(product)}`) })
}

/** A restock suggestion or learning item, by product name, within a named group. */
export function restockItem(page: Page, group: string, product: string) {
  return page.getByRole('region', { name: group }).getByRole('listitem').filter({ hasText: product })
}

export function mainNav(page: Page) {
  return page.getByRole('navigation', { name: 'Main' })
}

export function toast(page: Page, text: string | RegExp) {
  return page.getByRole('status').filter({ hasText: text })
}

/** Opens Stock, searches for a product and returns its row. */
export async function findInStock(page: Page, product: string) {
  await page.goto('/stock')
  await page.getByRole('searchbox', { name: 'Search products' }).fill(product)
  return stockRow(page, product)
}

/** Adds products to the basket on Sell: a list of [product, taps]. */
export async function addToBasket(page: Page, items: [string, number][]) {
  for (const [product, taps] of items) {
    for (let i = 0; i < taps; i++) await sellTile(page, product).click()
  }
}
