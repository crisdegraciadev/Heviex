import { expect, test, type Page } from '@playwright/test'

// Cuenta las View Transitions y guarda la dirección de cada una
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

test('arranca con splash y abre la lista ya cargada', async ({ page }) => {
  await page.goto('/ejercicios')
  await expect(page.getByText('3/4 Sit-Up')).toBeVisible()
  await expect(page.locator('#splash')).toHaveCount(0)
  await expect(page.getByText('Cargando…')).toHaveCount(0)
  await expect(page.getByText(/Biblioteca/)).toContainText('887')
})

// scroll del contenido de la página (el documento no hace scroll: components/Page.tsx)
const scrollTop = (page: Page) => page.evaluate(() => document.querySelector('[data-page-scroll]')!.scrollTop)

test('pantalla fija: solo la lista hace scroll; cabecera y barra de pestañas no se mueven', async ({ page }) => {
  await page.goto('/ejercicios')
  await expect(page.locator('main ul li')).toHaveCount(887) // lista completa (el primer render es parcial)
  const title = page.getByRole('heading', { name: 'Ejercicios' })
  const tabbar = page.getByRole('navigation')
  const before = { title: (await title.boundingBox())!.y, tabbar: (await tabbar.boundingBox())! }
  expect(before.tabbar.y + before.tabbar.height).toBe(844) // pegada al fondo, sin hueco

  await page.mouse.move(195, 500)
  await page.mouse.wheel(0, 1500)
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(1000)
  expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(0)
  expect((await title.boundingBox())!.y).toBe(before.title)
  expect((await tabbar.boundingBox())!.y).toBe(before.tabbar.y)
})

test('abrir y volver: animación en cada sentido y la lista recupera scroll y filtros', async ({ page }) => {
  await page.goto('/ejercicios?e=barbell')
  await expect(page.getByRole('button', { name: /Equipo/ })).toContainText('1')
  await expect(page.locator('main ul li')).toHaveCount(170) // lista completa (el primer render es parcial)
  await trackTransitions(page)
  await page.mouse.move(195, 500) // la rueda sobre la lista, no sobre la cabecera
  await page.mouse.wheel(0, 1500)
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(1000)
  const y = await scrollTop(page)

  await page.locator('main ul li button').nth(20).click()
  await expect(page).toHaveURL(/\/ejercicios\/[^?]+$/)
  await expect(page.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('data-state', 'active')
  expect(await scrollTop(page)).toBe(0)

  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page).toHaveURL('/ejercicios?e=barbell')
  await expect.poll(() => scrollTop(page)).toBe(y)
  expect(await transitions(page)).toEqual(['forward', 'back'])
})

test('cambiar de pestaña: fundido y la barra no se anima', async ({ page }) => {
  await page.goto('/ejercicios')
  await trackTransitions(page)
  await page.getByRole('link', { name: 'Perfil' }).click()
  await expect(page).toHaveURL('/perfil')
  await expect(page.getByText('Exercise data by RepDB')).toBeVisible() // crédito obligatorio de la licencia
  expect(await transitions(page)).toEqual(['tab'])
  expect(await page.locator('nav').evaluate((n) => getComputedStyle(n).viewTransitionName)).toBe('tabbar')
})

test('historial con los datos de prueba (devSeed)', async ({ page }) => {
  await page.goto('/ejercicios/3_4_Sit-Up?tab=historial')
  const panel = page.getByRole('tabpanel')
  await expect(panel.getByRole('heading', { name: 'Core' }).first()).toBeVisible()
  await expect(panel.getByRole('heading')).toHaveCount(3)
})

test('las notas se guardan y siguen tras recargar', async ({ page }) => {
  await page.goto('/ejercicios/Barbell_Squat?tab=indicaciones')
  await page.getByRole('button', { name: /Añadir nota/ }).click()
  await page.getByRole('textbox', { name: 'Nota' }).fill('Barra baja, agarre ancho')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('main').getByText('Barra baja, agarre ancho')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('main').getByText('Barra baja, agarre ancho')).toBeVisible()
})

test('nueva nota: la caja de texto no crece y el pie pierde el margen de la zona segura al escribir', async ({ page }) => {
  await page.goto('/ejercicios/Barbell_Squat?tab=indicaciones')
  await page.getByRole('button', { name: /Añadir nota/ }).click()
  const note = page.getByRole('textbox', { name: 'Nota' })
  const footer = page.getByRole('button', { name: 'Guardar' }).locator('..')
  const height = (await note.boundingBox())!.height
  await note.fill('línea\n'.repeat(30))
  expect((await note.boundingBox())!.height).toBe(height) // altura fija, con scroll interno
  expect(await note.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
  expect(await footer.evaluate((el) => getComputedStyle(el).paddingBottom)).toBe('12px')
})
