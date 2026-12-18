import { expect, test, type Page } from '@playwright/test'

// Counts View Transitions and records the direction of each
async function trackTransitions(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __vt: string[] }
    w.__vt = []
    const original = document.startViewTransition.bind(document)
    document.startViewTransition = ((arg: Parameters<typeof original>[0]) => {
      w.__vt.push(document.documentElement.dataset.nav ?? '')
      return original(arg)
    }) as typeof document.startViewTransition
  })
}
const transitions = (page: Page) => page.evaluate(() => (window as unknown as { __vt: string[] }).__vt)

test('starts with splash and opens the list already loaded', async ({ page }) => {
  await page.goto('/exercises')
  await expect(page.getByText('3/4 Sit-Up')).toBeVisible()
  await expect(page.locator('#splash')).toHaveCount(0)
  await expect(page.getByText('Cargando…')).toHaveCount(0)
  await expect(page.getByText(/Biblioteca/)).toContainText('887')
})

// page content scroll (the document doesn't scroll: components/Page.tsx)
const scrollTop = (page: Page) => page.evaluate(() => document.querySelector('[data-page-scroll]')!.scrollTop)

test('fixed screen: only the list scrolls; header and tab bar stay put', async ({ page }) => {
  await page.goto('/exercises')
  await expect(page.locator('main ul li')).toHaveCount(887) // full list (the first render is partial)
  const title = page.getByRole('heading', { name: 'Ejercicios' })
  const tabbar = page.getByRole('navigation')
  const before = { title: (await title.boundingBox())!.y, tabbar: (await tabbar.boundingBox())! }
  expect(before.tabbar.y + before.tabbar.height).toBe(844) // flush with the bottom, no gap

  await page.mouse.move(195, 500)
  await page.mouse.wheel(0, 1500)
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(1000)
  expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(0)
  expect((await title.boundingBox())!.y).toBe(before.title)
  expect((await tabbar.boundingBox())!.y).toBe(before.tabbar.y)
})

test('open and back: animation each way and the list restores scroll and filters', async ({ page }) => {
  await page.goto('/exercises?e=barbell')
  await expect(page.getByRole('button', { name: /Equipo/ })).toContainText('1')
  await expect(page.locator('main ul li')).toHaveCount(170) // full list (the first render is partial)
  await trackTransitions(page)
  await page.mouse.move(195, 500) // wheel over the list, not the header
  await page.mouse.wheel(0, 1500)
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(1000)
  const y = await scrollTop(page)

  await page.locator('main ul li button').nth(20).click()
  await expect(page).toHaveURL(/\/exercises\/[^?]+$/)
  await expect(page.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('data-state', 'active')
  expect(await scrollTop(page)).toBe(0)

  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page).toHaveURL('/exercises?e=barbell')
  await expect.poll(() => scrollTop(page)).toBe(y)
  expect(await transitions(page)).toEqual(['forward', 'back'])
})

test('switching tabs: fade and the bar does not animate', async ({ page }) => {
  await page.goto('/exercises')
  await trackTransitions(page)
  await page.getByRole('link', { name: 'Perfil' }).click()
  await expect(page).toHaveURL('/profile')
  await expect(page.getByText('Exercise data by RepDB')).toBeVisible() // credit required by the license
  expect(await transitions(page)).toEqual(['tab'])
  expect(await page.locator('nav').evaluate((n) => getComputedStyle(n).viewTransitionName)).toBe('tabbar')
})

test('history with the test data (devSeed)', async ({ page }) => {
  await page.goto('/exercises/3_4_Sit-Up?tab=history')
  const panel = page.getByRole('tabpanel')
  await expect(panel.getByRole('heading', { name: 'Core' }).first()).toBeVisible()
  await expect(panel.getByRole('heading')).toHaveCount(3)
})

test('notes are saved and persist after reload', async ({ page }) => {
  await page.goto('/exercises/Barbell_Squat?tab=instructions')
  await page.getByRole('button', { name: /Añadir nota/ }).click()
  await page.getByRole('textbox', { name: 'Nota' }).fill('Barra baja, agarre ancho')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('main').getByText('Barra baja, agarre ancho')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('main').getByText('Barra baja, agarre ancho')).toBeVisible()
})

test('new note: the textarea does not grow and the footer drops the safe-area margin while typing', async ({ page }) => {
  await page.goto('/exercises/Barbell_Squat?tab=instructions')
  await page.getByRole('button', { name: /Añadir nota/ }).click()
  const note = page.getByRole('textbox', { name: 'Nota' })
  const footer = page.getByRole('button', { name: 'Guardar' }).locator('..')
  const height = () => note.evaluate((el) => el.clientHeight) // no transform: the sheet animation doesn't affect it
  const before = await height()
  await note.fill('línea\n'.repeat(30))
  expect(await height()).toBe(before) // fixed height, with inner scroll
  expect(await note.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
  expect(await footer.evaluate((el) => getComputedStyle(el).paddingBottom)).toBe('12px')
})

test('routine editor: the "—" placeholder of kg/reps hides on focus', async ({ page }) => {
  await page.goto('/workout/routines/new')
  await page.getByRole('button', { name: 'Añadir ejercicio' }).click()
  await page.getByRole('dialog').getByRole('button', { name: /^3\/4 Sit-Up/ }).click()
  const kg = page.getByRole('textbox', { name: 'Kg serie 1' })
  const placeholder = () => kg.evaluate((el) => getComputedStyle(el, '::placeholder').color)
  expect(await placeholder()).not.toBe('rgba(0, 0, 0, 0)')
  await kg.focus()
  expect(await placeholder()).toBe('rgba(0, 0, 0, 0)')
})
