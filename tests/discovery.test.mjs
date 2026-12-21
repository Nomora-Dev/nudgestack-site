import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('sitemap publishes all commercial canonical routes without design/source URLs',()=>{const xml=readFileSync('sitemap.xml','utf8');for(const route of ['','ai/','product/campaigns/','product/conversations/','product/payments/','developers/','pricing.html'])assert.ok(xml.includes(`<loc>https://nudgestack.co.in/${route}</loc>`),route);assert.ok(!/\/src\/|\/demo\/|\/prototype\//.test(xml));const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.equal(new Set(urls).size,urls.length)});
test('robots advertises the sitemap and keeps browser assets crawlable',()=>{const text=readFileSync('robots.txt','utf8');assert.ok(text.includes('Sitemap: https://nudgestack.co.in/sitemap.xml'));assert.ok(!/Disallow:\s*\/assets\//.test(text));assert.ok(!/GPTBot|OAI-SearchBot/.test(text),'no new provider-specific training policy')});
