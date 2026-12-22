import {chromium} from 'playwright';
export async function assertSameCatalogue(baseline,candidate){
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  async function model(html){await page.setContent(html,{waitUntil:'domcontentloaded'});return page.evaluate(()=>{const tables=document.querySelectorAll('table');if(tables.length!==1)throw Error('Expected one pricing table');const table=tables[0];const headings=[...table.querySelectorAll('thead th')].map(x=>x.textContent.trim());if(headings.join('|')!=='|Free|Growth|Scale|Custom')throw Error('Ambiguous pricing table');const rows=[...table.querySelectorAll('tbody tr')].map(tr=>[...tr.children].map(x=>x.textContent.replace(/\s+/g,' ').trim().replace(/,/g,'')));if(rows.map(row=>row[0]).join('|')!=='Monthly|Annual|Billable messages|WhatsApp numbers|Team members|File storage|Chats and files kept')throw Error('Incomplete pricing table');const tax=document.querySelector('main').textContent.match(/Prices exclude\s+(\d+)\s*%\s*GST/);if(!tax||!table.textContent.includes('₹'))throw Error('Missing currency or GST');return {headings,rows,tax:tax[1],currency:'INR',contact:table.querySelector('a')?.href};});}
  const a=await model(baseline),b=await model(candidate);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Published pricing catalogue mismatch; destination not modified');
 }finally{await browser.close();}
}
