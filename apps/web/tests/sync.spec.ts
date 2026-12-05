import { addToBasket, expect, test, toast, type Page } from './fixtures'

/** The top-bar sync indicator (a link to Sync details). */
const indicator = (page: Page) => page.getByRole('banner').getByRole('link', { name: /sync/i })

async function recordOneSale(page: Page) {
  await page.goto('/sell')
  await addToBasket(page, [['Eggs', 1]])
  await page.getByRole('button', { name: 'Record sale' }).click()
}

test.describe('Simulated sync', () => {
  test('a sale is waiting to sync, then synced after the simulated acknowledgement', async ({ page }) => {
    await recordOneSale(page)
    await expect(toast(page, 'Saved on this device · waiting to sync')).toBeVisible()
    await expect(indicator(page)).toContainText(/1 waiting to sync|Syncing/)
    await expect(indicator(page)).toContainText('Synced')
    await page.goto('/more/sync')
    await expect(page.getByRole('main').getByText('Synced', { exact: true }).first()).toBeVisible()
  })

  test('offline keeps changes waiting; going online syncs them', async ({ page }) => {
    await page.goto('/more')
    await page.getByRole('switch', { name: /Simulate offline/ }).click()
    await recordOneSale(page)
    await expect(toast(page, 'Waiting to sync until you are back online')).toBeVisible()
    await expect(indicator(page)).toContainText('1 waiting to sync')

    await page.goto('/more/sync')
    await expect(page.getByRole('main')).toContainText('1 change waiting to sync')
    await expect(page.getByRole('main')).toContainText('Saved on this device')
    // The change itself is listed as waiting, not synced.
    await expect(page.getByRole('listitem').filter({ hasText: 'Sale · 1 item' })).toContainText('Waiting to sync')
    await expect(page.getByRole('main')).not.toContainText(/on this phone/i)

    await page.getByRole('switch', { name: /Simulate offline/ }).click()
    await expect(indicator(page)).toContainText('Synced')
  })

  test('a failed sync is shown and can be retried', async ({ page }) => {
    await page.goto('/more')
    await page.getByRole('switch', { name: /Simulate sync failure/ }).click()
    await recordOneSale(page)
    await expect(indicator(page)).toContainText('1 not synced')

    await page.goto('/more/sync')
    await expect(page.getByText('1 change could not sync')).toBeVisible()
    await expect(page.getByText('still saved on this device')).toBeVisible()
    await page.getByRole('switch', { name: /Simulate sync failure/ }).click()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(indicator(page)).toContainText('Synced')
    await expect(page.getByText('could not sync')).toBeHidden()
  })
})

test.describe('Persistence', () => {
  test('sales, stock and the restock list survive a reload', async ({ page }) => {
    await recordOneSale(page)
    await page.goto('/restock')
    await page.getByRole('region', { name: 'Running low' }).getByRole('listitem').filter({ hasText: 'Eggs' }).getByRole('button', { name: 'Add to list' }).click()
    await page.reload()
    await expect(page.getByRole('tab', { name: /^Restock list 1/ })).toBeVisible()
    await page.goto('/stock')
    await page.getByRole('searchbox', { name: 'Search products' }).fill('Eggs')
    await expect(page.getByRole('list', { name: 'Products' })).toContainText('59 pieces')
  })

  test('reset restores the sample shop', async ({ page }) => {
    await recordOneSale(page)
    await page.goto('/more')
    await page.getByRole('button', { name: 'Reset sample data' }).click()
    await page.getByRole('dialog', { name: 'Reset sample data?' }).getByRole('button', { name: 'Reset', exact: true }).click()
    await page.goto('/stock')
    await page.getByRole('searchbox', { name: 'Search products' }).fill('Eggs')
    await expect(page.getByRole('list', { name: 'Products' })).toContainText('60 pieces')
  })
})
