import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
const header = await readFile('src/partials/header.html', 'utf8');
const footer = await readFile('src/partials/footer.html', 'utf8');
const structuredData = JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':'https://nudgestack.co.in/#organization',name:'NudgeStack',legalName:'Suraj Kumar Agrawal, trading as Nomora Tech',url:'https://nudgestack.co.in/'},{'@type':'WebSite','@id':'https://nudgestack.co.in/#website',name:'NudgeStack',url:'https://nudgestack.co.in/',publisher:{'@id':'https://nudgestack.co.in/#organization'}}]});
const pages = [
  ['index.html', 'AI WhatsApp Marketing Platform — NudgeStack', 'Run WhatsApp campaigns, manage conversations, collect form responses and help customers buy. Connect AI tools and Facebook and Instagram acquisition.'],
  ['ai/index.html', 'AI Tools for WhatsApp Marketing — NudgeStack', 'Connect supported AI assistants to WhatsApp messages, templates, conversations and campaign actions. Choose access, limits and human review.'],
];
for (const [route, title, description] of pages) {
  const body = await readFile(`src/pages/${route}`, 'utf8');
  const canonical = `https://nudgestack.co.in/${route === 'index.html' ? '' : 'ai/'}`;
  await mkdir(route === 'index.html' ? '.' : 'ai', { recursive: true });
  await writeFile(route, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${canonical}"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/marketing.css"><script type="application/ld+json">${structuredData}</script><script defer src="/assets/navigation.js"></script></head><body class="marketing-site">${header}<main id="main">${body}</main>${footer}</body></html>\n`);
}
await cp('src/assets', 'assets', { recursive: true });
console.log('Built Home and Built for AI; existing published resources preserved.');
