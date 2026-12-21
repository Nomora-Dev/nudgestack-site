import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {assertSameCatalogue} from '../scripts/pricing-catalog.mjs';
const published=execFileSync('git',['show','7bc5efd:pricing.html'],{encoding:'utf8'});
test('identical published catalogue passes',async()=>assert.equal(await assertSameCatalogue(published,published),undefined));
test('changed prices fail before generation',async()=>await assert.rejects(assertSameCatalogue(published,published.replace('₹1,999','₹2')),/catalogue mismatch/));
test('missing pricing table fails closed',async()=>await assert.rejects(assertSameCatalogue(published,'<p>No prices</p>'),/pricing table/));
