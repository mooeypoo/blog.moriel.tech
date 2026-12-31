// Plain JS so astro.config.mjs (the Markdown plugin) can use it, like youtube.mjs.
import counts from '../data/token-counts.json' with { type: 'json' }

/** @typedef {'o200k_base' | 'cl100k_base'} Tokenizer */

const ENGLISH = counts[0]
// Shown before "Show all": a spread of languages, scripts, and ratios.
const SAMPLE = new Set(['English', 'Spanish', 'Hebrew', 'Hindi', 'Polish', 'Greek', 'Punjabi', 'Amharic'])

/** @param {typeof ENGLISH} entry @param {Tokenizer} tokenizer */
const getRatio = (entry, tokenizer) => entry[tokenizer] / ENGLISH[tokenizer]

// One scale for both tokenizers, so switching shows how much changed.
const MAX_RATIO = Math.max(...counts.flatMap((entry) => [getRatio(entry, 'o200k_base'), getRatio(entry, 'cl100k_base')]))

/** @param {Tokenizer} tokenizer */
function renderRows(tokenizer) {
  return [...counts]
    .sort((a, b) => a[tokenizer] - b[tokenizer])
    .map((entry) => {
      const ratio = getRatio(entry, tokenizer)
      const width = ((ratio / MAX_RATIO) * 100).toFixed(1)
      return `<tr${SAMPLE.has(entry.language) ? '' : ' data-extra hidden'}><th scope="row">${entry.language}</th><td><div class="token-ratio"><span class="token-bar" aria-hidden="true"><span style="width:${width}%"></span></span>${ratio.toFixed(2)}×</div></td><td>${entry[tokenizer].toLocaleString('en-US')}</td></tr>`
    })
    .join('')
}

/**
 * The table and controls the Markdown plugin adds inside <token-comparison>. Both tokenizers are
 * rendered here, so the script (TokenComparison.astro) only shows and hides. Listen reads p, li, and
 * headings: keep them out, or the table's text is read aloud.
 */
export function renderTokenComparison() {
  return `<div class="token-controls"><label>Tokenizer<select autocomplete="off"><option value="o200k_base">o200k_base (newer)</option><option value="cl100k_base">cl100k_base (older)</option></select></label><button type="button" aria-expanded="false">Show all ${counts.length} languages</button></div><table><caption>Same text, different token counts <span class="token-tokenizer" aria-live="polite">(o200k_base)</span></caption><thead><tr><th scope="col">Language</th><th scope="col">Compared with English</th><th scope="col">Tokens</th></tr></thead><tbody data-tokenizer="o200k_base">${renderRows('o200k_base')}</tbody><tbody data-tokenizer="cl100k_base" hidden>${renderRows('cl100k_base')}</tbody></table>`
}
