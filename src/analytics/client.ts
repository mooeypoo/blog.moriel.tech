import { init, track, type PlausibleRequestPayload } from '@plausible-analytics/tracker'
import { approvedSource, EVENTS, HOST, isAllowed, meaningOf, PROPERTY, type Details, type EventName, type PageKind } from './events'

/** Reading for this long, in a tab that's on screen, and reaching the middle of the article. */
const ENGAGED_SECONDS = 30

export function startCounting(path: string, kind: PageKind) {
  const address = `https://${HOST}${path}`
  const done = new Set<EventName>()

  init({
    domain: PROPERTY,
    autoCapturePageviews: false,
    bindToWindow: false,
    logging: false,
    // The last check: builds the message again from approved parts only. Engagement messages skip this step,
    // but they repeat the address of the page view that passed it.
    transformRequest: ({ n, d, v, p }: PlausibleRequestPayload) => {
      const details = p as Details | undefined
      if (n === 'pageview' ? details : !isAllowed(n, details)) return null
      const clean = { n, u: address, d, v, r: approvedSource(document.referrer) } as PlausibleRequestPayload
      if (details) clean.p = details
      if (n === 'Blog Index Viewed') clean.i = false
      return clean
    },
  })

  function count(name: EventName, details: Details = {}) {
    if (isAllowed(name, details)) track(name, Object.keys(EVENTS[name]).length ? { props: details } : {})
  }

  track('pageview', {})
  if (kind === 'article') watchReading(() => count('Article Engaged'))
  else count('Blog Index Viewed', { page: kind })

  function onClick(event: MouseEvent) {
    if (event.button > 1 || !(event.target instanceof Element)) return
    if (event.target.closest('[data-listen-button]')) {
      if (!done.has('Listen Started')) count('Listen Started')
      done.add('Listen Started')
      return
    }
    const link = event.target.closest('a')
    if (!link) return
    // The same rule as the post page: a plain click plays the video here, and any other click opens YouTube.
    if (link.matches('.video-facade') && event.type === 'click' && !event.metaKey && !event.ctrlKey && !event.shiftKey) return count('Video Started', { place: 'post' })
    const place = link.closest('.site-footer') ? 'footer' : link.closest('.site-header') ? 'menu' : link.closest('.section-nav') ? 'series' : link.closest('.author-note') ? 'author' : 'text'
    const meaning = meaningOf(new URL(link.href), { path, kind }, place)
    if (meaning) count(...meaning)
  }
  document.addEventListener('click', onClick, true)
  document.addEventListener('auxclick', onClick, true)
}

/** Both have to happen, in any order. Time in a hidden tab doesn't count. */
function watchReading(onEngaged: () => void) {
  const article = document.querySelector('.post-content')
  if (!article) return
  let seconds = 0
  let half = false
  const check = () => {
    if (!half || seconds < ENGAGED_SECONDS) return
    clearInterval(clock)
    onEngaged()
  }
  const clock = setInterval(() => {
    if (document.visibilityState !== 'visible') return
    const { top, height } = article.getBoundingClientRect()
    half ||= top + height / 2 < innerHeight
    seconds++
    check()
  }, 1000)
}
