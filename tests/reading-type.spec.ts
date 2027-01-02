// Temporary: goes away with src/experiments/reading-type.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { FONTS, LIVE_FONT } from '../src/experiments/reading-type/trial.mjs'
import { folderOf, MODES, visit } from './site'

/** Has h2, h3, h4, a list, links and emphasis. The other one has code, a quote and a video. */
const POST = '/posts/slice-dont-hack/'
const CODE_POST = '/posts/schroedingers-bug/'
const PHONE = { width: 390, height: 800 }

const panel = (page: Page) => page.locator('#trial-panel')
const press = (page: Page, name: string) => panel(page).getByRole('button', { name }).click()
const choose = (page: Page, name: string) => panel(page).getByRole('radio', { name, exact: true }).check({ force: true })
const status = (page: Page) => panel(page).getByRole('status')

async function start(page: Page, path = POST) {
  const site = await visit(page, 'trial')
  await site.open(path)
  await page.getByRole('button', { name: 'Compare reading type' }).click()
  return site
}

/** The fonts that the browser really drew an element's own text with, not the ones that CSS asked for. */
async function drawnWith(page: Page, selector: string) {
  const client = await page.context().newCDPSession(page)
  await client.send('DOM.enable')
  await client.send('CSS.enable')
  const { root } = await client.send('DOM.getDocument')
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId })
  await client.detach()
  return fonts.filter(({ isCustomFont }) => isCustomFont).map(({ familyName }) => familyName).join()
}

/** How everything on the page looks, and where it is, except for the panel. */
const looks = (page: Page) => page.evaluate(() => [...document.querySelectorAll('html, body, body *:not(.trial, .trial *, script, style, iframe)')].map((element) => {
  const style = getComputedStyle(element)
  const { x, y, width, height } = element.getBoundingClientRect()
  return [element.tagName, element.className, style.cssText || [...style].map((name) => style.getPropertyValue(name)).join(';'), x, y + scrollY, width, height].join('|')
}))

test('the builds for the live site have nothing of the experiment in them', () => {
  for (const mode of MODES) {
    const folder = folderOf(mode)
    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) => /\.(html|css|js)$/.test(name))) {
      expect(readFileSync(join(folder, file), 'utf8'), `${mode} ${file}`).not.toMatch(/reading-trial|data-trial|--trial-|trial-panel/i)
    }
  }
})

for (const { id, name } of FONTS) {
  test(`${name} is really drawn, with each kind of heading, and nothing else on the page changes`, async ({ page }) => {
    await start(page)
    // Only the post's own text may change, so the rest is compared as a whole.
    const rest = () => page.evaluate(() => [...document.querySelectorAll('body *:not(.trial, .trial *, .post-content, .post-content *, script, style, iframe)')].map((element) => {
      const { fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, color } = getComputedStyle(element)
      return [element.tagName, element.className, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, color, element.getBoundingClientRect().width].join('|')
    }))
    const before = await rest()
    const width = (await page.locator('.post-content').boundingBox())!.width
    // The live font is chosen already, so it has to be a change back to it.
    await choose(page, id === LIVE_FONT ? 'Inter' : 'Familjen Grotesk')
    await choose(page, name)
    await expect(status(page)).toHaveText(`Now reading in ${name}.`)
    const expected = new RegExp(`^${name}`)
    for (const text of ['.post-content > p', '.post-content li', '.post-content strong', '.post-content em', '.post-content p a']) expect(await drawnWith(page, text), text).toMatch(expected)

    for (const [treatment, h2, h3] of [['Existing', /^Anybody/, /^Familjen/], ['Hybrid', /^Anybody/, expected], ['Reading font', expected, expected]] as const) {
      await choose(page, treatment)
      await page.evaluate(() => document.fonts.ready)
      expect(await drawnWith(page, '.post-content > h2'), treatment).toMatch(h2)
      for (const level of ['h3', 'h4']) expect(await drawnWith(page, `.post-content > ${level}`), treatment).toMatch(h3)
      expect(await drawnWith(page, 'h1')).toMatch(/^Anybody/)
    }
    expect((await page.locator('.post-content').boundingBox())!.width).toBe(width)
    expect(await rest()).toEqual(before)
    // No slanted or thickened imitations: italics and bold come from files of their own.
    const faces = await page.evaluate((font) => {
      const family = getComputedStyle(document.documentElement).getPropertyValue(font).split(',')[0].replaceAll('"', '')
      return [...document.fonts].filter((face) => face.family.replaceAll('"', '') === family && face.status === 'loaded').map(({ style, weight }) => `${style} ${weight}`).sort()
    }, id === LIVE_FONT ? '--font-text' : `--font-trial-${id}`)
    expect([...new Set(faces)]).toEqual(id === 'atkinson' ? ['italic 400', 'italic 700', 'normal 400', 'normal 700'] : ['italic 400 700', 'normal 400 700'])
  })
}

for (const [device, viewport, label, size, live, pre] of [
  ['a desktop', { width: 1440, height: 900 }, 'Size on desktop and tablet', '22px', '20px', '20px'],
  ['a phone', PHONE, 'Size on phones', '16px', '18.4px', '18.4px'],
] as const) {
  test(`on ${device}, size and line height change the text only, and reset brings everything back`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await start(page, CODE_POST)
    // Every image in place first, or the page is still growing while it's compared.
    await page.evaluate(() => Promise.all([...document.images].map((image) => { image.loading = 'eager'; return image.decode().catch(() => {}) })))
    const before = await looks(page)
    const style = (selector: string) => page.locator(selector).first().evaluate((element) => {
      const { fontSize, lineHeight, maxWidth, marginBottom } = getComputedStyle(element)
      return { fontSize, lineHeight, maxWidth, marginBottom }
    })
    const column = (await page.locator('.post-content').boundingBox())!.width
    const code = await style('.post-content pre')
    const heading = await style('.post-content h2')
    const margin = (await style('.post-content > p')).marginBottom
    expect((await style('.post-content')).fontSize).toBe(live)
    expect(code.fontSize).toBe(pre)

    await panel(page).getByLabel('Line height').selectOption('1.8')
    expect((await style('.post-content > p')).marginBottom).toBe(margin)
    await panel(page).getByLabel(label).selectOption({ label: size })
    expect((await style('.post-content')).fontSize).toBe(size)
    expect(parseFloat((await style('.post-content')).lineHeight)).toBeCloseTo(parseFloat(size) * 1.8, 1)
    expect((await page.locator('.post-content').boundingBox())!.width).toBe(column)
    expect(await style('.post-content pre')).toEqual(code)
    expect(await style('.post-content h2')).toEqual(heading)

    // The other device's size doesn't matter here.
    await panel(page).getByLabel(device === 'a phone' ? 'Size on desktop and tablet' : 'Size on phones').selectOption({ index: 1 })
    expect((await style('.post-content')).fontSize).toBe(size)
    await choose(page, 'Source Serif 4')
    await expect(status(page)).toHaveText('Now reading in Source Serif 4.')
    await choose(page, 'Reading font')

    await press(page, 'Reset to the live blog')
    await expect.poll(() => page.evaluate(() => document.documentElement.getAttributeNames().filter((name) => name !== 'class' && name !== 'lang'))).toEqual([])
    expect(await looks(page)).toEqual(before)
  })
}

test('the choices stay for the next post, without cookies or anything kept after the tab closes', async ({ page, context }) => {
  const { open } = await start(page)
  await choose(page, 'Inter')
  await expect(status(page)).toHaveText('Now reading in Inter.')
  await choose(page, 'Hybrid')
  await open(CODE_POST)
  await page.evaluate(() => document.fonts.ready)
  expect(await drawnWith(page, '.post-content > p')).toMatch(/^Inter/)
  await expect(panel(page).getByRole('radio', { name: 'Hybrid' })).toBeChecked()
  expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('reading-trial')
  expect(await context.cookies()).toEqual([])
  await open('/')
  await expect(page.locator('.trial')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.getAttributeNames())).not.toContain('data-trial-font')
})

test('with the names hidden nothing gives a font away, and showing them changes nothing else', async ({ page }) => {
  const { open } = await start(page)
  await choose(page, 'Inter')
  await press(page, 'Hide the font names')
  await expect(status(page)).toHaveText('Now reading in Option A.')
  const names = new RegExp(FONTS.map(({ name }) => name).join('|'))
  await choose(page, 'Option D')
  await expect(status(page)).toHaveText('Now reading in Option D.')
  await expect(panel(page)).not.toContainText(names)
  const drawn = await drawnWith(page, '.post-content > p')

  await open(CODE_POST)
  await page.evaluate(() => document.fonts.ready)
  await expect(panel(page).getByRole('radio', { name: 'Option D' })).toBeChecked()
  await expect(panel(page)).not.toContainText(names)
  expect(await drawnWith(page, '.post-content > p')).toBe(drawn)

  await press(page, 'Show the font names')
  expect(await drawnWith(page, '.post-content > p')).toBe(drawn)
  const label = (await panel(page).locator('label:has(:checked) [data-font-label]').textContent())!
  expect(label).toMatch(/^Option D: /)
  expect(drawn).toContain(label.replace('Option D: ', ''))
})

test('the line being read stays where it is', async ({ page }) => {
  for (const viewport of [PHONE, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport)
    const { open } = await visit(page, 'trial')
    await open(POST)
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    await page.getByRole('button', { name: 'Compare reading type' }).click()
    const paragraph = page.locator('.post-content > p').nth(30)
    await paragraph.evaluate((element) => scrollTo({ top: element.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }))
    const top = () => paragraph.evaluate((element) => element.getBoundingClientRect().top)
    const before = await top()
    for (const name of ['Atkinson Hyperlegible', 'Source Sans 3', 'Inter']) {
      await choose(page, name)
      await expect(status(page)).toHaveText(`Now reading in ${name}.`)
      await page.waitForTimeout(100)
      expect(Math.abs((await top()) - before), name).toBeLessThan(3)
    }
  }
})

test('the panel works with the keyboard, fits a small phone, and gets out of the way', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  const { open } = await visit(page, 'trial')
  await open(POST)
  const button = page.getByRole('button', { name: 'Compare reading type' })
  // Netlify's toolbar covers the bottom 48px of a preview.
  const bottomOf = async (locator: typeof button) => locator.evaluate((element) => innerHeight - element.getBoundingClientRect().bottom)
  expect(await bottomOf(button)).toBeGreaterThanOrEqual(48)
  await button.focus()
  await page.keyboard.press('Enter')
  expect(await bottomOf(panel(page))).toBeGreaterThanOrEqual(48)
  await expect(panel(page).getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  await expect(status(page)).toHaveText('Now reading in Source Sans 3.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const box = (await panel(page).boundingBox())!
  expect(box.height).toBeLessThan(640 * 0.6)
  for (const control of await panel(page).locator('button, select, .trial-choices label').all()) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()

  await button.click()
  await press(page, 'Hide until I\'m back at the top')
  await page.locator('.post-content h2').nth(2).scrollIntoViewIfNeeded()
  await expect(button).not.toBeInViewport()
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(button).toBeInViewport()
})

test('a font that can\'t be loaded is never passed off as the real one', async ({ page }) => {
  await start(page)
  await page.route(/\.woff2$/, (route) => route.abort())
  await choose(page, 'IBM Plex Sans')
  await expect(status(page)).toHaveText('IBM Plex Sans didn\'t load. The type hasn\'t changed.')
  await expect(panel(page).getByRole('radio', { name: 'Familjen Grotesk' })).toBeChecked()
  expect(await drawnWith(page, '.post-content > p')).toMatch(/^Familjen/)
})
