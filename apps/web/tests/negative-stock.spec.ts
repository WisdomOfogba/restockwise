import { addToBasket, expect, findInStock, restockItem, test, toast, type Page } from './fixtures'

/** Peak Evaporated Milk: sample stock 6 tins, sells 5 a day. Selling 8 leaves −2. */
async function sellEightPeakMilk(page: Page) {
  await page.goto('/sell')
  await addToBasket(page, [['Peak Evaporated Milk 160g', 8]])
  await page.getByRole('button', { name: 'Record sale' }).click()
}

test.describe('Negative stock', () => {
  test('requires explicit confirmation and shows the resulting balance', async ({ page }) => {
    await sellEightPeakMilk(page)
    const confirm = page.getByRole('dialog', { name: 'Stock will go below zero' })
    await expect(confirm).toBeVisible()
    await expect(confirm.getByText('6 tins')).toBeVisible()
    await expect(confirm.getByText('8 tins')).toBeVisible()
    await expect(confirm.getByText('−2 tins')).toBeVisible()

    // Go back records nothing and keeps the basket.
    await confirm.getByRole('button', { name: 'Go back' }).click()
    await expect(page.getByRole('button', { name: /^Review basket: 8 items/ })).toBeVisible()
    const row = await findInStock(page, 'Peak Evaporated Milk 160g')
    await expect(row).toContainText('6 tins')
  })

  test('confirmed sale is kept in full, stock goes negative and is flagged everywhere', async ({ page }) => {
    await sellEightPeakMilk(page)
    await page.getByRole('dialog', { name: 'Stock will go below zero' }).getByRole('button', { name: 'Record sale anyway' }).click()
    await expect(toast(page, 'flagged for a count')).toBeVisible()

    // Stock: negative balance, not clamped.
    const row = await findInStock(page, 'Peak Evaporated Milk 160g')
    await expect(row).toContainText('−2 tins')
    await expect(row).toContainText('Stock count required')

    // Sales history keeps the full sale.
    await page.goto('/more/sales')
    await expect(page.getByRole('button', { name: /Peak Evaporated Milk 160g/ }).first()).toContainText('8 items')

    // Home: banner and "Count first" instead of a quantity.
    await page.goto('/home')
    await expect(page.getByRole('link', { name: /1 product needs a stock count/ })).toBeVisible()
    const homeRow = page.getByRole('link', { name: /^Peak Evaporated Milk 160g/ })
    await expect(homeRow).toContainText('Stock count required · balance −2 tins')
    await expect(homeRow).toContainText('Count first')
    await expect(homeRow).not.toContainText('Buy about')
  })

  test('no restock quantity while the count is outstanding; counting recalculates everywhere', async ({ page }) => {
    await sellEightPeakMilk(page)
    await page.getByRole('button', { name: 'Record sale anyway' }).click()

    // Restock: count-required state, no recommendation, not in the normal groups.
    await page.goto('/restock')
    const item = restockItem(page, 'Stock count required', 'Peak Evaporated Milk 160g')
    await expect(item).toContainText('Stock count required · balance −2 tins')
    await expect(item).toContainText('recorded balance is negative')
    await expect(item).not.toContainText('Buy about')
    await expect(page.getByRole('region', { name: 'Running low' })).not.toContainText('Peak Evaporated Milk')

    // Product detail: suggestion paused.
    await page.goto('/stock?p=peak-evap-160')
    await expect(page.getByText('Restock suggestions are paused until you do.')).toBeVisible()
    await expect(page.getByText(/Buy about/)).toBeHidden()

    // Count 3 tins from Restock.
    await page.goto('/restock')
    await restockItem(page, 'Stock count required', 'Peak Evaporated Milk 160g').getByRole('button', { name: 'Count stock' }).click()
    const sheet = page.getByRole('dialog', { name: 'Count stock' })
    for (let i = 0; i < 3; i++) await sheet.getByRole('button', { name: 'Increase Counted quantity in tins' }).click()
    await expect(sheet.getByText('+5 tins')).toBeVisible()
    await sheet.getByRole('button', { name: 'Save count · 3 tins' }).click()
    await expect(toast(page, 'Stock count saved')).toBeVisible()

    // Recalculated from the corrected balance: target 50 − 3 = 47 tins.
    await expect(page.getByRole('region', { name: 'Stock count required' })).toBeHidden()
    await expect(restockItem(page, 'Running low', 'Peak Evaporated Milk 160g')).toContainText('Buy about 47 tins')

    await page.goto('/home')
    await expect(page.getByRole('link', { name: /needs a stock count/ })).toBeHidden()
    await expect(page.getByRole('link', { name: /^Peak Evaporated Milk 160g/ })).toContainText('Buy about 47 tins')

    const row = await findInStock(page, 'Peak Evaporated Milk 160g')
    await expect(row).toContainText('3 tins')
    await expect(row).not.toContainText('Stock count required')
  })

  test('receiving stock does not clear the flag or invent a recommendation', async ({ page }) => {
    await sellEightPeakMilk(page)
    await page.getByRole('button', { name: 'Record sale anyway' }).click()
    await page.goto('/stock?p=peak-evap-160')
    await page.getByRole('button', { name: 'Receive', exact: true }).click()
    await page.getByRole('dialog', { name: 'Receive stock' }).getByRole('button', { name: 'Add 48 tins to stock' }).click()
    // 46 tins recorded, but still unreconciled.
    await expect(page.getByRole('paragraph').filter({ hasText: /^46 tins$/ })).toBeVisible()
    await page.goto('/restock')
    const item = restockItem(page, 'Stock count required', 'Peak Evaporated Milk 160g')
    await expect(item).toContainText('hasn’t been reconciled')
    await expect(item).not.toContainText('Buy about')
  })

  test('reversing the sale resolves the flag', async ({ page }) => {
    await sellEightPeakMilk(page)
    await page.getByRole('button', { name: 'Record sale anyway' }).click()
    await toast(page, 'Sale recorded').getByRole('button', { name: 'Undo' }).click()
    await page.goto('/home')
    await expect(page.getByRole('link', { name: /needs a stock count/ })).toBeHidden()
    const row = await findInStock(page, 'Peak Evaporated Milk 160g')
    await expect(row).toContainText('6 tins')
  })
})
