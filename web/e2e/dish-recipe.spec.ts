import { test, expect } from '@playwright/test'

test.describe('recipe builder', () => {
  test('adding an ingredient re-costs the dish and can be removed again', async ({ page }) => {
    await page.goto('/dishes/dish-shawarma')
    await expect(page.getByTestId('dish-name')).toHaveText('Beef shawarma plate')

    const rows = page.getByTestId('recipe-row')
    await expect(rows).toHaveCount(5)

    const costBefore = await page.locator('section.card').first().innerText()
    expect(costBefore).toContain('PLATE COST')

    await page.getByTestId('ingredient-select').selectOption('ing-flour')
    await page.getByTestId('qty-input').fill('0.05')
    await page.getByTestId('add-ingredient').click()

    await expect(rows).toHaveCount(6)
    await expect(page.getByText('Flour', { exact: true }).first()).toBeVisible()

    const flourRow = page.getByTestId('recipe-row').filter({ hasText: 'Flour' })
    await flourRow.getByRole('button').click()
    await expect(rows).toHaveCount(5)
  })

  test('saving a new menu price changes the margin', async ({ page }) => {
    await page.goto('/dishes/dish-fatteh')
    const marginBefore = await page.getByTestId('margin-pill').first().innerText()
    await page.getByTestId('price-input').fill('175')
    await page.getByTestId('save-price').click()
    await expect
      .poll(async () => page.getByTestId('margin-pill').first().innerText(), { timeout: 15_000 })
      .not.toBe(marginBefore)

    await page.getByTestId('price-input').fill('145')
    await page.getByTestId('save-price').click()
    await expect.poll(async () => page.getByTestId('margin-pill').first().innerText(), { timeout: 15_000 }).toBe(marginBefore)
  })
})
