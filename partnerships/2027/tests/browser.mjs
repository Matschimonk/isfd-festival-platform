import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.ISFD_PLAYWRIGHT_MODULE);
const release=resolve(process.argv[2]),qa=resolve(process.argv[3]);await mkdir(qa,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>errors.push(String(e)));
 const external=[];page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
 const url=pathToFileURL(join(release,'ISFD_2027_Partnership_Studio_V02.html')).href;
 await page.goto(url);await page.locator('.partner-card').first().waitFor();await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('.partner-card').count(),7);
 await page.screenshot({path:join(qa,'overview-desktop.png'),fullPage:true});
 const ids=['peugeot','insurgence','branca','local','hospitality','institutions','media'];
 for(const id of ids){
  await page.goto(url+'#masters/'+id);await page.locator('#section-profile').waitFor();assert.equal(await page.locator('[id^="section-"]').count(),18);
  await page.goto(url+'#presentations/'+id);await page.locator('#slide-stage h1').waitFor();assert.equal(await page.locator('[data-slide]').count(),id==='peugeot'?12:10);
  await page.locator('#next').click();assert.match(await page.locator('#slide-stage').innerText(),/Thirty films/);
  await page.keyboard.press('ArrowRight');assert.match(await page.locator('#slide-stage').innerText(),/subject to cinema confirmation/);
  await page.locator('[data-slide="0"]').click();
  if(id==='peugeot'){
   await page.locator('#language').selectOption('it');assert.match(await page.locator('#slide-stage').innerText(),/Nuove rotte/);
   await page.locator('#language').selectOption('en');
  }
  if(id==='institutions'){
   await page.locator('#institution').selectOption('iic');await page.locator('[data-slide="4"]').click();assert.match(await page.locator('#slide-stage').innerText(),/cultural and educational conversation/);await page.locator('#institution').selectOption('core');
  }
 }
 await page.goto(url+'#media');await page.locator('#media-search').fill('Insurgence');assert(await page.locator('.asset').count()>0);
 await page.locator('#media-search').fill('zzzz-no-such-asset');assert.equal(await page.locator('.asset').count(),0);
 await page.goto(url+'#festival');assert.equal(await page.locator('[id^="module-"]').count(),19);
 await page.goto(url+'#review');await page.locator('input[name="author"]').fill('QA reviewer');await page.locator('textarea').fill('Local test note, not an approval');
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download review note'}).click();const download=await downloadPromise;const review=JSON.parse(await readFile(await download.path(),'utf8'));assert.equal(review.approval,false);assert.equal(review.state,'proposed');
 await page.setViewportSize({width:390,height:844});
 for(const route of ['overview','masters/peugeot','presentations/insurgence','media','handoff','review']){
  await page.goto(url+'#'+route);await page.locator('main h1').first().waitFor();
  const width=await page.evaluate(()=>({body:document.documentElement.scrollWidth,view:innerWidth}));assert(width.body<=width.view+1,route+' horizontal overflow');
  if(route==='overview'||route==='presentations/insurgence')await page.screenshot({path:join(qa,route.replace('/','-')+'-mobile.png'),fullPage:true});
 }
 assert.deepEqual(external,[],'Offline Studio must not request external resources');
 await page.setViewportSize({width:1280,height:720});
 for(const name of ['peugeot-en','peugeot-it','insurgence-en','branca-en','local-en','hospitality-en','institutions-en','media-en']){
  const exported=JSON.parse(await readFile(join(release,'exports',name+'.json'),'utf8'));
  assert(!JSON.stringify(exported).includes('internalAlternatives'));assert(!JSON.stringify(exported).includes('30000'));assert(!JSON.stringify(exported).includes('20000'));
  await page.goto(pathToFileURL(join(release,'exports',name+'.html')).href);await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.slide').count(),exported.slides.length);
  await page.emulateMedia({media:'print'});
  const overflow=await page.locator('.slide').evaluateAll(slides=>slides.map((slide,i)=>{
   const text=slide.querySelector('.slide-content').getBoundingClientRect();const footer=slide.querySelector('footer').getBoundingClientRect();const bounds=slide.getBoundingClientRect();
   return {slide:i+1,textBottom:text.bottom,footerTop:footer.top,right:text.right,pageRight:bounds.right};
  }).filter(x=>x.textBottom>x.footerTop-8||x.right>x.pageRight-8));
  assert.deepEqual(overflow,[],name+' text overflow');
  await page.pdf({path:join(release,'exports',name+'.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});
  for(let i=0;i<exported.slides.length;i++)await page.locator('.slide').nth(i).screenshot({path:join(qa,name+'-'+String(i+1).padStart(2,'0')+'.png')});
  await page.emulateMedia({media:'screen'});
 }
 assert.deepEqual(errors,[],'No browser script errors');console.log('PASS: offline navigation, 7 × 18 MASTER sections, bilingual Peugeot, media search, review-note export, mobile overflow, internal-data isolation, 84 slide renders and eight PDFs');
}finally{await browser.close();}
