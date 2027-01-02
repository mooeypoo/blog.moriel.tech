import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { approvedSource, isAllowed } from '../src/analytics/events'
import { folderOf, MODES, pagesOf, visit, watchCookies } from './site'

/** A word that must never reach Plausible, wherever somebody puts it. */
const SECRET = 'canary-7f3a'
const POST = '/posts/observability-paradox/'
const read = (mode: (typeof MODES)[number], path: string) => readFileSync(`${folderOf(mode)}${path}index.html`, 'utf8')

test('a build counts visits in one way, never two, and the privacy page says which', () => {
  for (const mode of MODES) {
    for (const path of pagesOf(mode)) {
      const html = read(mode, path)
      const counted = path !== '/privacy/'
      expect(html.includes('plausible.io/js/'), `${mode} ${path}`).toBe(mode === 'own' && counted)
      expect(html.includes('name="count-visits"'), `${mode} ${path}`).toBe(mode === 'shared' && counted)
      expect(html, path).toContain('href="/privacy/"')
    }
  }
  expect(read('own', '/privacy/')).toContain('count visits to this blog.')
  expect(read('shared', '/privacy/')).toContain('this blog and moriel.tech together')
  expect(read('off', '/privacy/')).toContain('I don\'t count visits right now.')
})

test('only listed events, details and sources are allowed', () => {
  expect(isAllowed('Related Article Clicked', { place: 'series' })).toBe(true)
  for (const [name, details] of [[SECRET, {}], ['toString', {}], ['Article Engaged', { title: SECRET }], ['Related Article Clicked', { place: SECRET }], ['Related Article Clicked', {}]] as const) {
    expect(isAllowed(name, details as Record<string, string>), name).toBe(false)
  }
  expect(approvedSource(`https://rtl.wtf/play/?x=${SECRET}`)).toBe('https://rtl.wtf/')
  for (const odd of ['', `https://${SECRET}.example/`, 'https://rtl.wtf.evil.example/', 'https://moriel.tech/']) expect(approvedSource(odd), odd).toBeNull()
})

test('shared mode sends nothing from a preview, and off mode nothing at all', async ({ page, context }) => {
  const preview = await visit(page, 'shared', { host: 'deploy-preview-1--blog.netlify.app' })
  await preview.open('/')
  const other = await context.newPage()
  const off = await visit(other, 'off')
  await off.open('/')
  await page.waitForTimeout(1000)
  expect([...preview.sent, ...off.sent]).toEqual([])
  expect([...preview.elsewhere, ...off.elsewhere].filter((url) => url.includes('plausible'))).toEqual([])
})

test('a reader\'s way from a list to a post, to the next, and to moriel.tech', async ({ page, context }) => {
  const { of, open, raw, sent } = await visit(page, 'shared')
  await open(`/?utm_source=${SECRET}#${SECRET}`, `https://www.linkedin.com/in/${SECRET}?x=${SECRET}`)
  await expect.poll(() => of('Blog Index Viewed').map(({ p }) => p)).toEqual([{ page: 'home' }])
  await page.clock.install()
  await open(`${POST}?email=${SECRET}`)
  await expect.poll(() => of('pageview').map(({ u }) => u)).toEqual(['https://blog.moriel.tech/', `https://blog.moriel.tech${POST}`])

  // Half a minute at the top isn't reading, and neither is scrolling past.
  await page.clock.runFor(40_000)
  expect(of('Article Engaged')).toEqual([])
  await page.locator('.post-after').scrollIntoViewIfNeeded()
  await page.clock.runFor(2000)
  await expect.poll(() => of('Article Engaged').length).toBe(1)
  await page.clock.runFor(60_000)
  expect(of('Article Engaged')).toHaveLength(1)

  await page.locator('.section-nav a').first().click()
  await expect.poll(() => of('pageview').length).toBe(3)
  expect(of('Related Article Clicked').map(({ p }) => p)).toEqual([{ place: 'series' }])
  await page.locator('.site-header').getByRole('link', { name: 'Contact' }).first().click()
  await expect.poll(() => of('Portfolio Link Clicked').map(({ p }) => p)).toEqual([{ to: 'contact', place: 'menu' }])

  expect(sent.every(({ d, u }) => d === 'moriel.tech' && /^https:\/\/blog\.moriel\.tech\/(posts\/[\w-]+\/)?$/.test(u))).toBe(true)
  expect(of('pageview')[0].r).toBe('https://linkedin.com/')
  expect(raw.join('\n')).not.toContain(SECRET)
  expect(raw.join('\n')).not.toMatch(/"cookie"/i)
  expect(await context.cookies()).toEqual([])
})

test('scrolling to the end right away isn\'t reading', async ({ page }) => {
  const { of, open } = await visit(page, 'shared')
  await page.clock.install()
  await open(POST)
  await page.locator('.post-after').scrollIntoViewIfNeeded()
  await page.clock.runFor(25_000)
  expect(of('Article Engaged')).toEqual([])
  await page.clock.runFor(8000)
  await expect.poll(() => of('Article Engaged').length).toBe(1)
})

test('YouTube loads only after pressing play, and leaving for YouTube is counted apart', async ({ page, context }) => {
  const { elsewhere, of, open } = await visit(page, 'shared')
  await open(POST)
  const youtube = () => elsewhere.filter((url) => /youtu|ytimg|google/.test(url))
  await page.locator('.video-facade').scrollIntoViewIfNeeded()
  await expect(page.locator('.video-notice')).toContainText('Pressing play connects your browser to YouTube.')
  expect(youtube()).toEqual([])
  await page.locator('.video-facade').click()
  await expect.poll(youtube).toEqual([expect.stringMatching(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/)])
  await expect(page.locator('.video-embed iframe')).toHaveAttribute('title', /.+/)
  expect(of('Video Started').map(({ p }) => p)).toEqual([{ place: 'post' }])
  expect(of('YouTube Link Clicked')).toEqual([])
  await page.reload()
  const facade = page.locator('.video-facade')
  const footer = page.locator('.site-footer').getByRole('link', { name: 'YouTube' })
  for (const link of [facade, footer]) {
    const [tab] = await Promise.all([context.waitForEvent('page'), link.click({ modifiers: ['ControlOrMeta'] })])
    await tab.close()
  }
  await expect.poll(() => of('YouTube Link Clicked').map(({ p }) => p)).toEqual([{ kind: 'video', place: 'page' }, { kind: 'channel', place: 'footer' }])
  expect(of('Video Started')).toHaveLength(1)
})

test('the note about the author is at the end of every post, and only there, and its links are counted apart', async ({ page, context }) => {
  const { of, open } = await visit(page, 'shared')
  for (const path of pagesOf('shared')) expect(read('shared', path).includes('class="author-note"'), path).toBe(/^\/posts\/./.test(path))
  await open('/posts/junior-dev-collapse/')
  const note = page.getByRole('complementary', { name: 'Hi, I\'m Moriel.' })
  for (const name of ['Watch on YouTube', 'Invite me to speak', 'More about me']) {
    const [tab] = await Promise.all([context.waitForEvent('page'), note.getByRole('link', { name }).click()])
    await tab.close()
  }
  await expect.poll(() => of('YouTube Link Clicked').map(({ p }) => p)).toEqual([{ kind: 'channel', place: 'author' }])
  await expect.poll(() => of('Portfolio Link Clicked').map(({ p }) => p)).toEqual([{ to: 'speaking', place: 'author' }, { to: 'about', place: 'author' }])
  // A post with a video has these links on its cover already.
  await open(POST)
  await expect(note.getByRole('link')).toHaveText([/^Invite me to speak/, /^More about me/])
})

test('pressing Listen is counted once', async ({ page }) => {
  const { of, open } = await visit(page, 'shared')
  await open(POST)
  const listen = page.locator('[data-listen-button]')
  // Without the internet there's no audio, so the page hides the button.
  await listen.evaluate((button) => { button.hidden = false })
  await listen.click()
  await listen.click()
  await expect.poll(() => of('Listen Started').length).toBe(1)
  await page.waitForTimeout(300)
  expect(of('Listen Started')).toHaveLength(1)
})

test('the blog works the same when Plausible is blocked', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', ({ message }) => errors.push(message))
  const { open } = await visit(page, 'shared', { plausible: 'blocked' })
  await open(POST)
  await page.locator('.section-nav a').first().click()
  await expect(page.locator('h1')).toBeVisible()
  expect(errors).toEqual([])
})

for (const mode of ['own', 'shared'] as const) {
  test(`no page of the blog tries to use a cookie (${mode})`, async ({ page, context }) => {
    test.slow()
    const { open } = await visit(page, mode)
    const found = await watchCookies(page, context)
    for (const path of [...pagesOf(mode), '/no-such-page']) await open(path)
    await page.waitForTimeout(500)
    expect(await found()).toEqual([])
  })
}

// Without this, a check that notices nothing would look like a blog that does nothing.
test('the cookie check notices cookies, even ones that are deleted right away', async ({ page, context }) => {
  const server = createServer((_, response) => response
    .writeHead(200, { 'content-type': 'text/html', 'set-cookie': ['a=1', 'a=; Max-Age=0'] })
    .end('<script>document.cookie="b=1";document.cookie="b=;max-age=0";cookieStore.set("c","1")</script>'))
  await new Promise<void>((done) => server.listen(0, done))
  const found = await watchCookies(page, context)
  const { port } = server.address() as { port: number }
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' })
  await expect.poll(async () => (await found()).sort()).toEqual([
    `cookieStore.set on localhost:${port}`, `set-cookie from localhost:${port}`, `set-cookie from localhost:${port}`, `write on localhost:${port}`, `write on localhost:${port}`,
  ])
  server.close()
})

test('the privacy page works by keyboard and on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  const { open } = await visit(page, 'own')
  await open('/')
  const link = page.locator('.site-footer').getByRole('link', { name: 'Privacy' })
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toHaveText('What this blog knows about you')
  await page.reload()
  await expect(page.locator('h1')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
