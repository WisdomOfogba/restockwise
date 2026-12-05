import { addToBasket, expect, mainNav, test, toast } from './fixtures'

test.describe('Desktop layout (1440px)', () => {
  test('sidebar replaces the top bar and bottom navigation', async ({ page }) => {
    await page.goto('/home')
    const nav = mainNav(page)
    await expect(nav).toHaveCount(1)
    await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('banner')).toBeHidden()
    await expect(page.getByRole('complementary').getByRole('link', { name: /Sync status/ })).toBeVisible()
  })

  test('Stock shows list and detail side by side', async ({ page }) => {
    await page.goto('/stock')
    const pane = page.getByRole('complementary', { name: 'Product details' })
    await expect(pane).toContainText('Select a product')
    await page.getByRole('list', { name: 'Products' }).getByRole('button', { name: /^Kings Vegetable Oil/ }).click()
    await expect(pane).toContainText('5 bottles')
    await expect(page.getByRole('list', { name: 'Products' })).toBeVisible()
  })

  test('Sell has a persistent basket panel that records the sale', async ({ page }) => {
    await page.goto('/sell')
    const panel = page.getByRole('complementary', { name: 'Current sale' })
    await expect(panel).toContainText('Tap products to add them')
    await addToBasket(page, [
      ['Eggs', 2],
      ['Coca-Cola 50cl', 1],
    ])
    await expect(panel).toContainText('₦950')
    await panel.getByRole('radio', { name: 'POS' }).click()
    await panel.getByRole('button', { name: 'Record sale' }).click()
    await expect(toast(page, 'Sale recorded · ₦950')).toBeVisible()
    await expect(panel).toContainText('Tap products to add them')
  })

  test('Restock shows suggestions and list side by side at 1280px and above', async ({ page }) => {
    await page.goto('/restock')
    await expect(page.getByRole('heading', { name: 'Suggestions', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: /^Restock list/ })).toBeVisible()
    await expect(page.getByRole('tablist', { name: 'Restock view' })).toBeHidden()
  })

  test('Restock keeps tabs between 1024 and 1279px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 })
    await page.goto('/restock')
    await expect(page.getByRole('tablist', { name: 'Restock view' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Suggestions', exact: true })).toBeHidden()
    await page.getByRole('tab', { name: /^Restock list/ }).click()
    await expect(page.getByText('Your restock list is empty')).toBeVisible()
  })

  test('negative-stock confirmation works from the basket panel', async ({ page }) => {
    await page.goto('/sell')
    await addToBasket(page, [['Peak Evaporated Milk 160g', 7]])
    await page.getByRole('complementary', { name: 'Current sale' }).getByRole('button', { name: 'Record sale' }).click()
    const confirm = page.getByRole('dialog', { name: 'Stock will go below zero' })
    await expect(confirm.getByText('−1 tin')).toBeVisible()
    await confirm.getByRole('button', { name: 'Record sale anyway' }).click()
    await page.goto('/stock?p=peak-evap-160')
    await expect(page.getByRole('complementary', { name: 'Product details' })).toContainText('Stock count required')
  })
})
