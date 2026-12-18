# Pip website audit

The homepage widget posts to /api/audit in the Next.js project. Use Node 22 or newer. No database migration is required. Keep credentials out of public environment variables and Git.

## Enable report delivery

1. Open Zoho Mail Admin Console → Transactional Emails → Get Started if available for the organization. Confirm account eligibility, available credits and cost before enabling. Select p2vlabs.in. Keep existing inbox MX records unchanged.
2. Verify the additional records shown by Zoho CPaaS. Associate the verified domain with a dedicated transactional email agent. Create a send token for that agent. This integration does not use the Zoho inbox password.
3. Add the following server-side values in the Vercel project for the Next.js site. Redeploy after setting them.

| Variable | Value |
| --- | --- |
| ZOHO_AUDIT_TOKEN | Zoho CPaaS agent API key |
| ZOHO_AUDIT_REGION | Domain suffix of the assigned Zoho data center, e.g. in for India or com for US |
| AUDIT_SIGNING_SECRET | Independent random secret. Generate locally with the command below. |

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Apply a shared deployment rate limit to POST /api/audit before exposing the public endpoint. The built-in counters only cover a warm instance and reset on cold starts. Use provider sending limits and monitor bounces. If abuse becomes an issue add a server-verified challenge or recipient verification.
5. Test with a public domain you manage and your own recipient address. Confirm receipt, sender, reply path and delivery logs. Removing the token and redeploying disables the email form. Reports and downloads remain available.

## Scope

The crawler reads public HTTPS HTML over IPv4. It starts at the root, follows same-site redirects between the domain and its www variant, checks robots rules and samples four additional eligible homepage links. It prefers commercial, pricing, proof and FAQ pages. The request budget is 14 including redirects and sitemap discovery. Each response is limited to 1.5 MB. Per-request timeout is 5 seconds with a 22.5 second network budget.

Pass counts reflect individual checks across the sample. Keyword matching is English-oriented. An intentional noindex, blocked bot or missing FAQ can be appropriate. Pages rendered only in a browser, non-UTF-8 text, bot challenges and redirects can limit results. Structured data checks parse JSON-LD syntax and look for types. They do not validate all schema properties. No Google index data, actual AI citations, analytics, or field performance data is retrieved.

Reports stay in the browser until a visitor requests a copy. The delivery route verifies a short-lived signature and sends findings to Zoho. It omits arbitrary page titles, descriptions and raw directive values from the email. No automatic lead capture or mailing list enrollment. Review hosting and provider log retention separately.

## Tests

Run `node --test scripts/pip.test.mjs` and `npm run build`. Tests use controlled responses and mock the delivery provider. No external email is sent.
