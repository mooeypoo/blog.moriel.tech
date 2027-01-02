# Blog Roadmap

The living plan for blog.moriel.tech. Update the checkboxes as work merges, and record new decisions in the **Decisions** section so later conversations don't reopen them.

**Rule for every PR: once merged, it's production-ready.** Each big feature ships as one PR (with as many commits as it needs). It's checked on the Netlify deploy preview and merged only when the live site would be complete and consistent: no half-built pages, no broken links, no nav entries that lead nowhere.

---

## Decisions

| # | Decision | Why |
|---|---|---|
| D1 | Stay on static Astro + Netlify. No WordPress. | Security (nothing on the server to attack), performance, upgrades can be previewed before going live. Every planned feature can be built at build time. Revisit only for memberships or selling directly, and then look at Ghost first. |
| D2 | Keep Giscus for comments. | No infrastructure, and moderation through GitHub. Revisit (Hyvor Talk / Remark42) if needing a GitHub account, or not being able to approve comments first, becomes a real problem. |
| D3 | **Sections** are the curated categories: at most one per post, each with a hand-written landing page. **Tags** stay as cross-cutting topics. | Sections are a post's "home"; tags describe what it's about. |
| D4 | "Physics of Software" becomes a section and stops being a tag. | Avoids two near-identical pages (`/tags/…` and `/physics-of-software/`). |
| D5 | Post URLs don't depend on the section: `/posts/<slug>`. | Moving a post to another section never breaks links or comments. |
| D6 | Giscus threads are keyed to the post slug (`mapping="specific"`, strict matching), not the URL path. | Comments survive URL and layout changes. Done now, while there are no comments to lose. |
| D7 | All posts appear in `/posts` and the main RSS, whatever their section. Sections also get their own RSS. | Sections are categories, not separate audiences. |
| D8 | The order of posts within a section lives in frontmatter (`order`), never in the URL. Posts are sorted by `order`, and posts without one follow by date. `order` never changes the post's displayed `date`. | Reordering chapters must not change URLs, and an episode's blog post can be published long after the episode (or out of sequence) and still land in episode order. See [Ordering](#ordering-and-previousnext). |
| D9 | Sections with no published posts don't appear in the nav, but their landing page still builds (a "coming soon" state). | Lets the book page exist before the first post. |
| D10 | Physics of Software landing page lists posts only (no list of episodes pulled from YouTube). | Keep it simple; revisit later. |
| D11 | Landing pages are top-level (`/physics-of-software/`), protected by a build check against reserved route names. | Shortest URLs for YouTube descriptions and the book. The build check makes a clash impossible. See [URL options](#url-options). |
| D12 | Post URLs carry no date. Dated filenames are fine; the date prefix is stripped from the slug. The already-published dated URLs get 301 redirects. | Uniqueness is enforced by a build check instead, and evergreen posts don't look dated. |
| D13 | The CSP allows inline `style` attributes (`style-src-attr 'unsafe-inline'`); `<style>` elements and all scripts stay hash-locked. | Shiki colors code blocks with style attributes. Style attributes can't run script, and only Moriel writes content, so this is negligible risk versus losing syntax highlighting or maintaining a Prism theme. |
| D14 | Read-aloud is free and phased: browser speech first, then Kokoro-generated audio for flagship posts, optionally Moriel's own recordings. No paid text-to-speech service. | Browser speech costs nothing and ships quickly; pre-generated audio gives every reader the same good voice once there's a storage plan. See [Listen (read aloud)](#listen-read-aloud). |
| D15 | Videos: frontmatter `video:` adds header buttons and a default top embed; a bare YouTube URL on its own line embeds in place (and replaces the top embed for the same video); `videoEmbed: false` skips the embed. Thumbnails are downloaded at build time. | Placement stays in plain Markdown, which still reads as a link anywhere else. No request reaches YouTube until a reader clicks play. |
| D16 | Header nav links open in the same tab, including About and Contact on moriel.tech; the new-tab rule applies to links in content and the footer. | The nav moves between Moriel's own sites; opening a new tab there would feel like leaving rather than navigating. |
| D17 | Generated audio is deployed by GitHub Actions to this repo's GitHub Pages site (`mooeypoo.github.io/blog.moriel.tech`), never committed to git, and tied to a hash of each post's spoken text; it's regenerated automatically after merge when that text or the voice changes. | No second repo, deploy key, or DNS; no binaries in git history; free; stale audio can never play over an edited post. |
| D18 | Every post gets audio by default; `listen: false` opts out. | Generation is cheap and automatic, so opting in per post would only be something to forget. |
| D19 | Every page's social preview (`og:image`) is a generated branded card: title, section and episode, and site name, on the page's cover color, beside its picture when it has one. Feeds and structured data keep the original photos. | A consistent, readable preview in every feed; the photos stay where full images are expected. |
| D20 | Listen is secondary to the text: a small button beside the date and reading time starts it, and the full controls appear only while listening, in a bar at the bottom of the screen. | The dedicated player between the header and the article read as if audio were the main way to take in the post. Readers know this pattern from news sites and Medium, and the article starts right after the header. |
| D21 | The home page shows every section as a card, including sections without posts ("Coming soon", with their RSS feed); the nav still hides those (D9). The latest post is featured automatically, with no `featured` field until one is needed. | Sections are the blog's most distinctive content, and a coming-soon card lets the book build an audience before its first chapter. Featuring the latest post needs no upkeep. |
| D22 | Article text is 21px (19px on phones, both set in rem) in a column of 65 to 70 characters. Pictures and videos stay within that column. | At 16px the text ran to about 105 characters a line on desktop; WCAG 1.4.8 (AAA) recommends at most 80. |
| D23 | Redesign direction, the **soft cover**: posts and section pages open on a soft color (pink for Engineering at Speed, blue for The Physics of Software, lilac for everything else), with the article on a quiet page and a list of its headings beside it. Type is Anybody and Familjen Grotesk, as on moriel.tech. | Recognizable as Moriel's, but easy on the eyes: the reading comes first. moriel.tech stays louder and doesn't change. |
| D24 | On a post's cover, buttons look like what they do. What acts on the page (Listen, In this post) is plain text with an icon, by the date. The links to YouTube (Watch on YouTube, Subscribe) are a pair in a strip under the picture. | As four matching pills they were hard to tell apart, most of all on phones. |
| D25 | Visits are counted without cookies, in one of three modes set in Netlify: today's script, one property shared with moriel.tech, or off. Today's script stays until Moriel switches. | moriel.tech and the blog are one presence: the question is whether readers find the talks and the invitation to speak. See [analytics.md](analytics.md). |
| D26 | Every post ends with a small note about Moriel, after previous and next: who wrote it, the YouTube channel, the invitation to speak, and About. Posts with a video leave out its YouTube link, because their cover has two. | Many readers land on a post from search and never see the home page. It stays quieter than the article and the series links. |
| D27 | The text of posts is in Source Sans 3. Headings, and everything around the article, stay in Anybody and Familjen Grotesk. | Familjen's unusual letters suit short text, but were less comfortable in long posts. Moriel chose from six fonts on real posts (PR 68). Source Sans 3 takes the same room as Familjen, goes well with the headings, and is a small download. |

## Open questions

- [x] Physics of Software playlist URL for the section's "Watch on YouTube" link (`src/content/sections/physics-of-software.md`).

---

## PR plan

Ordered by urgency. PR 1 comes first because the comment mapping only stays free to change until the first comment arrives.

### PR 1: Stable post identity (slugs, comments, redirects)

- [x] Decide on dates in slugs (D12).
- [x] Generate the post ID with the glob loader's `generateId` (drop the `YYYY-MM[-DD]-` filename prefix), allow an optional `slug` frontmatter override, and add 301 redirects in `public/_redirects` for the two published dated URLs.
- [x] Build fails on duplicate slugs.
- [x] Stop tracking the generated `.astro/` folder; replace the leftover Nuxt `.gitignore` with one for Astro.
- [x] Import `z` from `astro/zod` (the `astro:content` export is deprecated and removed in Astro 7).
- [x] Giscus: `data-mapping="specific"`, `data-term` = post slug (overridable with an optional `commentsId` frontmatter field, so a renamed post keeps its thread), `data-strict="1"`. Strict matters: with fuzzy matching, `intro` could pick up the `dddnd-intro` thread.
- [x] Delete any empty discussions already auto-created in `mooeypoo/blog.moriel.tech-discussion` (as of 2026-10-05: #2, `posts/genai-localization-experiment-intro/`, empty).
- [x] Preview: old URLs redirect, each post loads its own (empty) thread, and posting a test comment creates a discussion titled with the slug (then delete it).

### PR 2: Upgrade to Astro 7

Before the image and sections work, so neither is built against APIs that are about to change.

- [x] Upgrade `astro` 6 → 7 and `@astrojs/vue` 6 → 7 together (`@astrojs/vue` 7 requires Astro 7); bump `@astrojs/sitemap`.
- [x] Work through the official Astro 7 upgrade guide for breaking changes that affect this site. What applied: Markdown now runs through Sätteri (the rehype link plugin was ported to a Sätteri hast plugin), and `compressHTML` defaults to JSX-style whitespace stripping (set back to `true`). Sätteri renders `--` as an en dash rather than an em dash, so prefer a literal `—` or `---` in posts.
- [x] `z` already comes from `astro/zod` (done in PR 1), since `astro:content`'s `z` is removed in 7.
- [x] Bump `engines.node`, `.nvmrc`, `netlify.toml` and CI if Astro 7 needs a newer Node. (Not needed: Astro 7 requires Node ≥ 22.12.0, which is what we pin.)
- [x] Markdown links: only external links open in a new tab, marked with an icon plus screen-reader text; links within the blog stay in the same tab.
- [x] Approve esbuild's install script (npm `allowScripts`).
- [x] Preview: compare every page type against production (home, `/posts`, pagination, tags, a post with images, RSS, `latest-posts.json`, sitemap, theme toggle, comments).

### PR 3: Image performance

- [x] Post hero: stop using the raw source PNG as a CSS background (currently 4.6–7.3 MB). Now a `<picture>` with AVIF (WebP fallback), loaded eagerly at high priority.
- [x] OG/Twitter image: a resized JPEG (max 1200px wide) instead of the source PNG, also used in JSON-LD, RSS `media:content` and `latest-posts.json`. Not cropped to 1200×630: some preview images are panoramic (e.g. 807×344) and would need upscaling.
- [x] Inline Markdown images: `srcset` via `image.layout: 'constrained'`, with `sizes` matching the 800px article column. Post images in `public/` moved to `src/assets` so they're optimized.
- [x] Self-host fonts with Astro's Fonts API (same families and weights, upright only).
- [x] Measure page weight and LCP before and after (headless Chrome, throttled to 150 ms RTT / 1.6 Mbps): Junior Developer Collapse 8.0 MB → 0.4 MB, LCP 39 s → 1.7 s on mobile.
- [x] Preview: hero, inline images and fonts look the same as production; share a post URL in a social preview tool to check the card image.

### PR 4: Security baseline

- [x] Security headers in `netlify.toml`: `frame-ancestors` (header-only CSP directive), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. HSTS is already sent by Netlify.
- [x] CSP via Astro's built-in `security.csp`: a per-page `<meta>` with hashes for Astro's inline scripts and styles. Third-party allowances: Plausible (script, connect), Giscus (script, style, frame), YouTube (frame; switches to nocookie in PR 7), `data:` images (external-link icon). See D13 for style attributes.
- [x] Dependabot for npm and GitHub Actions, weekly, with a 7-day cooldown on new releases (security updates aren't delayed). Actions bumped to v7 and pinned to commit SHAs.
- [x] CI uses `npm ci`, reads the Node version from `.nvmrc`, and runs with read-only repository permissions.
- [x] `npm audit fix` (all findings were build/dev tooling; nothing ships to readers). Build output unchanged.
- [x] No CSP violations in headless Chrome on home, `/posts`, pagination, tags, posts with comments and the YouTube embed, a code block, and RSS, with the theme toggled. Injected inline and unlisted-origin scripts are blocked.
- [x] Preview: same check on the Netlify deploy preview (Netlify's own preview toolbar may log violations there; production doesn't load it), and confirm the headers with `curl -I`.
- [x] **From now on, every PR that adds a third-party origin updates the CSP** (`security.csp` in `astro.config.mjs`).

### PR 5: Sections and landing pages

- [x] Decide on the URL scheme (D11).
- [x] `sections` content collection: one Markdown file per section with `title`, `description`, `links[]`, `itemLabel` (e.g. "Episode" or "Chapter"), `unordered: include | exclude` (default `include`), and the intro as the body. (`hero` deferred; see Later.)
- [x] Posts: optional `section: reference('sections')` and optional `order` (positive integer).
- [x] Landing page: intro, links, the section's posts in sequence order, then (for `unordered: exclude` sections) the remaining posts by date under **Updates**.
- [x] Previous/next navigation within a section (see [Ordering](#ordering-and-previousnext)).
- [x] Section label on post cards and post headers, linking to the landing page. (List cards extracted into `PostListCard.astro` first.)
- [x] Per-section RSS at `/<section>/rss.xml`; the main RSS gains a `<category>` for the section.
- [x] Nav lists only sections with at least one published post. Sections with no posts render a "coming soon" landing page.
- [x] Build fails on: a section slug that clashes with a reserved route, a duplicate `order` within a section, or a section that doesn't exist (handled by `reference()`).
- [x] Migration: Physics of Software post gets `section: physics-of-software`, the tag is removed, and a 301 redirect goes from `/tags/Physics%20of%20Software` to the landing page.
- [x] Moriel: add more tags to the Conservation of Complexity post if wanted (only `Architecture` is left), and set its `order` to its episode number.
- [x] Engineering at Speed section file (ships as "coming soon", out of the nav until it has a post).
- [x] Moriel: review both section intros (drafted by Claude).
- [x] Moriel: replace the Physics of Software YouTube link with the playlist URL (tracked in Open questions).
- [x] Preview: both landing pages, prev/next links on the Physics of Software post, nav, RSS feeds, and the redirected tag URL.

### PR 6: Reading time

- [x] Calculate the word count at build time and show "N min read" on post cards and post headers (230 words per minute, just below Brysbaert's 2019 meta-analysis average of 238 for non-fiction; plus Medium's image allowance of 12s for the first image down to 3s; link targets and HTML tags aren't counted).

### PR 7: YouTube integration

See [Video embeds](#video-embeds) for how placement works (D15).

- [x] Post frontmatter `video:` (a YouTube URL or ID) adds "Watch on YouTube" and "Subscribe" buttons to the post header and embeds the video at the top of the post body.
- [x] `videoEmbed: false` keeps the buttons but skips the embed (default `true`).
- [x] A bare YouTube URL on its own line in the Markdown becomes a player in place. If it's the frontmatter video, the top embed is dropped.
- [x] Click-to-load player: a thumbnail and play button until clicked, then the `youtube-nocookie.com` player. Works as a plain link without JavaScript.
- [x] Thumbnails downloaded at build time and served from this site (no YouTube request before clicking).
- [x] Replace the raw `<iframe>` in `genai-localization-experiment-intro.md`.
- [x] `VideoObject` JSON-LD on posts with `video`.
- [x] YouTube channel link in the footer.
- [x] Update the CSP: `youtube-nocookie.com` replaces `youtube.com` in `frame-src`.
- [x] Preview: play both videos (Conservation at the top, localization in the body); check mobile tap-to-play.

### PR 8: Performance polish

- [x] Long-lived caching for `/_astro/*` (hashed filenames): `Cache-Control: public, max-age=31536000, immutable`. Netlify otherwise revalidates every asset on every visit.
- [x] Post card images: AVIF with WebP fallback, and `sizes` matching the measured rendered widths (the home page loaded ~0.5 MB of card images on mobile).
- [x] Measure before/after bytes on the home page and `/posts` (same method as PR 3): card images 493 → 238 KB on mobile, 292 → 107 KB on desktop.
- [x] Preview: `curl -I` on a `/_astro/` file shows the immutable `Cache-Control` (confirmed on the live site); cards look unchanged.

### PR 9: Listen, phase 1 (browser speech)

See [Listen (read aloud)](#listen-read-aloud) (D14).

- [x] **Listen** button in the post header; hidden where `speechSynthesis` isn't available.
- [x] Reads the title, then the article body one element at a time (paragraphs, headings, list items, quotes), splitting long paragraphs by sentence. Skips code blocks, video players, and screen-reader-only text.
- [x] Pause cancels and remembers the current element; resume restarts it (native pause is unreliable on Android). Stop resets. Speech stops when leaving the page.
- [x] Highlights the element being read and scrolls only when it leaves the screen.
- [x] No CSP change (nothing new is loaded).
- [x] Tested with a scripted speech engine on four posts: order, 220-character limit, skipped players, pause/resume, stop, finishing.
- [ ] Preview: listen on real devices (Chrome desktop, Safari on iPhone, Chrome on Android), including pause and resume.

### PR 10: Consistent links

- [x] Footer: RSS opens in the same tab (it's this blog); social links keep a new tab and get the external-link icon and screen-reader text.
- [x] Header nav stays same-tab, including About and Contact on moriel.tech (D16).
- [x] Raw HTML `<a>` tags in posts: enable Sätteri's `rawHtml` parsing so the link plugin sees them, if the build output stays otherwise identical; if not, document "use Markdown links in posts" under Conventions instead. (Identical: enabled.)
- [ ] Preview: footer links (RSS same tab, social links new tab with icon).

### PR 11: Listen v2

Phase 1 sounded poor on Android: curly quotes and apostrophes made the voice pause mid-sentence ("they’d “gotten" stopped at "they’d"), and 220-character pieces broke the rhythm.

- [x] Normalize text before speaking (the page keeps its typography): curly apostrophes → `'`, quotation marks removed, dashes → commas, common abbreviations expanded.
- [x] Speak whole paragraphs. Desktop Chrome's ~15 s cutoff is handled with its keep-alive workaround instead of splitting.
- [x] Pick the best installed voice automatically (prefers "Natural", "Enhanced", "Premium", "Google" voices).
- [x] Dedicated player between the header and the article: large play/pause, "Listen to this post" with estimated listening time, paragraph progress, previous/next paragraph, speed (0.75×–1.5×) and voice pickers remembered between visits.
- [x] While a session is active (playing or paused) and the player has scrolled away, a compact version sticks to the bottom of the screen; stopped or finished, it stays in place.
- [x] Player built around a source (browser speech now), so PR 12 can plug in audio files.
- [x] Remove the header Listen button.
- [x] Tested with a scripted speech engine: normalized text (no curly characters reach the engine), whole paragraphs (43 instead of 88 pieces on Conservation), voice ranking, previous/next, pause/resume, speed and voice remembered, floating only while active and scrolled away.
- [ ] Preview: listen on Android (the quote pause), iPhone, and desktop Chrome (a paragraph longer than 15 seconds keeps going).

### PR 12: Listen, phase 2 (Kokoro audio)

See [docs/AUDIO.md](AUDIO.md) (D17, D18).

- [x] Decide storage: this repo's GitHub Pages, deployed by Actions (D17). Pages source set to GitHub Actions.
- [x] Voice: Kokoro `af_heart`.
- [x] Shared spoken-text extraction and fingerprint (SHA-256) in `src/lib/listen-text.ts`, used by the player and the generator.
- [x] Generator (`tools/listen-audio`, its own dependencies so Netlify builds don't install them): reads the built pages, generates per paragraph with Kokoro (model revision pinned), encodes mono MP3 in Node (no ffmpeg), writes `<slug>-<hash>.mp3` and `manifest.json` (hash, voice, duration, paragraph start times). Skips posts whose hash and voice already match; drops posts that no longer exist or opted out.
- [x] **Listen audio** workflow: on push to `main` and by hand (optionally forcing posts or `all`); downloads the published audio, generates what's missing, deploys to Pages. Pinned actions, read-only repo access, Pages write only in the deploy job.
- [x] Player: an audio-file source when the manifest's hash matches the page; seeking, background play, lock-screen controls (Media Session); paragraph highlight and prev/next follow the audio. Browser speech stays the fallback.
- [x] `listen: false` frontmatter opts a post out (no player, no audio).
- [x] CSP: `media-src` and `connect-src` allow `https://mooeypoo.github.io/blog.moriel.tech/`.
- [x] Tested locally: Conservation generated (12.9 min of audio, 4.6 MB); in headless Chrome with the Pages URL served from that output, the player picks the audio, seeks, skips by paragraph with the highlight following, resumes in place, sets lock-screen metadata, falls back to browser speech when the hash is stale or the file fails, and has no CSP violations. Generator `--plan`, carry-over, and removal checked against a local stand-in for Pages.
- [x] Per-paragraph regeneration: paragraphs are stored as segments named by what they sound like, and each post's MP3 is its segments joined (valid MP3 frames, no re-encoding), so an edit regenerates only the changed paragraphs. Tested: one edited paragraph regenerated 1 of 4 in 3 s; Chrome plays the joined file to the end with the exact manifest duration; carry-over from a published site is byte-identical.
- [x] After merge: the first workflow run generated all five posts (375 paragraphs, 80 minutes of audio) in about 40 minutes; audio plays on the live site.
- [x] `docs/FRONTMATTER.md`: every post and section field.

### PR 13: Audio heads-up and agent docs

- [x] PR check summary: which posts will get audio generated or regenerated after merge, with a time estimate (the build check runs the generator's `--plan` against the published audio).
- [x] Resumable runs: generated paragraphs are saved to the Actions cache even when a run fails or times out; progress is logged per post. Timeout raised to 350 minutes (the first full run turned out to take about 40 minutes).
- [x] `AGENTS.md` (and `CLAUDE.md` pointing to it): repo conventions, the frontmatter reference, and the audio pipeline, so AI agents know what to keep in sync.

### PR 14: Social preview cards

Generated at build time (Satori renders the layout, `sharp` rasterizes), 1200×630 (D19).

- [x] A branded card for every post: section and episode, title, and site name over the post's hero image (darkened); posts without an image get the same card on a branded background.
- [x] Matching cards for the home page, `/posts`, tag pages, and section pages.
- [x] `og:image` / `twitter:image` use the card; RSS, JSON-LD, and `latest-posts.json` keep the post's photo.
- [x] Fonts from `@fontsource` (Satori can't read WOFF2); dependencies pinned and `npm audit` clean; WOFF is unwrapped to TrueType with `zlib` because Satori's WOFF path needs a vulnerable `fflate`.
- [ ] Preview: paste a post URL into a social preview tool (e.g. opengraph.xyz) and check the card.

### PR 15: Section hero images

- [x] `hero` on section files (an image in `src/assets`), rendered like the post hero; sections without one keep the plain header.
- [x] Share the hero rendering between post and section pages (`HeroImage.astro` + `src/styles/hero.css`); post headers render pixel-identically.
- [x] Fixed along the way: the full-width hero (100vw) caused a sideways scroll on systems with visible scrollbars, on posts too; links over a hero are white for contrast.
- [x] Section social cards use the hero image when present.
- [x] Document `hero` in `docs/FRONTMATTER.md`.
- [ ] Moriel: add hero images for The Physics of Software and Engineering at Speed.

### PR 16: Quieter Listen player

- [x] A "Listen ~N min" pill next to the date and reading time replaces the player between the header and the article (D20); it switches to Pause and Resume while listening.
- [x] The bottom bar appears only while listening (playing or paused): play/pause, progress and seeking, previous/next, speed, stop. The voice picker shows only for the browser voice, and not on narrow screens; on phones the progress bar sits above the buttons.
- [x] Stopping returns focus to the pill; the page gets bottom padding while the bar is up.
- [x] Tested in headless Chrome with the production build: pill on hero headers (light and dark, desktop and mobile), generated audio starts from the beginning, speed changes and is remembered, the bar fits at 320px, stop hides the bar, no console or CSP errors.
- [ ] Preview: listen on a phone and on desktop; check that the pill is noticeable without competing with the title.

### PR 17: No theme flash

- [x] A tiny inline script at the top of `<head>` (`src/lib/theme-init.mjs`) sets the saved or OS theme before the first paint; previously it waited for the header to hydrate, so light-mode readers saw dark first on every page load.
- [x] CSP: the script's hash is computed from the same string in `astro.config.mjs` (Astro doesn't hash `is:inline` scripts), so editing it can't silently break it.
- [x] The toggle icon follows the theme class in CSS, so it's right before hydration too; `color-scheme` makes scrollbars and form controls match the theme.
- [x] Toggling in one tab updates other open tabs (and their Giscus comments).
- [x] Tested in headless Chrome with the production build: saved light, saved dark, and no choice with OS light and dark all have the right background and icon on the first frame (post, `/posts`, `/tags`); tabs stay in sync; no console or CSP errors.
- [ ] Preview: choose light mode and click between pages on desktop and a phone; no dark flash.

### PR 18: Compact post lists

- [x] Theme tokens `--divider`, `--tint`, and `--tint-strong` replace hard-coded translucent white, which was invisible in light mode (card borders, tag cards, inline code, image frames, dividers).
- [x] `PostRow` / `PostList`: compact rows (16:9 thumbnail, square beside the title on phones; section label; date, reading time, video marker; description clamped to three lines). The title link covers the row, so there's one click target and one tab stop; no "Read more".
- [x] `/posts`: every post on one page, grouped by year, with browse links (sections and the eight most-used tags) above. Pagination dropped (there was never a second page); `/posts/page/*` redirects to `/posts`.
- [x] Tag pages: the same list, a post count, and the browse links with the current tag highlighted.
- [x] Section pages: the sequence with a large episode or chapter number beside each row.
- [x] Tested in headless Chrome with the production build: `/posts`, a tag page, and a section page in light and dark at desktop and phone widths; row and section-label clicks go to the right place; no console or CSP errors.
- [ ] Preview: `/posts`, a tag page, and The Physics of Software on a phone and on desktop, in both themes.

### PR 19: Front page

- [x] A short personal intro (with YouTube, RSS, and About links) replaces the large site title, which repeated the header.
- [x] The latest post is featured in a large card: image beside the text on desktop, stacked on phones.
- [x] **Series**: a card per section (D21), with its hero image when it has one, description, post count, "Start with Episode 1", and its links; sections without posts say "Coming soon" and link to their RSS feed.
- [x] **Recent writing**: the next five posts in the compact list from PR 18, then **Topics**: every tag with its post count.
- [x] Tested in headless Chrome with the production build: light and dark at desktop and phone widths, a section with and without a hero image, no console or CSP errors.
- [ ] Moriel: review the intro text (drafted by Claude).
- [ ] Preview: the home page on a phone and on desktop, in both themes.

### PR 20: Easier reading

The first step of the redesign (D23), in the current colors and fonts.

- [x] Article text is larger and its lines shorter (D22): about 65 characters a line on desktop instead of about 105.
- [x] Lists start 24px in instead of 72px, a fifth of a phone's text column.
- [x] Clearer heading levels, with more space above a heading than below it; an h4 no longer looks like bold text.
- [x] Real italics (Roboto) instead of slanted upright letters.
- [x] Slimmer frames around post images, so they stay large in the narrower column; `sizes` matches the new column.
- [x] Buttons, chips, and menu and footer links are at least 44px tall to the touch. In the post header only the touch area grows, so the article starts where it did.
- [x] The light theme's link blue is deeper (4.4:1 → 5.5:1), and labels that faded below 4.5:1 are readable.
- [x] Tested in headless Chrome with the production build: every page type in light and dark at 1440px and 390px, and in dark at 320px; axe finds no WCAG AA problems, no sideways scroll, no console or CSP errors, and every post's spoken text still matches its published audio.
- [ ] Preview: read a post on a phone and on desktop, in both themes; start Listen.

### PR 21: New type and colors

The second step of the redesign (D23). Layouts stay the same until the covers (PR 22).

- [x] Anybody for page titles and main headings, Familjen Grotesk for everything else, Inconsolata for code. Self-hosted, as before.
- [x] Fallback fonts sized by hand to match, because the ones Astro generates for these two fonts are far off. Text shouldn't jump while the fonts load.
- [x] Plum and lilac palette in both themes, with separate colors for softer text, control borders, and keyboard focus, instead of opacity.
- [x] Titles in lists use the text color; color is kept for links.
- [x] The menu button shows up to 1080px wide, where the full menu used to wrap onto more lines.
- [x] Tested in headless Chrome with the production build, the same way as PR 20.
- [ ] Preview: look at the home page and a post on a phone and on desktop, in both themes; start Listen; check the comments.

### PR 22: Covers

- [x] Posts and section pages open on a full-width cover: pink for Engineering at Speed, blue for The Physics of Software, lilac for posts outside a section. The site header takes the same color.
- [x] Each section sets its color with `color` in its frontmatter (lilac by default); documented in FRONTMATTER.md.
- [x] The post's picture sits beside the title, uncovered, instead of behind a dark panel.
- [x] Tags move from the header to the end of the article, so the article starts sooner.
- [x] Previous and next posts are blocks in the section's color.
- [x] Tested in headless Chrome with the production build, the same way as PR 20.
- [ ] Preview: a post from each section and one outside, on a phone and on desktop, in both themes; start Listen.

### PR 23: List of headings

- [x] On wide screens (1180px and up), the post's main headings stay beside the article and mark the section being read.
- [x] Below that, an "In this post" button on the cover opens the same list. It closes on a choice, a click elsewhere, or Escape.
- [x] Shown on posts with at least two main headings, and kept outside `.post-content`, so Listen doesn't read it and no audio is regenerated.
- [x] Jumps scroll smoothly only for readers who haven't asked for reduced motion.
- [x] Tested in headless Chrome with the production build, the same way as PR 20, plus the list itself by mouse and keyboard.
- [ ] Preview: jump to a heading on a phone and on desktop.

### PR 24: Home, posts, and tag pages

- [x] The lilac cover on the home page, `/posts`, `/tags`, and each tag's page. Same sections and addresses as before.
- [x] Home: each series is a full-width block in its own color.
- [x] In lists, a small square in the section's color sits beside its name.
- [x] `/tags` shows tags as buttons with their number of posts, the most used first, as on the home page.
- [x] Tested in headless Chrome with the production build, the same way as PR 20.
- [ ] Preview: these pages on a phone and on desktop, in both themes.

### PR 25: Social cards

The last step of the redesign (D23).

- [x] Social cards use the cover colors and the new fonts, with the picture beside the title instead of darkened behind it.
- [x] Anybody is a little wider here than on the site: the card renderer needs a WOFF file, and those come in the normal width only.
- [x] Cards for every post and each kind of page checked by eye.
- [ ] After merging, check one post's card in a link preview. Networks keep the old image for a while.

### PR 26: Quieter post header

- [x] Listen and In this post are plain icon buttons; Watch on YouTube and Subscribe sit in a strip under the picture (D24).
- [x] Tested in headless Chrome with the production build: 320px to 1280px wide, light and dark, the open list, Listen playing, keyboard focus.
- [ ] Preview: a post with a video and one without, on a phone and on desktop.
- [ ] Moriel, later: decide whether Listen needs more emphasis, or whether Listen and In this post should move closer to the article.

### PR 27: Privacy page, and counting visits together with moriel.tech

- [x] `/privacy`, linked in the footer. It describes how this build counts visits.
- [x] A note under each video: pressing play connects to YouTube.
- [x] Shared counting with moriel.tech, off until `COUNT_VISITS` is `shared` in Netlify (D25). Merging changes nothing about today's statistics.
- [x] The first browser tests (`npm test`, also in CI): cookies, privacy and statistics in all three modes.
- [x] `npm run build` renders all posts again each time. Astro kept old HTML when only a Markdown plugin changed.
- [x] The spoken text didn't change, so no audio is generated again (`npm run audio -- --plan`).
- [ ] Preview: the Privacy page and a post with a video, on a phone and on desktop, in both themes.
- [ ] Moriel: read the Privacy page.
- [ ] Moriel, after upgrading Plausible: [switch to shared](plausible-setup.md).

### Later (not yet split into PRs)

- [ ] **Newsletter (parked 2026-10-05; revisit later).** Options considered: Buttondown (small, privacy-friendly, Markdown, can email new posts from the RSS feed; small free tier) or Kit/ConvertKit (generous free tier, heavier tracking); not Substack (owns the audience) or Mailchimp (heavy, tracking). Open choices: an on-site form (needs a CSP `form-action` change) or a link to the provider's page, and placement (end of posts, the Engineering at Speed page, the footer).
- [ ] Real titles for in-body video players: the Markdown plugin is synchronous, so players placed in the body are labeled "Play video" instead of the video title (the top embed and JSON-LD use the real title).
- [ ] Pagefind static search.
- [ ] MDX for interactive Physics of Software diagrams.
- [ ] Book home page (`layout: book` on the section).
- [ ] Listen: "read from here", starting from a chosen paragraph (a play icon on hover).
- [ ] Listen, phase 3 (optional): Moriel's own recordings for selected posts, in the same player; possibly a podcast feed.
- [ ] Re-evaluate comments (D2) if the audience outgrows Giscus.
- [ ] Section page lists episodes that don't have posts yet (D10).

---

## Design notes

### URL options

**Decided: option A (D11).** Kept for context.

Posts stay at `/posts/<slug>` whatever we choose here (D5). The only question is where landing pages live.

| Option | Landing page | Pros | Cons |
|---|---|---|---|
| **A. Top level** | `/physics-of-software/` | Shortest and easiest to share; reads like a destination | Shares a namespace with `/posts`, `/tags` and `/rss.xml`, so it needs the reserved-name build check |
| **B. `/series/`** | `/series/physics-of-software/` | No clashes; fits both a video series and a book | A future section that isn't a "series" would be mislabeled |
| **C. `/topics/` or `/sections/`** | `/sections/engineering-at-speed/` | No clashes; neutral | "Topics" blurs with tags; "sections" sounds like site jargon |

Top-level URLs were chosen because the landing pages are what gets linked from YouTube descriptions and the book, so short URLs pay off. The build check makes a clash impossible rather than just unlikely.

**Dates in slugs (D12):** they solved a problem that isn't really there (slug uniqueness is enforced with a build check), and they make evergreen posts look dated. Dated *filenames* stay allowed for sorting in the editor, but the date is stripped from the URL. The two published dated posts get 301 redirects. This happens in PR 1, before any comments exist.

### Ordering and previous/next

`order` is post metadata (D8), never part of the URL. The landing page and the prev/next links compute the sequence from it at build time.

```yaml
# Physics of Software post, published today about an episode from months ago
section: physics-of-software
order: 4          # the episode number
```

**One rule for every section:** posts with `order` come first, sorted by `order`, and posts without `order` follow, sorted by date. This means:

- An episode post can be published at any time and in any sequence; `order: 4` puts it at episode 4 no matter when it was published.
- `order` only controls position within the section. The post's frontmatter `date` stays the date shown on the post and the date used everywhere else (`/posts`, tags, RSS). A post written today about an old episode shows today's date and appears as new in the feed, while sitting at its episode number on the landing page.
- `order` is the displayed number ("Episode 4", "Chapter 3"), so it should match the real episode or chapter number. Prev/next skips gaps: if only episodes 2 and 5 have posts, "Next" from 2 goes to 5. Inserting a chapter means renumbering the chapters after it, which is safe because URLs don't change.
- Posts without `order` get no number label. In Physics of Software they're a fallback: they still join the sequence, after the numbered episodes.
- **`unordered: exclude`** (set on the book section) keeps posts without `order` out of the sequence entirely. Announcements and behind-the-scenes posts show under **Updates** on the landing page and have no prev/next, so they never interrupt chapter-to-chapter reading.
- The build fails on a duplicate `order` within a section.
- **Posts without a section:** no prev/next.
- Drafts never appear in the sequence, so prev/next never links to an unpublished page.

### Section file example

```yaml
# src/content/sections/physics-of-software.md
---
title: The Physics of Software
description: Real physics, and what it says about your codebase.
itemLabel: Episode
# unordered: exclude   # used by the book section; the default is include
links:
  - { label: Watch the series, href: https://www.youtube.com/playlist?list=… }
  - { label: Subscribe, href: https://www.youtube.com/@MorielTech }
---
Intro text, in Markdown…
```

---

### Video embeds

```yaml
video: jA82t0UIvhM     # YouTube URL or ID: header buttons + embed
videoEmbed: true       # false: buttons only, no embed
```

- **Default:** the video embeds at the top of the post body.
- **Placed:** paste the YouTube URL on its own line where the video should go. It becomes a player there; if it's the frontmatter video, the top embed is dropped. Works for any video, with or without frontmatter, and a post can embed several.
- **Inline links** (`[text](youtube-url)`) stay links. URLs inside code blocks are ignored.
- **Player:** a thumbnail (downloaded at build time, served from this site) with a play button. Clicking loads `youtube-nocookie.com`, which sets no YouTube cookies until playback. Without JavaScript the thumbnail is a link to YouTube.
- **JSON-LD:** posts with `video` get a `VideoObject` (title from YouTube's oEmbed at build time). It has no `uploadDate`, which Google needs for video rich results; add a `videoDate` field later if that matters.

### Listen (read aloud)

Three free options, used in phases (D14). None needs a paid service.

| Phase | Approach | Pros | Cons |
|---|---|---|---|
| 1 | **Browser speech** (Web Speech API): a "Listen" button hands the article text to the reader's browser | Free, no server or files, no CSP change, small PR | Voice quality depends on the device: good on Safari (Mac/iOS), very good on Edge, decent on Chrome, robotic on Linux and some Android. Edge and Chrome's best voices are cloud voices, so Microsoft or Google receive the text. |
| 2 | **Pre-generated audio** with an open-source model: Kokoro (Apache 2.0) for quality, Piper (MIT) as a lighter fallback | Same good voice for every reader; seeking and speed controls; can feed a podcast | A manual step at publish time (run locally, not in the Netlify build: too slow and heavy); ~5 MB per 10-minute post, so MP3s need storage outside git |
| 3 | **Moriel's own recordings** | Best experience; ties the blog to the YouTube channel | Recording time per post |

**Phase 1 notes:**
- Chrome stops long utterances after about 15 seconds, so feed the text one paragraph at a time; this also makes highlighting the current paragraph straightforward.
- Pause/resume is unreliable on some Android browsers; test there.
- Read only the article body (skip code blocks and image captions, or announce them), and hide the button where speech synthesis isn't available.

**Phase 2 notes:**
- Check Kokoro's state before building; this space changes quickly.
- Decide storage before the first file: e.g. a separate bucket or release assets, not the repo. Any new origin must be added to the CSP (`media-src`).
- Avoid `edge-tts`: it uses Microsoft Edge's voices without an official license.

---

## Conventions

### Code comments

Be concise. Comments explain *why* (the key reasoning); the code shows *how*. No comment is better than a pointless one, because pointless comments bury the information that matters.

### Commits and PRs

- One feature per PR; commits within it are logical steps, each with a message that explains the reason for the change.
- Every PR: CI build passes, the Netlify deploy preview is checked against the PR's checklist, no URL breaks without a redirect, and this roadmap's checkboxes are updated in the same PR.
