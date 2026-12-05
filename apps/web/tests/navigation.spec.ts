import { expect, mainNav, test } from './fixtures'

test('root redirects to Home', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByRole('heading', { name: 'Today’s sales' })).toBeVisible()
})

test('bottom navigation reaches every section', async ({ page }) => {
  await page.goto('/home')
  for (const [label, path, heading] of [
    ['Stock', '/stock', 'Stock'],
    ['Sell', '/sell', 'Sell'],
    ['Restock', '/restock', 'Restock'],
    ['More', '/more', 'More'],
    ['Home', '/home', 'Today’s sales'],
  ] as const) {
    await mainNav(page).getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    await expect(mainNav(page).getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { name: heading, exact: true }).first()).toBeVisible()
  }
})

test('More links open sales history, reports, settings and sync details', async ({ page }) => {
  for (const [link, heading] of [
    ['Sales history', 'Sales history'],
    ['Reports', 'Reports'],
    ['Settings', 'Settings'],
    ['Sync details', 'Sync details'],
  ] as const) {
    await page.goto('/more')
    await page.getByRole('link', { name: new RegExp(`^${link}`) }).click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
})

test('every screen is labelled as a prototype with sample data', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('link', { name: /Prototype/ })).toBeVisible()
  await expect(page.getByText(/illustrative sample data/)).toBeVisible()
})
