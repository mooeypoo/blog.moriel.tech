import { HOST, type PageKind } from './events'

// Only on the live site, and only on pages that the build marked. Otherwise the rest isn't even downloaded.
const page = document.querySelector<HTMLMetaElement>('meta[name="count-visits"]')
if (page && location.hostname === HOST) {
  import('./client').then(({ startCounting }) => startCounting(page.content, page.dataset.kind as PageKind)).catch(() => undefined)
}
