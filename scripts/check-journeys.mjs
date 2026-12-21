import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const origin=process.env.WEBSITE_PREVIEW_ORIGIN||'http://127.0.0.1:4318';
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({reducedMotion:'reduce'});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 for(const route of ['/','/ai/']){
  assert.equal((await page.goto(origin+route,{waitUntil:'networkidle'})).status(),200);
  assert.equal(await page.locator('h1').count(),1);
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:1000});await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${route} overflow ${width}`);
   if(width===390||width===1440){await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const issues=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(issues,[],`${route} accessibility ${width}: ${JSON.stringify(issues)}`)}
  }
  for(const href of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.href))){const url=new URL(href);if(url.origin===origin){assert.equal((await page.request.get(url.origin+url.pathname)).status(),200,href);if(url.hash){const target=await browser.newPage();await target.goto(href);assert.ok(await target.evaluate(id=>!!document.getElementById(id),url.hash.slice(1)),href);await target.close()}}}
 }
 await page.goto(origin+'/');
 await page.setViewportSize({width:1440,height:1000});
 const product=page.locator('nav details.product-menu summary');
 await product.focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('nav details.product-menu').getAttribute('open'),'');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('nav details.product-menu').getAttribute('open'),null);
 const campaignLink=page.getByRole('link',{name:'Explore campaigns',exact:true});
 assert.ok(await campaignLink.evaluate(node=>!document.getElementById(new URL(node.href).hash.slice(1)).contains(node)),'Explore must lead beyond its own summary');
 await campaignLink.click();assert.equal(new URL(page.url()).hash,'#campaigns');
 await page.setViewportSize({width:390,height:844});await page.getByText('Menu',{exact:true}).click();await page.getByRole('navigation').getByRole('link',{name:'Built for AI',exact:true}).filter({visible:true}).click();assert.equal(new URL(page.url()).pathname,'/ai/');
 assert.equal(await page.getByRole('link',{name:'See supported assistants and setup',exact:true}).getAttribute('href'),'https://nudgestack.co.in/docs/agents/');
 for(const a of await page.getByRole('link',{name:'Start free',exact:true}).all())assert.equal(await a.getAttribute('href'),'https://app.nudgestack.co.in/sign-up');
 assert.deepEqual(errors,[]);console.log('PASS: two production pages, five widths, four accessibility scans, internal links/fragments, mobile AI journey and signup/setup handoffs.');
} finally {await browser.close()}
