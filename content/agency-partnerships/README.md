# P2V Journal | Agency Partnerships

Ten public-facing articles about choosing, briefing, and working with an SEO and content partner. Nine guides share a series cover; the remote video guide has its own cover. Both are generated editorial illustrations.

From this repository, validate everything locally:

```powershell
node scripts/publish-agency-partnerships.mjs
```

Deploy the two covers in `public/editorial/agency-partnerships/` through the existing production deployment. Once both image URLs are live, publish the CMS batch using its configured environment:

```powershell
node --env-file=.env.local scripts/publish-agency-partnerships.mjs --publish
```

The publisher checks public image responses before inserting new CMS rows. Reruns skip existing published rows with their expected cover. Verify the Journal index and all ten article URLs on p2vlabs.in after the site's cache refreshes.
