import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {assertSameCatalogue} from './pricing-catalog.mjs';
const product=process.argv[2];
if(!product)throw Error('Usage: node scripts/refresh-product-docs.mjs <product-checkout>');
const site=process.cwd();
const gitDir=execFileSync('git',['rev-parse','--git-dir'],{encoding:'utf8'}).trim();
if(!gitDir.includes('/worktrees/'))throw Error('Refresh requires an isolated linked website worktree');
const temp=await mkdtemp(join(tmpdir(),'nudgestack-pricing-'));
try{
 const baseline=execFileSync('git',['show','7bc5efd:pricing.html'],{encoding:'utf8'});
 const env={...process.env,NUDGESTACK_ENV:'local',NUDGESTACK_CONFIG_FILE:resolve(product,'config/nudgestack.toml'),NUDGESTACK_LOG_LEVEL:'error',NUDGESTACK_LOG_FORMAT:'json'};
 execFileSync('go',['run','./cmd/nudgestack','pricing-page',temp],{cwd:product,env,stdio:'pipe'});
 await assertSameCatalogue(baseline,await readFile(join(temp,'pricing.html'),'utf8'));
 execFileSync('make',['docs',`SITE_DIR=${site}`],{cwd:product,env,stdio:'inherit'});
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'});
}finally{await rm(temp,{recursive:true,force:true});}
