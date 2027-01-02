# Setting up Plausible for the blog

The blog and moriel.tech share one property, so they're set up together: follow [Setting up Plausible](https://github.com/mooeypoo/moriel.tech/blob/main/docs/plausible-setup.md) in moriel.tech's repo.

The blog's part:

1. Save the blog's numbers first ([how](https://github.com/mooeypoo/moriel.tech/blob/main/docs/brand-journeys.md#save-the-blogs-baseline-first)).
2. Rename the property in Plausible from `blog.moriel.tech` to `moriel.tech`. Its history stays. **Never delete it.**
3. Within 72 hours, set `COUNT_VISITS` to `shared` in the blog's Netlify project, and deploy. After 72 hours Plausible rejects the old name.

**To go back:** change the property's domain back to `blog.moriel.tech`, delete `COUNT_VISITS`, and deploy. **To stop counting:** set it to `off` and deploy.
