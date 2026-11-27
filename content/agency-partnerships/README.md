# P2V Journal | Agency Partnerships

Ten public-facing articles about choosing, briefing, and working with an SEO and content partner. Each guide has its own generated editorial illustration. Cover filenames match the article slugs.

From this repository, validate everything locally:

```powershell
node scripts/publish-agency-partnerships.mjs
```

Deploy the ten covers in `public/editorial/agency-partnerships/` through the existing production deployment. Once all ten image URLs are live, publish the CMS batch using its configured environment:

```powershell
node --env-file=.env.local scripts/publish-agency-partnerships.mjs --publish
```

The publisher checks public image responses before inserting new CMS rows. Reruns skip existing published rows with their expected cover. Verify the Journal index and all ten article URLs on p2vlabs.in after the site's cache refreshes.
