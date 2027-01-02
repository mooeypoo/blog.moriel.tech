import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import type { BrowserContext, Page } from '@playwright/test'

export const MODES = ['own', 'shared', 'off'] as const
/** `trial` is the temporary reading type experiment: src/experiments/reading-type. */
export type Mode = (typeof MODES)[number] | 'trial'
export const folderOf = (mode: Mode) => `node_modules/.cache/blog-tests/${mode}`
export const LIVE = 'blog.moriel.tech'

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml' }

/** Every page's address, the way Netlify serves it: with a slash at the end. */
export const pagesOf = (mode: Mode) => readdirSync(folderOf(mode), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .map((file) => `/${file.replaceAll('\\', '/').replace(/index\.html$/, '')}`)

export interface Sent { n: string; u: string; d: string; r?: string | null; p?: Record<string, string> }

/** Opens the built blog under its real address, without the internet. Collects what would go to Plausible and elsewhere. */
export async function visit(page: Page, mode: Mode, { host = LIVE, plausible = 'works' } = {}) {
  const sent: Sent[] = []
  const raw: string[] = []
  const elsewhere: string[] = []
  // Plausible ignores automated browsers, unless this is set.
  await page.addInitScript(() => Object.assign(window, { __plausible: true }))
  await page.route(/^https?:/, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.hostname === 'plausible.io' && request.method() === 'POST') {
      raw.push(JSON.stringify(await request.allHeaders()) + request.postData())
      sent.push(request.postDataJSON())
      return plausible === 'works' ? route.fulfill({ status: 202, body: 'ok' }) : route.abort()
    }
    if (url.hostname !== host) {
      elsewhere.push(url.origin + url.pathname)
      return route.fulfill({ status: 200, contentType: request.resourceType() === 'script' ? 'text/javascript' : 'text/html', body: '' })
    }
    let file = join(folderOf(mode), decodeURIComponent(url.pathname))
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    if (!existsSync(file)) return route.fulfill({ status: 404, contentType: 'text/html', body: 'not found' })
    return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) })
  })
  return {
    sent,
    raw,
    elsewhere,
    of: (name: string) => sent.filter(({ n }) => n === name),
    open: (path: string, referer?: string) => page.goto(`https://${host}${path}`, { referer }),
  }
}

/** Notices every attempt to use a cookie: in headers, in scripts, and what's left at the end. An attempt counts even if it failed. */
export async function watchCookies(page: Page, context: BrowserContext) {
  const attempts: string[] = []
  await page.exposeFunction('reportCookie', (how: string) => { attempts.push(how) })
  await page.addInitScript(() => {
    const report = (how: string) => (window as any).reportCookie(`${how} on ${location.host}`)
    const real = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!
    Object.defineProperty(document, 'cookie', {
      get() { report('read'); return real.get!.call(document) },
      set(value) { report('write'); real.set!.call(document, value) },
    })
    const store = (window as any).cookieStore
    for (const name of ['get', 'getAll', 'set', 'delete']) if (store) store[name] = () => { report(`cookieStore.${name}`); return Promise.resolve(null) }
  })
  page.on('response', async (response) => {
    for (const { name } of await response.headersArray().catch(() => [])) if (name.toLowerCase() === 'set-cookie') attempts.push(`set-cookie from ${new URL(response.url()).host}`)
  })
  page.on('request', async (request) => {
    if ((await request.allHeaders().catch((): Record<string, string> => ({}))).cookie) attempts.push(`cookie sent to ${new URL(request.url()).host}`)
  })
  return async () => [...attempts, ...(await context.cookies()).map(({ name }) => `kept: ${name}`)]
}
