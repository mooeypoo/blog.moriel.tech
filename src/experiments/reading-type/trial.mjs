import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

// On in `npm run dev`, in Netlify's pull request previews, and with READING_TYPE=on. Never on the
// live site: without this, a build has nothing of the experiment in it.
export const trialOn =
  process.env.CONTEXT !== 'production' &&
  (process.env.CONTEXT === 'deploy-preview' || process.env.NODE_ENV === 'development' || process.env.READING_TYPE === 'on')

// Leaving the components out of the page isn't enough: Astro would still ship their CSS.
export const trialAlias = {
  find: /^reading-type\/(\w+)\.astro$/,
  replacement: fileURLToPath(new URL('./', import.meta.url)) + (trialOn ? '$1.astro' : 'Nothing.astro'),
}

/** `familjen` is the live font. It isn't loaded again: choosing it removes the override. */
export const LIVE_FONT = 'familjen'
export const FONTS = [
  { id: LIVE_FONT, name: 'Familjen Grotesk' },
  { id: 'source-sans', name: 'Source Sans 3' },
  { id: 'plex', name: 'IBM Plex Sans' },
  // The only one without a variable version.
  { id: 'atkinson', name: 'Atkinson Hyperlegible', weights: [400, 700] },
  { id: 'source-serif', name: 'Source Serif 4', fallback: 'serif' },
  { id: 'inter', name: 'Inter' },
]
export const TRIAL_FONTS = FONTS.filter(({ id }) => id !== LIVE_FONT)

/**
 * The same kind of files as the live text font: downloaded while building and served from this site.
 * A browser fetches one only when it's chosen.
 * @template P
 * @param {P} provider
 */
export const trialFonts = (provider) =>
  TRIAL_FONTS.map(({ id, name, weights = ['400 700'], fallback = 'sans-serif' }) => ({
    provider,
    name,
    cssVariable: /** @type {`--${string}`} */ (`--font-trial-${id}`),
    weights: /** @type {[string | number, ...(string | number)[]]} */ (weights),
    styles: /** @type {['normal', 'italic']} */ (['normal', 'italic']),
    subsets: /** @type {[string, string]} */ (['latin', 'latin-ext']),
    fallbacks: [fallback],
    optimizedFallbacks: false,
  }))

// Runs before the article is painted, so going to another post doesn't show the live type first.
// The panel calls the same function. With nothing chosen, <html> is exactly as on the live site.
export const trialScript = `window.applyReadingTrial=function(s){var r=document.documentElement;['font','headings','desktop','mobile','line'].forEach(function(k){var v=s[k],p='--trial-'+k;if(v){r.setAttribute('data-trial-'+k,v);r.style.setProperty(p,k==='font'?'var(--font-trial-'+v+')':v)}else{r.removeAttribute('data-trial-'+k);r.style.removeProperty(p)}});if(!r.getAttribute('style'))r.removeAttribute('style')};try{applyReadingTrial(JSON.parse(sessionStorage.getItem('reading-trial'))||{})}catch(e){}`

export const trialScriptHash = /** @type {`sha256-${string}`} */ (`sha256-${createHash('sha256').update(trialScript).digest('base64')}`)
