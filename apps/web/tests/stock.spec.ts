import { expect, findInStock, stockRow, test, toast } from './fixtures'

test.describe('Stock', () => {
  test('search and filters', async ({ page }) => {
    await page.goto('/stock')
    const products = page.getByRole('list', { name: 'Products' })
    await expect(products.getByRole('listitem')).toHaveCount(19)

    await page.getByRole('searchbox', { name: 'Search products' }).fill('peak')
    await expect(products.getByRole('listitem')).toHaveCount(2)
    await page.getByRole('button', { name: 'Clear search' }).click()

    await page.getByRole('radio', { name: /^Needs attention/ }).click()
    await expect(products.getByRole('listitem')).toHaveCount(7)
    await expect(stockRow(page, 'Milo Sachet 20g')).toContainText('Out of stock')

    await page.getByRole('radio', { name: 'Drinks' }).click()
    await expect(products.getByRole('listitem')).toHaveCount(2)
  })

  test('product detail opens and closes', async ({ page }) => {
    const row = await findInStock(page, 'Kings Vegetable Oil 1 litre')
    await row.click()
    await expect(page).toHaveURL(/p=kings-oil-1l/)
    await expect(page.getByText('1 carton = 12 bottles')).toBeVisible()
    await expect(page.getByText('Buy about 15 bottles')).toBeVisible()
    await page.getByRole('button', { name: 'Back to stock' }).click()
    await expect(page).not.toHaveURL(/p=/)
  })

  test('adjust stock needs a reason, previews the result and can be undone', async ({ page }) => {
    await page.goto('/stock?p=peak-evap-160')
    await page.getByRole('button', { name: 'Adjust', exact: true }).click()
    const sheet = page.getByRole('dialog', { name: 'Adjust stock' })
    await expect(sheet.getByRole('button', { name: 'Choose a reason' })).toBeDisabled()
    await sheet.getByRole('button', { name: 'Damaged' }).click()
    await sheet.getByRole('button', { name: 'Increase Quantity in tins' }).click()
    await expect(sheet.getByText('Stock after')).toBeVisible()
    await expect(sheet.getByText('4 tins')).toBeVisible()
    await sheet.getByRole('button', { name: /^Save · remove 2 tins/ }).click()
    await expect(page.getByRole('paragraph').filter({ hasText: /^4 tins$/ })).toBeVisible()

    await toast(page, 'adjusted').getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('paragraph').filter({ hasText: /^6 tins$/ })).toBeVisible()
  })

  test('receive stock with a pack quick-add', async ({ page }) => {
    await page.goto('/stock?p=kings-oil-1l')
    await page.getByRole('button', { name: 'Receive', exact: true }).click()
    const sheet = page.getByRole('dialog', { name: 'Receive stock' })
    await sheet.getByRole('button', { name: '2 cartons' }).click()
    await sheet.getByRole('button', { name: 'Add 24 bottles to stock' }).click()
    await expect(toast(page, 'Received 24 bottles')).toBeVisible()
    await expect(page.getByRole('paragraph').filter({ hasText: /^29 bottles$/ })).toBeVisible()
  })
})
