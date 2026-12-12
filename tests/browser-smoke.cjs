const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const mobile of [false,true]){
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8000/';
 await page.goto(base+'curriculum-browser.html');
 await page.locator('#course').selectOption('en8a');
 await page.locator('#lesson').selectOption('FALAJ-EN-G8-U3-L9');
 await page.locator('a[href^="smart-writing.html?"]').click();
 await page.locator('#answer').fill('My original practice email.');
 await page.locator('#next').click();
 assert.match(await page.locator('#counter').innerText(),/2/);
 await page.reload();
 await page.locator('#prev').click();
 assert.equal(await page.locator('#answer').inputValue(),'My original practice email.');
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G8-U3-L9');
 await page.locator('input[type=radio]').first().check();
 await page.locator('#check').click();
 assert.match(await page.locator('#result').innerText(),/0 \/ 1/);
 await page.goto(base+'rocket-race.html?curriculum=FALAJ-EN-G8-U3-L1');
 await page.locator('#counts button').first().click();
 await page.locator('#options button').first().click();
 assert.equal(await page.locator('#counts button:disabled').count(),6);
 assert.deepEqual(errors,[]);
 console.log((mobile?'Mobile viewport':'Desktop')+' browser smoke checks passed');
 await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
