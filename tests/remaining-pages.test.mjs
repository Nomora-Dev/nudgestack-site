import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const families=[
 ['product/campaigns/index.html',['CSV','segments','frequency','follow-up','attribution']],
 ['product/conversations/index.html',['handover','notes','forms','QR','quick replies']],
 ['product/payments/index.html',['catalog','orders','India','refund','gateway']],
 ['developers/index.html',['verification','webhooks','SDK','conversion','idempoten']],
];
for(const [file,terms] of families)test(`${file} explains its complete capability families`,()=>{const html=readFileSync(file,'utf8');assert.match(html,/<h1\b/);assert.match(html,/rel="canonical"/);for(const term of terms)assert.ok(html.toLowerCase().includes(term.toLowerCase()),`${file} missing ${term}`);});
