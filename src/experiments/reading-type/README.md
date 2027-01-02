# Reading type experiment

Temporary. Compares six fonts for the text of posts, on the real posts. It exists in `npm run dev`, in pull request previews, and in builds with `READING_TYPE=on`. The live site gets nothing of it: `trial.mjs` decides, and `tests/reading-type.spec.ts` checks.

- `trial.mjs`: the switch, the list of fonts, and the script that applies saved choices before the first paint
- `TrialHead.astro`, `TrialPanel.astro`: the fonts, the panel, and the CSS it turns on
- `Nothing.astro`: takes their place on the live site

Choices are kept in `sessionStorage` until the tab closes. The Privacy page doesn't mention it because the live site never does this.

## Fonts

Downloaded from Google Fonts while building and served from this site, like the blog's other fonts. All are under the [SIL Open Font License 1.1](https://openfontlicense.org), and each file has its copyright and a link to the license inside.

| Font | Copyright |
|---|---|
| Familjen Grotesk | 2021 The Familjen Grotesk Project Authors |
| Source Sans 3 | 2023 Adobe, with Reserved Font Name "Source" |
| IBM Plex Sans | 2019 IBM Corp. |
| Atkinson Hyperlegible | 2020 Braille Institute of America, Inc. |
| Source Serif 4 | 2014–2021 Adobe, with Reserved Font Name "Source" |
| Inter | 2016 The Inter Project Authors |

## Removing it

Delete this folder and `tests/reading-type.spec.ts`. Then remove the lines with `trial` in `astro.config.mjs`, `src/pages/posts/[slug].astro`, `tests/build.ts` and `tests/site.ts`.
