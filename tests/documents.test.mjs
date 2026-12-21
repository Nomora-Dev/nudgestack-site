import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=['pricing.html','privacy.html','terms.html','dpa.html','data-deletion.html',...execFileSync('git',['ls-tree','-r','--name-only','7bc5efd','docs/agents'],{encoding:'utf8'}).trim().split('\n').filter(x=>x.endsWith('.html'))];
const main=s=>s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
for(const file of files)test(`${file} shares identity and preserves content`,()=>{const html=readFileSync(file,'utf8');assert.ok(html.includes('document-site'));assert.match(html,/<main\b[^>]*id="main"/);assert.ok(html.includes('rel="canonical"'));assert.equal(main(html),main(execFileSync('git',['show',`7bc5efd:${file}`],{encoding:'utf8'})));if(file==='pricing.html')assert.ok(!html.includes('<script'));});
