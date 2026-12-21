# NudgeStack website

Static website for NudgeStack, an AI WhatsApp marketing platform. Published output stays at the repository root for the existing GitHub Pages setup.

## Authoring and local checks

Use Node 24. Source pages live in `src/pages`, shared navigation/footer in `src/partials`, and marketing assets in `src/assets`. Edit sources and run the build; do not edit their generated root HTML/assets separately.

```sh
npm ci
npm run build
npm run check:site
python3 -m http.server 4318 --bind 127.0.0.1
```

In another terminal:

```sh
npm run check:journeys
```

Set `WEBSITE_PREVIEW_ORIGIN` when using a different local port. Install the browser once with `npx playwright install chromium` if it is unavailable. Build-only CI installs it automatically; CI has no website deployment permissions.

The build owns six authored marketing routes (Home, Built for AI, Campaigns, Conversations/forms, Commerce/payments and Developers), `assets/`, `sitemap.xml` and `robots.txt`. It also reapplies shared header/footer and canonical URLs to the existing Pricing, legal and agent HTML documents. Their inner main content is preserved byte for byte against baseline `7bc5efd`. `styles.css` and the root favicons provide the matching document identity. API/error references, generated Markdown/skills, demo and verification resources retain their original bytes and URLs.

## Generated documents and pricing

Pricing and agent HTML have corresponding Go templates in the product repository (`internal/modules/billing/pricingpage.go` and `internal/agentdocs/html.go`). Keep both owners in sync when changing navigation. Pricing remains script free, with monthly and annual amounts always in HTML.

Refresh only from an isolated website worktree:

```sh
npm run refresh:docs -- /absolute/path/to/product-checkout
```

The guard first renders pricing with the product checkout's real configuration into temporary output, then compares the full commercial catalogue with the trusted published baseline. A mismatch stops before destination writes. Only a match permits `make docs` and the site build. Current temporary billing test prices intentionally fail this preflight; retain the published catalogue until normal prices are restored independently. Never bypass the guard by running `make docs` against a shared checkout: it overwrites references and removes `docs/skills` before regeneration.

## Review status

All seven commercial pages are implemented, including published Pricing, with shared document branding and crawl discovery. This feature branch is for local review and is not automatically published. No analytics provider/account has been selected; do not interpret local journey checks as delivered analytics events.

All capability families through P21 belong in the finished marketing site: campaigns/audiences, shared conversations, acquisition, forms, commerce/payments, connected AI, verification/integrations and plans. Explain capabilities directly; put material payment eligibility, permissions and costs where they help a buyer decide. Illustrations are conceptual and labelled.

Publication, production merge and app branding changes are separate approvals. Keep app changes out of this website work.
