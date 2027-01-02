// The alias in trial.mjs, for type checks.
declare module 'reading-type/*.astro' {
  const component: (props: Record<string, never>) => unknown
  export default component
}
