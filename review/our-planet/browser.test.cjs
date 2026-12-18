/* Actual HTTP-served review lesson, no simulated learner results. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
  const page=await browser.newPage({viewport,hasTouch:viewport.width<600});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.goto('http://127.0.0.1:8000/review/our-planet/master-environment.html');
  await page.locator('[data-tab=cards]').click();
  const photos=await page.locator('#panel img.f-photo').evaluateAll(es=>Promise.all(es.map(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]})));
  assert.equal(photos.length,6);assert.ok(photos.every(([w,h])=>w>=1200&&h>=900));
  assert.equal(await page.locator('#panel [data-f-open-card]').count(),12);
  await page.locator('#panel [data-f-open-card]').first().click();await page.locator('#f-focus-reveal').click();
  assert.ok(await page.locator('#f-focus-info audio').count());await page.locator('#f-focus-shuffle').click();assert.equal(await page.locator('#f-focus-shuffle').getAttribute('aria-pressed'),'true');await page.locator('#f-focus-next').click();await page.locator('#f-focus-close').click();
  await page.locator('#f-records summary').click();await page.locator('#f-code').fill('TEST-01');await page.locator('#f-open').click();
  await page.locator('[data-tab=worksheet]').click();await page.locator('[data-f-level="0"] summary').click();
  for(let i=0;i<3;i++)await page.locator('[data-f-choice=support'+i+']').selectOption(String([6,7,10][i]));
  await page.locator('[data-f-level="0"] [data-f-check]').click();
  assert.match(await page.locator('[data-f-level="0"] [data-f-summary]').innerText(),/3 \/ 3/);
  await page.reload();await page.locator('#f-records summary').click();await page.locator('#f-code').fill('TEST-01');await page.locator('#f-open').click();
  await page.locator('[data-f-level="0"] summary').click();assert.equal(await page.locator('[data-f-choice=support0]').inputValue(),'6');
  await page.locator('#f-code').fill('TEST-02');await page.locator('#f-open').click();await page.locator('[data-tab=worksheet]').click();await page.locator('[data-f-level="0"] summary').click();assert.equal(await page.locator('[data-f-choice=support0]').inputValue(),'');
  assert.equal(errors.length,0,errors.join('\n'));console.log('PASS browser smoke',viewport);
  await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
