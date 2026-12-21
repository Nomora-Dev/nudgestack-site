import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
test('Home sells AI WhatsApp marketing and the full platform',()=>{const html=readFileSync('index.html','utf8');for(const term of ['AI WhatsApp marketing platform','WhatsApp Flows','CSV','segments','refunds','verification','Facebook','Instagram'])assert.ok(html.includes(term),`Missing ${term}`)});
test('AI page provides a real assistant setup handoff and canonical',()=>{const html=readFileSync('ai/index.html','utf8');assert.ok(html.includes('https://nudgestack.co.in/docs/agents/'));assert.ok(html.includes('rel="canonical"'));assert.ok(html.includes('protected actions'))});
test('resources outside the approved presentation migration remain byte identical',()=>{for(const file of execFileSync('git',['ls-tree','-r','--name-only','7bc5efd'],{encoding:'utf8'}).trim().split('\n').filter(f=>!['index.html','pricing.html','privacy.html','terms.html','dpa.html','data-deletion.html','styles.css','icon.svg','favicon-32.png','apple-touch-icon.png'].includes(f)&&!/^docs\/agents\/[^/]+\.html$/.test(f))){const old=execFileSync('git',['show',`7bc5efd:${file}`],{maxBuffer:50*1024*1024});assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),createHash('sha256').update(old).digest('hex'),file)}});
