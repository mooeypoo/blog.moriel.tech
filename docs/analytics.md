# Counting visits

The blog counts visits with [Plausible](https://plausible.io), without cookies. This page is about how. Why, and how to read the numbers together with moriel.tech, is in [Brand journeys](https://github.com/mooeypoo/moriel.tech/blob/main/docs/brand-journeys.md).

## Three modes

`COUNT_VISITS` in Netlify's settings decides. It's read when the site is built, by `src/analytics/mode.ts`, so a change needs a new deploy.

| Value | What happens |
|---|---|
| not set | **Today's setup.** Plausible's own script, and the property `blog.moriel.tech` |
| `shared` | The code in `src/analytics/`, and one property with moriel.tech |
| `off` | Nothing is counted |

Never two at once: `tests/privacy.spec.ts` checks every page. The Privacy page describes whichever mode was built, and isn't counted in any of them.

`shared` only works on blog.moriel.tech itself. `off` is the way to stop everything quickly. Don't use `shared` before the property in Plausible is renamed: see [Setting up Plausible](plausible-setup.md).

## What `shared` sends

One message for each page that opens, messages about how long it stayed open and how far down it was scrolled, and these events. Each event can only have the listed values.

| Event | Means | Details |
|---|---|---|
| `Blog Index Viewed` | Opened a page that lists posts | `page`: home, posts, section, tag |
| `Article Engaged` | Had a post on screen for 30 seconds, and got to its middle. Once per visit to a post | |
| `Related Article Clicked` | Went from a post to another one | `place`: series (previous and next), text |
| `Portfolio Link Clicked` | Followed a link to moriel.tech | `to`: home, about, contact, speaking, talks, projects, other. `place`: menu, footer, author (the note at the end of a post), page |
| `Listen Started` | Pressed Listen. Once per post | |
| `Video Started` | Pressed play on a video, and it opened in the post | `place`: post |
| `YouTube Link Clicked` | Followed a link to YouTube | `kind`: video, channel. `place`: menu, footer, author, page |

It never sends anything after `?` or `#` in an address, or the exact page that a visitor came from. Sites that aren't in the list in `src/analytics/events.ts` show as "Direct". That list is also in moriel.tech's `analytics/events.ts`. Keep them the same.

Opening a post is a goal for `/posts/*/` in Plausible, and not an event, because pageview goals are free. Addresses keep the slash at the end, so a post's history isn't split in two.

## What changes when switching to `shared`

- Clicks on links to other sites, like GitHub or LinkedIn, aren't counted any more, except YouTube. The old script did that by itself, and sent the full address.
- Full addresses with everything after `?`, campaign tags and exact referrers aren't sent any more.

## To add an event

Add it to `EVENTS`, send it from `src/analytics/client.ts`, describe it here and on the Privacy page, and add a goal in Plausible. Every event counts towards the bill, so only add one if its answer would change something.

## Checks

`npm test` builds the blog once in each mode and opens it in a browser, without the internet. It checks that only listed things are sent, that a secret word in the address and the referrer never is, that YouTube loads only after pressing play, and that no page tries to use a cookie. It can't see Netlify, Giscus or the real YouTube: do [the live check](https://github.com/mooeypoo/moriel.tech/blob/main/docs/brand-journeys.md#check-the-live-sites) after a release.
