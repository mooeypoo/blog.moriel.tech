// Which of two ways this build counts visits. Never both. See docs/analytics.md.
//   own     the script this blog has always used, in its own Plausible property
//   shared  one property for moriel.tech and the blog, with only the events listed in events.ts
//   off     nothing
const asked = process.env.COUNT_VISITS
export const countingMode = asked === 'shared' || asked === 'off' ? asked : 'own'
