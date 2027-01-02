// Everything that may be counted in shared mode, and how it's cleaned. Nothing else can leave the page.

/** Plausible's name for moriel.tech and the blog together. */
export const PROPERTY = 'moriel.tech'
export const HOST = 'blog.moriel.tech'

/** Every event, and the only values that each detail may have. */
export const EVENTS = {
  'Blog Index Viewed': { page: ['home', 'posts', 'section', 'tag'] },
  'Article Engaged': {},
  'Related Article Clicked': { place: ['series', 'text'] },
  'Portfolio Link Clicked': { to: ['home', 'about', 'contact', 'speaking', 'talks', 'projects', 'other'], place: ['menu', 'footer', 'author', 'page'] },
  'Listen Started': {},
  'Video Started': { place: ['post'] },
  'YouTube Link Clicked': { kind: ['video', 'channel'], place: ['menu', 'footer', 'author', 'page'] },
} as const satisfies Record<string, Record<string, readonly string[]>>

export type EventName = keyof typeof EVENTS
export type Details = Record<string, string>

/** True only for an event in the list, with exactly its details and only their listed values. */
export function isAllowed(name: string, details: Details = {}) {
  if (!Object.hasOwn(EVENTS, name)) return false
  const allowed: Record<string, readonly string[]> = EVENTS[name as EventName]
  const keys = Object.keys(details)
  return keys.length === Object.keys(allowed).length && keys.every((key) => Object.hasOwn(allowed, key) && allowed[key].includes(details[key]))
}

// The same list as in moriel.tech's repo, analytics/events.ts. Keep them in step.
const SOURCES = [
  'dddnd.app', 'rtl.wtf', 'ltr.wtf', 'github.com', 'youtube.com', 'linkedin.com', 'bsky.app', 'notacult.social',
  'mastodon.social', 'x.com', 't.co', 'facebook.com', 'instagram.com', 'reddit.com', 'news.ycombinator.com', 'lobste.rs', 'dev.to',
  'google.com', 'bing.com', 'duckduckgo.com', 'ecosia.org', 'kagi.com', 'chatgpt.com', 'claude.ai', 'perplexity.ai',
]
/** Where a visit came from: one of the well-known sites above, without the exact page. Anything else isn't reported. */
export function approvedSource(referrer: string) {
  let host: string
  try {
    host = new URL(referrer).hostname.replace(/^(www|m|l|lm|out|old)\./, '')
  } catch {
    return null
  }
  if (/^google\.(com?\.)?[a-z]{2}$/.test(host)) host = 'google.com'
  return SOURCES.includes(host) ? `https://${host}/` : null
}

export type PageKind = 'article' | 'home' | 'posts' | 'section' | 'tag'
/** What kind of page an address is. Decided when the site is built, so only real pages have one. */
export function pageKind(path: string): PageKind {
  if (path === '/') return 'home'
  if (path === '/posts/') return 'posts'
  if (path.startsWith('/posts/')) return 'article'
  return path.startsWith('/tags/') ? 'tag' : 'section'
}

/** Whether a link leads to YouTube, and to what. A playlist counts as the channel. moriel.tech has the same function. */
export function youtubeKind(link: URL) {
  if (!/^((www|m)\.)?(youtube\.com|youtu\.be)$/.test(link.hostname)) return
  return link.hostname === 'youtu.be' || /^\/(watch$|live\/|shorts\/)/.test(link.pathname) ? 'video' : 'channel'
}

/** What a click on a link means, or nothing. */
export function meaningOf(link: URL, from: { path: string; kind: PageKind }, place: 'menu' | 'footer' | 'author' | 'series' | 'text'): [EventName, Details] | undefined {
  const part = place === 'menu' || place === 'footer' || place === 'author' ? place : 'page'
  const youtube = youtubeKind(link)
  if (youtube) return ['YouTube Link Clicked', { kind: youtube, place: part }]
  if (link.hostname === 'moriel.tech') {
    const top = link.pathname.split('/')[1]
    const to = top === '' ? 'home' : ['about', 'contact', 'speaking', 'talks', 'projects'].includes(top) ? top : 'other'
    return ['Portfolio Link Clicked', { to, place: part }]
  }
  if (link.hostname !== HOST || from.kind !== 'article' || place === 'menu' || place === 'footer') return
  const path = link.pathname.replace(/\/?$/, '/')
  if (/^\/posts\/./.test(path) && path !== from.path) return ['Related Article Clicked', { place }]
}
