import { expect, test } from '@playwright/test'

// Build de producción bajo /Heviex/ (GitHub Pages): detecta rutas absolutas que olviden BASE_URL
test('la app publicada carga en /Heviex/ con sus recursos y enlaces directos', async ({ page, request }) => {
  const failed: string[] = []
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`))
  page.on('pageerror', (e) => failed.push(e.message))

  // enlace directo a una subpágina
  await page.goto('/Heviex/ejercicios/Barbell_Squat?tab=indicaciones')
  await expect(page.getByRole('heading', { name: 'Barbell Squat' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Indicaciones' })).toHaveAttribute('data-state', 'active')

  // volver al catálogo y abrir un filtro: catálogo e iconos servidos desde /Heviex/
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page).toHaveURL(/\/Heviex\/ejercicios$/)
  await expect(page.getByText(/Biblioteca/)).toContainText('887')
  await page.getByRole('button', { name: /Músculos/ }).click()
  const icons = page.locator('img[src*="/icons/"]')
  await expect(icons.first()).toBeVisible()
  expect(await icons.evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).src.includes('/Heviex/icons/')))).toBe(true)

  // manifest y fallback de GitHub Pages para recargar subpáginas
  expect((await request.get('/Heviex/manifest.webmanifest')).ok()).toBe(true)
  expect((await request.get('/Heviex/404.html')).ok()).toBe(true)

  expect(failed).toEqual([])
})
