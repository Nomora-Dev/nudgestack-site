import { readFile, writeFile, mkdir, cp, readdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { restyleDocuments } from './restyle-documents.mjs';

const header = await readFile('src/partials/header.html', 'utf8');
const footer = await readFile('src/partials/footer.html', 'utf8');
const origin = 'https://nudgestack.co.in/';
const structuredData = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': origin + '#organization', name: 'NudgeStack', legalName: 'Suraj Kumar Agrawal, trading as Nomora Tech', url: origin },
    { '@type': 'WebSite', '@id': origin + '#website', name: 'NudgeStack', url: origin, publisher: { '@id': origin + '#organization' } },
  ],
});
const pages = [
  ['index.html', 'AI WhatsApp Marketing Platform — NudgeStack', 'Run WhatsApp campaigns, manage conversations, collect form responses and help customers buy. Connect AI tools and Facebook and Instagram acquisition.'],
  ['ai/index.html', 'AI Tools for WhatsApp Marketing — NudgeStack', 'Connect supported AI assistants to WhatsApp messages, templates, conversations and campaign actions. Choose access, limits and human review.'],
  ['product/campaigns/index.html', 'WhatsApp Campaigns, Audiences and Follow-up — NudgeStack', 'Build audiences, personalise WhatsApp campaigns, schedule messages and understand delivery, engagement and customer outcomes.'],
  ['product/conversations/index.html', 'Shared WhatsApp Inbox and Forms — NudgeStack', 'Handle customer enquiries together with a shared WhatsApp inbox, team handovers, quick replies, automation and forms.'],
  ['product/payments/index.html', 'WhatsApp Commerce and Payments in India — NudgeStack', 'Connect catalogs, carts and orders to WhatsApp conversations. Eligible Indian businesses can request payment through their own gateway.'],
  ['developers/index.html', 'WhatsApp API, Node SDK, Webhooks and AI Integrations — NudgeStack', 'Connect WhatsApp messaging, campaigns, verification, forms, commerce and AI tools to your business systems with the API, SDK and webhooks.'],
];
for (const [route, title, description] of pages) {
  const body = await readFile(`src/pages/${route}`, 'utf8');
  const canonical = origin + route.replace(/index\.html$/, '');
  const productStyles = route.startsWith('product/') || route.startsWith('developers/')
    ? '<link rel="stylesheet" href="/assets/product.css">' : '';
  await mkdir(dirname(route), { recursive: true });
  await writeFile(route, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${canonical}"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/marketing.css">${productStyles}<script type="application/ld+json">${structuredData}</script><script defer src="/assets/navigation.js"></script></head><body class="marketing-site">${header}<main id="main">${body}</main>${footer}</body></html>\n`);
}
await cp('src/assets', 'assets', { recursive: true });
await restyleDocuments();
const agentPages = (await readdir('docs/agents')).filter(name => name.endsWith('.html')).sort()
  .map(name => 'docs/agents/' + (name === 'index.html' ? '' : name));
const routes = [...pages.map(([route]) => route.replace(/index\.html$/, '')), 'pricing.html',
  'privacy.html', 'terms.html', 'dpa.html', 'data-deletion.html', 'api/', 'errors/', ...agentPages];
await writeFile('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.map(route => `  <url><loc>${origin}${route}</loc></url>`).join('\n') + '\n</urlset>\n');
await writeFile('robots.txt', 'User-agent: *\nDisallow: /src/\nDisallow: /scripts/\nDisallow: /tests/\nDisallow: /.github/\n\nSitemap: ' + origin + 'sitemap.xml\n');
console.log('Built six authored marketing pages, assets and discovery files.');
