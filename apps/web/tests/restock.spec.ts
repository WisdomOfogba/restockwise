import { expect, findInStock, restockItem, test, toast, type Page } from './fixtures'

async function openList(page: Page) {
  await page.getByRole('tab', { name: /^Restock list/ }).click()
}

test.describe('Restock suggestions', () => {
  test('quantities are in single units, not rounded to cartons', async ({ page }) => {
    await page.goto('/restock')
    // Peak Evaporated Milk: target 50 − 6 in stock = 44 tins (a carton is 48; not rounded up).
    const peak = restockItem(page, 'Running low', 'Peak Evaporated Milk 160g')
    await expect(peak).toContainText('Buy about 44 tins')
    await expect(peak).not.toContainText('carton')
    // Pack equivalent appears only as information where pack data exists.
    await expect(restockItem(page, 'Running low', 'Indomie Chicken 70g')).toContainText('Buy about 140 packs · 3 cartons + 20 packs')

    await peak.getByRole('button', { name: 'How was this worked out?' }).click()
    const explain = page.getByRole('dialog', { name: 'How this was worked out' })
    await expect(explain).toContainText('not rounded up to cartons')
    await page.keyboard.press('Escape')
    await expect(explain).toBeHidden()
  })

  test('still-learning group lists only products that need attention', async ({ page }) => {
    await page.goto('/restock')
    const learning = page.getByRole('region', { name: 'Still learning' })
    // Sunlight: 4 days of history, below its alert of 4 → shown, with no quantity.
    const sunlight = restockItem(page, 'Still learning', 'Sunlight Detergent 400g')
    await expect(sunlight).toContainText('below your alert of 4')
    await expect(sunlight).toContainText('Still learning · no suggested quantity')
    await expect(sunlight).toContainText('needs at least 7 days')
    await expect(sunlight).not.toContainText('Buy about')
    // Power Oil: 5 days of history but healthy stock → not on the Restock screen.
    await expect(learning.getByRole('listitem')).toHaveCount(1)
    await expect(page.getByRole('main')).not.toContainText('Power Oil')

    // Still reachable through Stock search…
    const row = await findInStock(page, 'Power Oil 75cl')
    await expect(row).toContainText('Learning sales pattern')
    // …and through manual addition, with no suggested quantity.
    await page.goto('/restock')
    await openList(page)
    await page.getByRole('button', { name: 'Add a product' }).click()
    const sheet = page.getByRole('dialog', { name: 'Add to restock list' })
    await sheet.getByRole('searchbox', { name: 'Search products' }).fill('power')
    await sheet.getByRole('button', { name: /^Power Oil 75cl/ }).click()
    await expect(sheet).toContainText('No suggestion yet: only 5 days of sales recorded')
    await sheet.getByRole('button', { name: 'Add 1 bottle' }).click()
    await expect(page.getByRole('main')).toContainText('Power Oil 75cl')
  })

  test('a still-learning product can be added with a chosen quantity', async ({ page }) => {
    await page.goto('/restock')
    await restockItem(page, 'Still learning', 'Sunlight Detergent 400g').getByRole('button', { name: 'Add to list' }).click()
    const sheet = page.getByRole('dialog', { name: 'Add to restock list' })
    await sheet.getByRole('button', { name: 'Increase Quantity to buy in packs' }).click()
    await sheet.getByRole('button', { name: 'Increase Quantity to buy in packs' }).click()
    await sheet.getByRole('button', { name: 'Add 3 packs' }).click()
    await expect(restockItem(page, 'Still learning', 'Sunlight Detergent 400g').getByRole('button', { name: /On list, 3 packs/ })).toBeVisible()
  })
})

test.describe('Restock list', () => {
  test('add, edit quantity, estimated total, remove with undo', async ({ page }) => {
    await page.goto('/restock')
    await restockItem(page, 'Running low', 'Peak Evaporated Milk 160g').getByRole('button', { name: 'Add to list' }).click()
    await expect(toast(page, 'Added to restock list')).toBeVisible()
    await openList(page)

    // 44 tins × ₦570 sample cost
    await expect(page.getByText('₦25,080').first()).toBeVisible()
    await page.getByRole('button', { name: 'Increase Peak Evaporated Milk 160g quantity in tins' }).click()
    await expect(page.getByText('₦25,650').first()).toBeVisible()

    await page.getByRole('button', { name: 'Remove Peak Evaporated Milk 160g from list' }).click()
    await expect(page.getByText('Your restock list is empty')).toBeVisible()
    await toast(page, 'Removed from list').getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('button', { name: 'Increase Peak Evaporated Milk 160g quantity in tins' })).toBeVisible()
  })

  test('mark bought adds the confirmed quantity to stock; undo reverses it', async ({ page }) => {
    await page.goto('/restock')
    await restockItem(page, 'Running low', 'Peak Evaporated Milk 160g').getByRole('button', { name: 'Add to list' }).click()
    await openList(page)
    await page.getByRole('button', { name: 'Mark bought' }).click()
    const sheet = page.getByRole('dialog', { name: 'Mark as bought' })
    // Pre-filled with the list quantity; the retailer bought one more.
    await sheet.getByRole('button', { name: 'Increase Quantity bought in tins' }).click()
    await sheet.getByRole('button', { name: 'Add 45 tins to stock' }).click()
    await expect(toast(page, 'Stock is now 51 tins')).toBeVisible()
    const bought = page.getByRole('region', { name: /^Bought/ })
    await expect(bought).toContainText('Peak Evaporated Milk 160g')

    await bought.getByRole('button', { name: 'Undo' }).click()
    const row = await findInStock(page, 'Peak Evaporated Milk 160g')
    await expect(row).toContainText('6 tins')
  })

  test('add all suggestions to the list', async ({ page }) => {
    await page.goto('/restock')
    await page.getByRole('button', { name: 'Add all to list' }).click()
    await expect(toast(page, '6 items added to restock list')).toBeVisible()
    await expect(page.getByRole('tab', { name: /^Restock list 6/ })).toBeVisible()
  })
})
