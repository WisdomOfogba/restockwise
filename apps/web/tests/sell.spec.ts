import { addToBasket, expect, findInStock, sellTile, test, toast } from './fixtures'

test.describe('Sell', () => {
  test('basket total, review edits, payment and recording update stock', async ({ page }) => {
    await page.goto('/sell')
    await addToBasket(page, [
      ['Indomie Chicken 70g', 2],
      ['Coca-Cola 50cl', 1],
    ])
    // 2 × ₦300 + 1 × ₦450
    const bar = page.getByRole('button', { name: /^Review basket: 3 items, ₦1,050/ })
    await expect(bar).toBeVisible()
    await expect(sellTile(page, 'Indomie Chicken 70g')).toHaveAccessibleName(/2 in basket/)

    await bar.click()
    const review = page.getByRole('dialog', { name: 'Review sale' })
    await review.getByRole('button', { name: 'Increase Quantity of Indomie Chicken 70g' }).click()
    await expect(review.getByText('₦1,350')).toBeVisible()
    await review.getByRole('radio', { name: 'Transfer' }).click()
    await expect(review.getByRole('radio', { name: 'Transfer' })).toHaveAttribute('aria-checked', 'true')
    await review.getByRole('button', { name: 'Record sale' }).click()

    await expect(toast(page, 'Sale recorded · ₦1,350')).toBeVisible()
    await expect(toast(page, 'Saved on this device · waiting to sync')).toBeVisible()
    await expect(page.getByRole('button', { name: /^Review basket/ })).toBeHidden()

    const row = await findInStock(page, 'Indomie Chicken 70g')
    await expect(row).toContainText('37 packs')
  })

  test('removing a line and clearing the basket', async ({ page }) => {
    await page.goto('/sell')
    await addToBasket(page, [
      ['Eggs', 3],
      ['Dangote Sugar 500g', 1],
    ])
    await page.getByRole('button', { name: /^Review basket: 4 items, ₦1,850/ }).click()
    const review = page.getByRole('dialog', { name: 'Review sale' })
    await review.getByRole('button', { name: 'Remove Dangote Sugar 500g' }).click()
    await expect(review).not.toContainText('Dangote Sugar')
    await expect(review.getByText('₦750')).toHaveCount(2) // line total and sale total
    await review.getByRole('button', { name: 'Clear' }).click()
    await expect(page.getByRole('button', { name: /^Review basket/ })).toBeHidden()
  })

  test('undo reverses a recorded sale and returns stock', async ({ page }) => {
    await page.goto('/sell')
    await addToBasket(page, [['Indomie Chicken 70g', 1]])
    await page.getByRole('button', { name: 'Record sale' }).click()
    await toast(page, 'Sale recorded').getByRole('button', { name: 'Undo' }).click()
    const row = await findInStock(page, 'Indomie Chicken 70g')
    await expect(row).toContainText('40 packs')
    await page.goto('/more/sales')
    await expect(page.getByRole('button', { name: /Reversed/ }).first()).toBeVisible()
  })

  test('search narrows the product grid', async ({ page }) => {
    await page.goto('/sell')
    await page.getByRole('searchbox', { name: 'Search products to sell' }).fill('milo')
    await expect(sellTile(page, 'Milo Refill 400g')).toBeVisible()
    await expect(sellTile(page, 'Eggs')).toBeHidden()
    await page.getByRole('searchbox', { name: 'Search products to sell' }).fill('zzz')
    await expect(page.getByText('No products match “zzz”')).toBeVisible()
  })
})
