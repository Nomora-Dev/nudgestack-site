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

The build owns `index.html`, `ai/index.html` and the `assets/` marketing namespace. It does not clear the root or touch generated documentation, legal documents, the demo, pricing or verification files. Tests pin the original publication baseline to commit `7bc5efd`, so changing the site implementation cannot silently bless changes to those resources.

## Current implementation checkpoint

Home and Built for AI are the first production review checkpoint. Product links go to the homepage's detailed capability sections and maintained references. Dedicated product/developer pages and generated-content visual integration follow that review. The site is not automatically published by this feature branch.

Pricing, API/error references, agent guides and skills have their own product-repository generators. Preserve their URLs and source ownership. Current public pricing is intentionally retained; do not run product documentation generation against this checkout without the approved pricing preflight. Temporary product billing test values must never replace the commercial catalogue.

All capability families through P21 belong in the finished marketing site: campaigns/audiences, shared conversations, acquisition, forms, commerce/payments, connected AI, verification/integrations and plans. Explain capabilities directly; put material payment eligibility, permissions and costs where they help a buyer decide. Illustrations are conceptual and labelled.

Publication, production merge and app branding changes are separate approvals. Keep app changes out of this website work.
