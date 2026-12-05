import { addToBasket, expect, test, type Page } from './fixtures'

/**
 * Bottom-sheet layout on phones. Short viewport heights stand in for Android Chrome with its
 * browser controls showing; the safe-area inset (gesture bar / home indicator) is emulated via CDP.
 * A sheet passes when its action buttons are fully visible above the inset, the footer does not
 * overlap the content, and the content scrolls on its own when it is taller than the space.
 */
const SIZES = [
  { width: 360, height: 560 },
  { width: 390, height: 640 },
  { width: 430, height: 700 },
]
const INSETS = [0, 34]

async function setBottomInset(page: Page, bottom: number) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 0, right: 0, bottom } })
}

/** Waits for the sheet's entry animation, then checks its geometry. */
async function expectSheetFits(page: Page, name: string | RegExp, inset: number) {
  const dialog = page.getByRole('dialog', { name })
  await expect(dialog).toBeVisible()
  await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const g = await dialog.evaluate((el) => {
    const r = (e: Element | null) => (e ? e.getBoundingClientRect() : null)
    const content = el.querySelector('[data-sheet-content]') as HTMLElement
    const footer = el.querySelector('[data-sheet-footer]')
    const overlay = el.parentElement!
    return {
      viewport: window.innerHeight,
      viewportWidth: document.documentElement.clientWidth,
      dialogRight: r(el)!.right,
      overlayBottom: r(overlay)!.bottom,
      dialogTop: r(el)!.top,
      contentBottom: r(content)!.bottom,
      contentScrollable: content.scrollHeight > content.clientHeight,
      contentOverflowY: getComputedStyle(content).overflowY,
      footerTop: footer ? r(footer)!.top : null,
      buttons: footer ? [...footer.querySelectorAll('button')].map((b) => ({ name: b.textContent, top: b.getBoundingClientRect().top, bottom: b.getBoundingClientRect().bottom, left: b.getBoundingClientRect().left, right: b.getBoundingClientRect().right })) : [],
    }
  })
  expect(g.overlayBottom, 'overlay ends at the visible bottom').toBe(g.viewport)
  expect(g.dialogTop, 'sheet top is on screen').toBeGreaterThanOrEqual(0)
  expect(g.dialogRight, 'sheet fits the width').toBeLessThanOrEqual(g.viewportWidth + 0.5)
  expect(g.contentOverflowY).toBe('auto')
  if (g.footerTop !== null) {
    expect(g.contentBottom, 'footer does not overlap content').toBeLessThanOrEqual(g.footerTop + 0.5)
    const floor = g.viewport - Math.max(12, inset)
    for (const b of g.buttons) {
      expect(b.top, `${b.name} top visible`).toBeGreaterThanOrEqual(g.footerTop)
      expect(b.bottom, `${b.name} clears the bottom inset`).toBeLessThanOrEqual(floor + 0.5)
      expect(b.left, `${b.name} left edge visible`).toBeGreaterThanOrEqual(15.5)
      expect(b.right, `${b.name} keeps the 16px gutter`).toBeLessThanOrEqual(g.viewportWidth - 15.5)
    }
  }
  return g
}

for (const size of SIZES) {
  for (const inset of INSETS) {
    test.describe(`${size.width}×${size.height}, bottom inset ${inset}px`, () => {
      test.use({ viewport: size })
      test.beforeEach(async ({ page }) => {
        await setBottomInset(page, inset)
      })

      test('negative-stock confirmation keeps both actions visible and usable', async ({ page }) => {
        await page.goto('/sell')
        await addToBasket(page, [['Peak Evaporated Milk 160g', 8]])
        await page.getByRole('button', { name: 'Record sale' }).click()
        await expectSheetFits(page, 'Stock will go below zero', inset)
        const dialog = page.getByRole('dialog', { name: 'Stock will go below zero' })
        // The explanation is reachable by scrolling the content, not hidden.
        await dialog.getByText('If the sale really happened').scrollIntoViewIfNeeded()
        await expect(dialog.getByText('If the sale really happened')).toBeInViewport()
        await expect(dialog.getByRole('button', { name: 'Go back' })).toBeInViewport({ ratio: 1 })
        await dialog.getByRole('button', { name: 'Record sale anyway' }).click()
        await expect(page.getByRole('status').filter({ hasText: 'flagged for a count' })).toBeVisible()
      })

      test('review sale sheet with several lines', async ({ page }) => {
        await page.goto('/sell')
        await addToBasket(page, [
          ['Eggs', 2],
          ['Indomie Chicken 70g', 1],
          ['Coca-Cola 50cl', 1],
          ['Dangote Sugar 500g', 1],
          ['Peak Evaporated Milk 160g', 1],
        ])
        await page.getByRole('button', { name: /^Review basket/ }).click()
        const g = await expectSheetFits(page, 'Review sale', inset)
        expect(g.contentScrollable, 'long basket scrolls inside the sheet').toBe(true)
        await expect(page.getByRole('dialog').getByRole('button', { name: 'Record sale' })).toBeInViewport({ ratio: 1 })
      })
    })
  }
}

test.describe('other sheets at 360×560 with a 34px inset', () => {
  test.use({ viewport: { width: 360, height: 560 } })
  test.beforeEach(async ({ page }) => {
    await setBottomInset(page, 34)
  })

  test('stock count, adjust and receive', async ({ page }) => {
    await page.goto('/sell')
    await addToBasket(page, [['Peak Evaporated Milk 160g', 8]])
    await page.getByRole('button', { name: 'Record sale' }).click()
    await page.getByRole('button', { name: 'Record sale anyway' }).click()

    await page.goto('/stock?p=peak-evap-160')
    await page.getByRole('button', { name: 'Count now' }).click()
    await expectSheetFits(page, 'Count stock', 34)
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Adjust', exact: true }).click()
    await expectSheetFits(page, 'Adjust stock', 34)
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Receive', exact: true }).click()
    await expectSheetFits(page, 'Receive stock', 34)
  })

  test('restock list: add with quantity and mark bought', async ({ page }) => {
    await page.goto('/restock')
    await page.getByRole('region', { name: 'Still learning' }).getByRole('button', { name: 'Add to list' }).click()
    await expectSheetFits(page, 'Add to restock list', 34)
    await page.getByRole('dialog').getByRole('button', { name: /^Add 1 pack/ }).click()

    await page.getByRole('region', { name: 'Running low' }).getByRole('listitem').filter({ hasText: 'Eggs' }).getByRole('button', { name: 'Add to list' }).click()
    await page.getByRole('tab', { name: /^Restock list/ }).click()
    await page.getByRole('listitem').filter({ hasText: 'Eggs' }).getByRole('button', { name: 'Mark bought' }).click()
    await expectSheetFits(page, 'Mark as bought', 34)
  })

  test('reset confirmation and sale reversal', async ({ page }) => {
    await page.goto('/more')
    await page.getByRole('button', { name: 'Reset sample data' }).click()
    await expectSheetFits(page, 'Reset sample data?', 34)
    await page.keyboard.press('Escape')

    await page.goto('/more/sales')
    await page.getByRole('list').getByRole('button').first().click()
    await expectSheetFits(page, /^Sale at/, 34)
  })
})
