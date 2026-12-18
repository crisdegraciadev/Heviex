import { expect, test } from '@playwright/test'

// Production build under /Heviex/ (GitHub Pages): catches absolute paths that forget BASE_URL
test('the published app loads under /Heviex/ with its assets and deep links', async ({ page, request }) => {
  const failed: string[] = []
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`))
  page.on('pageerror', (e) => failed.push(e.message))

  // deep link to a subpage
  await page.goto('/Heviex/exercises/Barbell_Squat?tab=instructions')
  await expect(page.getByRole('heading', { name: 'Barbell Squat' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Indicaciones' })).toHaveAttribute('data-state', 'active')

  // back to the catalog and open a filter: catalog and icons served from /Heviex/
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page).toHaveURL(/\/Heviex\/exercises$/)
  await expect(page.getByText(/Biblioteca/)).toContainText('887')
  await page.getByRole('button', { name: /Músculos/ }).click()
  const icons = page.locator('img[src*="/icons/"]')
  await expect(icons.first()).toBeVisible()
  expect(await icons.evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).src.includes('/Heviex/icons/')))).toBe(true)

  // manifest and GitHub Pages fallback for reloading subpages
  expect((await request.get('/Heviex/manifest.webmanifest')).ok()).toBe(true)
  expect((await request.get('/Heviex/404.html')).ok()).toBe(true)

  expect(failed).toEqual([])
})
