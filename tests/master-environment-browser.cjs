const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
try {for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true,hasTouch:width===390,isMobile:width===390});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.FALAJ_URL||'http://127.0.0.1:8000/master-environment.html');
 const tab=name=>page.locator('[data-tab='+name+']'),next=()=>page.locator('#next').click();
 const source=page.locator('.source-page a'),link=async fragment=>assert.ok((await source.getAttribute('href')).endsWith(fragment));
 await tab('slides').click();await next();await next();await link('#page=16');
 await next();await next();await link('#page=17');
 assert.match(await page.locator('.teaching-slide').textContent(),/Original audio 1\.1 not supplied/);
 await page.locator('[data-reveal]').first().click();assert.equal(await page.locator('[data-reveal]').first().getAttribute('aria-expanded'),'true');
 while(!await page.locator('.teaching-slide').getByText('Original audio 1.2 not supplied.',{exact:false}).count())await next();
 await link('#page=18');
 await page.locator('[data-part="2"]').click(); await next();await page.locator('[data-deck-input=p2baseline]').fill('We recycle paper.');
 await next();await link('#page=11');
 const answers=[1,2,1,0,2,0];
 for(const [i,v] of answers.entries())await page.locator('[data-exam-key=ab'+i+'][data-exam-value="'+v+'"]').click();
 await page.locator('#abCheck').click();assert.equal(await page.locator('[id^=abFeedback]').filter({hasText:'Correct!'}).count(),6);
 for(let i=0;i<3;i++)await next();
 await page.locator('[data-deck-input=p2exit]').fill('We recycle paper. We save water.');
 await next();await page.locator('[data-review="0"]').check();await next();
 assert.match(await page.locator('.compare').textContent(),/We save water/);
 const code=page.locator('#obsCode'),support=page.locator('#obsSupport'),status=page.locator('#obsResult'),save=()=>page.locator('#obsSave').click();
 const field=(k,i)=>page.locator('[data-observation='+k+i+']');
 const checkFields=async(pre,post)=>{for(let i=0;i<4;i++){assert.equal(await field('pre',i).inputValue(),pre);assert.equal(await field('post',i).inputValue(),post);}};
 const rate=async(pre,post)=>{for(let i=0;i<4;i++){await field('pre',i).selectOption(pre);await field('post',i).selectOption(post);}};
 async function exportFile(){const download=page.waitForEvent('download');await page.locator('#obsExport').click();const d=await download;assert.match(d.suggestedFilename(),/evidence\.json$/);return JSON.parse(await readFile(await d.path(),'utf8'));}
 await tab('plan').click();await page.locator('details').filter({has:code}).locator('summary').click();
 await code.fill('QA-01'); await rate('0','2');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'obsCode');
 await save();assert.match(await status.textContent(),/8 \/ 8/);
 await support.fill('Prompt A');await save();
 await code.fill('QA-02');await checkFields('','');assert.equal(await support.inputValue(),'');
 await field('pre',0).selectOption('0'); await save();assert.match(await status.textContent(),/unobserved criteria/);
 const incomplete=await exportFile();assert.equal(incomplete.observations['QA-02'].values.pre0,'0');assert.equal(incomplete.observations['QA-02'].values.post0,'');
 await rate('0','0');await save();assert.match(await status.textContent(),/0 \/ 8/);
 await code.fill('QA-01');await checkFields('0','2');assert.equal(await support.inputValue(),'Prompt A');
 await code.fill('QA-02');await checkFields('0','0');assert.equal(await support.inputValue(),'');
 await tab('slides').click();await tab('plan').click();await page.locator('details').filter({has:code}).locator('summary').click();
 await code.fill('QA-01');await checkFields('0','2');
 const final=await exportFile();assert.deepEqual(Object.keys(final.observations),['QA-01','QA-02']);
 for(let i=0;i<4;i++){assert.equal(final.observations['QA-01'].values['pre'+i],'0');assert.equal(final.observations['QA-01'].values['post'+i],'2');assert.equal(final.observations['QA-02'].values['pre'+i],'0');assert.equal(final.observations['QA-02'].values['post'+i],'0');}
 assert.equal(final.observations['QA-01'].support,'Prompt A');assert.deepEqual(errors,[]);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await page.close();console.log('Environment master, code isolation, blank/zero and JSON verified at '+width+'px');
}}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
