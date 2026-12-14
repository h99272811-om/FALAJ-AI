const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const mobile of [false,true]){
 const contextOptions=mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}};
 const context=await browser.newContext(contextOptions);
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
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const expected=await page.evaluate(()=>FalajContent.questions('FALAJ-EN-G8-U3-L9','assessment'));
 assert.ok(expected.length>=2);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,q] of expected.entries())await page.locator('input[name=q'+i+'][value="'+((q.a+1)%q.o.length)+'"]').check();
 assert.equal(await page.locator('#check').isDisabled(),false);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('0 / '+expected.length+' —'));
 await page.goto(base+'rocket-race.html?curriculum=FALAJ-EN-G8-U3-L1');
 await page.locator('#counts button').first().click();
 await page.locator('#options button').first().click();
 assert.equal(await page.locator('#counts button:disabled').count(),6);
 await page.goto(base+'learning-record.html');
 await page.locator('#grade').selectOption('8');
 await page.locator('#create').click();
 assert.match(await page.locator('#status').innerText(),/8/);
 const profile=await page.evaluate(()=>FalajLocal.profile());
 assert.equal(profile.grade,8);
 await page.goto(base+'smart-writing.html?curriculum=FALAJ-EN-G8-U3-L9');
 for(let i=0;i<11;i++){if((await page.locator('#counter').innerText()).includes('12 من 12'))break;await page.locator('#next').click();}
 await page.locator('#answer').fill('Hi Ali, let us meet at the market.');
 const reviews=page.locator('#stage select');
 assert.equal(await reviews.count(),4);
 for(let i=0;i<4;i++)await reviews.nth(i).selectOption(i<3?'yes':'no');
 await page.getByRole('button',{name:'حفظ قائمة المراجعة الذاتية في سجل التدريب'}).click();
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('حُفظت مراجعة'));
 await page.goto(base+'learning-record.html');
 assert.match(await page.locator('#rows').innerText(),/Informal email.*3 \/ 4/);
 assert.equal(await page.locator('#rows li').count(),1);
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#backup').click();
 const download=await downloadPromise;
 const backupPath=await download.path();
 await page.locator('#packet').setInputFiles(backupPath);
 await page.waitForFunction(()=>document.getElementById('transferStatus').textContent.includes('0'));
 assert.equal(await page.locator('#rows li').count(),1);
 await page.locator('#packet').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{invalid')});
 await page.waitForFunction(()=>document.getElementById('transferStatus').textContent!=='الأدلة الجديدة: 0');
 assert.equal(await page.locator('#rows li').count(),1);
 await page.goto(base+'passport-bridge.html');
 assert.match(await page.locator('#falajRows').innerText(),/Informal email/);
 assert.equal(await page.locator('#stars').innerText(),'0');
 await page.goto(base+'lesson-to-noor.html?curriculum=FALAJ-EN-G8-U3-L9');
 assert.equal(await page.locator('#grade').inputValue(),'8');
 assert.equal(await page.locator('#unit').inputValue(),'3');
 assert.equal(await page.locator('#lessonNumber').inputValue(),'9');
 assert.match(await page.locator('#lesson').inputValue(),/Informal email/);
 assert.equal(await page.locator('#directSend').isDisabled(),true);
 console.log('Local record, duplicate-safe backup, passport separation and publisher prefill passed');
 await page.goto(base+'curriculum-browser.html');
 await page.locator('#course').selectOption('en9a');
 await page.locator('#lesson').selectOption('FALAJ-EN-G9-U2-WRITING');
 await page.locator('a[href^="smart-writing.html?"]').click();
 assert.match(await page.locator('#writingTopic').innerText(),/Grade 9.*Story writing/);
 await page.locator('#answer').fill('It was a quiet evening.');
 await page.locator('#next').click();
 await page.reload();
 await page.locator('#prev').click();
 assert.equal(await page.locator('#answer').inputValue(),'It was a quiet evening.');
 for(let i=0;i<11;i++){if((await page.locator('#counter').innerText()).includes('12 من 12'))break;await page.locator('#next').click();}
 await page.locator('#answer').fill('We were ready when the lights went out.');
 for(let i=0;i<4;i++)await page.locator('#stage select').nth(i).selectOption('yes');
 await page.getByRole('button',{name:'حفظ قائمة المراجعة الذاتية في سجل التدريب'}).click();
 assert.match(await page.locator('#status').innerText(),/صف الملف المحلي لا يطابق الدرس/);
 await page.evaluate(()=>localStorage.clear());
 await page.goto(base+'learning-record.html');
 await page.locator('#grade').selectOption('9');
 await page.locator('#create').click();
 await page.goto(base+'smart-writing.html?curriculum=FALAJ-EN-G9-U2-WRITING');
 for(let i=0;i<11;i++)await page.locator('#next').click();
 await page.locator('#answer').fill('We were ready when the lights went out.');
 for(let i=0;i<4;i++)await page.locator('#stage select').nth(i).selectOption('yes');
 await page.getByRole('button',{name:'حفظ قائمة المراجعة الذاتية في سجل التدريب'}).click();
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('حُفظت مراجعة'));
 await page.goto(base+'learning-record.html');
 assert.match(await page.locator('#rows').innerText(),/Story writing.*4 \/ 4/);
 console.log('Grade 9 writing, profile grade isolation and evidence persistence passed');
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G8-U1-READING-PRACTICE');
 assert.equal(await page.locator('.passage').count(),1);
 assert.equal(await page.locator('#items article').count(),3);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,j] of [[0,0],[1,1],[2,2]])await page.locator('input[name=q'+i+'][value="'+j+'"]').check();
 await page.locator('#check').click();
 assert.match(await page.locator('#result').innerText(),/3 \/ 3/);
 assert.equal(await page.locator('.feedback').count(),3);
 assert.equal(await page.locator('#items input:disabled').count(),9);
 await page.locator('#retry').click();
 assert.equal(await page.locator('#items input:checked').count(),0);
 assert.equal(await page.locator('.feedback').count(),0);
 assert.equal(await page.locator('#check').isDisabled(),true);
 console.log('Grouped reading passage, scoring and reset passed');
 await page.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){setTimeout(()=>u.onend?.(),30)},cancel(){}}});Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{constructor(text){this.text=text}}})});
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G8-U1-LISTENING-PRACTICE');
 assert.equal(await page.locator('#audioPanel').isVisible(),true);
 await page.locator('input[value="0"]').check();
 assert.equal(await page.locator('#check').isDisabled(),true);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('1 / 2'));
 assert.equal(await page.locator('#check').isDisabled(),false);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('2 / 2'));
 assert.equal(await page.locator('#listen').isDisabled(),true);
 await page.locator('#check').click();
 assert.match(await page.locator('#result').innerText(),/1 \/ 1/);
 await page.locator('#retry').click();
 assert.equal(await page.locator('#check').isDisabled(),true);
 assert.equal(await page.locator('#listen').isDisabled(),false);
 console.log('Listening controls passed with simulated speech events (not audio quality)');
 await page.goto(base+'smart-writing.html?curriculum=FALAJ-EN-G9-U2-WRITING');
 const original=await page.evaluate(()=>FalajLocal.profile());
 await page.locator('#answer').fill('Private draft for learner A.');
 await page.evaluate(()=>{localStorage.setItem('falaj-writing-FALAJ-EN-G9-U2-WRITING-1.0','{"legacy":"preserve"}');FalajLocal.create(9)});
 await page.reload();
 assert.equal(await page.locator('#answer').inputValue(),'');
 await page.locator('#answer').fill('Private draft for learner B.');
 await page.evaluate(p=>localStorage.setItem('falaj.local.learner.v1',JSON.stringify(p)),original);
 await page.reload();
 assert.equal(await page.locator('#answer').inputValue(),'Private draft for learner A.');
 assert.equal(await page.evaluate(()=>localStorage.getItem('falaj-writing-FALAJ-EN-G9-U2-WRITING-1.0')),'{"legacy":"preserve"}');
 console.log('Same-grade learner draft isolation and legacy preservation passed');
 for(const grade of [8,9]){
 await page.goto(base+'curriculum-browser.html');
 await page.locator('#course').selectOption('en'+grade+'a');
 await page.locator('#lesson').selectOption('FALAJ-EN-G'+grade+'-EXAM-R1');
 const readingUrl=base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-R1';
 await Promise.all([
  page.waitForURL(readingUrl,{waitUntil:'load'}),
  page.locator('a[href^="curriculum-assessment.html?"]').click()
 ]);
 await page.locator('#exam-answer-0').waitFor({state:'visible'});
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const t=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson.examTask);
 assert.equal(await page.locator('#items select').count(),grade===8?5:4);
 assert.equal(await page.locator('.exam-choices li').count(),grade===8?6:5);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(let i=0;i<t.answers.length;i++)await page.locator('#exam-answer-'+i).selectOption('0');
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,v] of t.answers.entries())await page.locator('#exam-answer-'+i).selectOption(String(v));
 assert.equal(await page.locator('#check').isDisabled(),false);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith(t.answers.length+' / '+t.answers.length));
 assert.equal(await page.locator('#items select:disabled').count(),t.answers.length);
 await page.locator('#retry').click();
 assert.equal(await page.locator('.feedback').count(),0);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,v] of t.answers.entries())await page.locator('#exam-answer-'+i).selectOption(String((v+1)%t.choices.length));
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('0 / '+t.answers.length));
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-R2');
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const u=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson.examTask);
 assert.equal(await page.locator('#items input[type=text]').count(),grade===8?5:6);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,item] of u.items.entries())await page.locator('#exam-answer-'+i).fill(i===0?'   '+item.answers[0].toUpperCase()+'!  ':i===1?item.answers[1]:'Unlisted response for teacher review');
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('2 / '+u.items.length));
 assert.equal(await page.getByText('Needs teacher review /',{exact:false}).count(),u.items.length-2);
 assert.equal(await page.locator('#items input:disabled').count(),u.items.length);
 await page.locator('#retry').click();
 assert.equal(await page.locator('#exam-answer-0').inputValue(),'');
 assert.equal(await page.locator('.feedback').count(),0);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,item] of u.items.entries())await page.locator('#exam-answer-'+i).fill(item.answers[0]);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith(u.items.length+' / '+u.items.length));
 console.log('Grade '+grade+' matching and short-answer review, normalization, scoring and retry passed');
 }
 for(const grade of [8,9]){
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-GV');
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const t=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson.examTask);
 assert.equal(await page.locator('.gap-marker').count(),10);
 assert.equal(await page.locator('#items input[type=radio]').count(),grade===8?30:40);
 assert.equal(await page.locator('#check').isDisabled(),true);
 for(const [i,q] of t.items.entries())await page.locator('input[name=cloze'+i+'][value="'+q.answer+'"]').check();
 assert.equal(await page.locator('#check').isDisabled(),false);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('10 / 10'));
 assert.equal(await page.locator('.feedback').count(),10);
 assert.equal(await page.locator('#cloze-gap-0').innerText(),t.items[0].options[t.items[0].answer]);
 await page.locator('#retry').click();
 assert.equal(await page.locator('#items input:checked').count(),0);
 assert.equal(await page.locator('#check').isDisabled(),true);
 assert.match(await page.locator('#cloze-gap-0').innerText(),/_____/);
 for(const [i,q] of t.items.entries())await page.locator('input[name=cloze'+i+'][value="'+((q.answer+1)%q.options.length)+'"]').check();
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('0 / 10'));
 console.log('Grade '+grade+' cloze completion, score, feedback and retry passed');
 }
 await page.addInitScript(()=>{window.testSpeech=[];window.failTurn=false;Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices(){return [{name:'Test A',lang:'en-GB'},{name:'Test B',lang:'en-GB'}]},speak(u){window.testSpeech.push({text:u.text,voice:u.voice?.name});setTimeout(()=>{if(window.failTurn){window.failTurn=false;u.onerror?.()}else u.onend?.()},5)},cancel(){}}})});
 for(const grade of [8,9]){
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-L2');
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const task=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson);
 assert.equal(await page.locator('#items article').count(),5);
 for(const [i,q] of task.questions.entries())await page.locator('input[name=q'+i+'][value="'+q.answer+'"]').check();
 assert.equal(await page.locator('#check').isDisabled(),true);
 await page.evaluate(()=>window.failTurn=true);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('تعذر'));
 assert.equal(await page.locator('#check').isDisabled(),true);
 assert.equal(await page.locator('#listen').isDisabled(),false);
 await page.evaluate(()=>window.testSpeech=[]);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('1 / 2'));
 const played=await page.evaluate(()=>window.testSpeech);
 assert.deepEqual(played.map(x=>x.text),task.audio.turns.map(x=>x.text));
 assert.equal(new Set(played.map(x=>x.voice)).size,2);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('2 / 2'));
 assert.equal(await page.locator('#listen').isDisabled(),true);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('5 / 5'));
 await page.locator('#retry').click();
 assert.equal(await page.locator('#listen').isDisabled(),false);
 assert.equal(await page.locator('#check').isDisabled(),true);
 console.log('Grade '+grade+' dialogue turn order, simulated voices, failure recovery and scoring passed');
 }
 for(const grade of [8,9]){
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-L1');
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const task=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson);
 assert.equal(await page.locator('.picture-options').count(),5);
 assert.equal(await page.locator('.picture-options img').count(),15);
 await page.waitForFunction(()=>[...document.querySelectorAll('.picture-options img')].every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await page.locator('.picture-options img').evaluateAll(imgs=>imgs.every(i=>i.src.startsWith('data:image/svg+xml')&&i.alt.length>0)),true);
 for(const [i,q] of task.questions.entries()){
 const row=page.locator('.picture-options').nth(i);
 assert.equal(await row.locator('img').count(),3);
 assert.equal(new Set(await row.locator('img').evaluateAll(imgs=>imgs.map(i=>i.src))).size,3);
 await row.locator('img').nth(q.answer).click();
 assert.equal(await row.locator('input').nth(q.answer).isChecked(),true);
 }
 assert.equal(await page.locator('#check').isDisabled(),true);
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('1 / 2'));
 const played=await page.evaluate(()=>window.testSpeech.map(x=>x.text));
 assert.deepEqual(played,task.audio.turns.map((t,i)=>'Number '+(i+1)+'. '+t.text));
 await page.locator('#listen').click();
 await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('2 / 2'));
 assert.equal(await page.locator('#listen').isDisabled(),true);
 await page.locator('#check').click();
 assert.ok((await page.locator('#result').innerText()).startsWith('5 / 5'));
 assert.equal(await page.locator('.feedback').count(),5);
 await page.locator('#retry').click();
 assert.equal(await page.locator('#items input:checked').count(),0);
 assert.equal(await page.locator('#check').isDisabled(),true);
 assert.equal(await page.locator('#listen').isDisabled(),false);
 console.log('Grade '+grade+' picture loading, image selection, numbered playback and retry passed');
 }
 for(const grade of [8,9]){
 await page.goto(base+'exam-centre.html');
 await page.locator('#grade').selectOption(String(grade));
 if(await page.evaluate(()=>!!(FalajExam.active(8)||FalajExam.active(9))))page.once('dialog',d=>d.accept());
 await page.locator('#start').click();
 assert.equal(await page.locator('#parts article').count(),7);
 for(const part of ['L1','L2','GV','R1','R2','W1','W2']){
 await page.goto(base+'curriculum-assessment.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-'+part);
 await page.waitForFunction(()=>typeof window.FalajContent==='object');
 const l=await page.evaluate(()=>FalajContent.get(new URLSearchParams(location.search).get('curriculum')).lesson);
 if(part.startsWith('W')){await page.locator('#writing-response').fill('My independent practice response.');assert.match(await page.locator('#progress').innerText(),/4 /)}
 else if(part==='R1'){for(const [i,v] of l.examTask.answers.entries())await page.locator('#exam-answer-'+i).selectOption(String(v))}
 else if(part==='R2'){for(const [i,q] of l.examTask.items.entries())await page.locator('#exam-answer-'+i).fill(q.answers[0])}
 else if(part==='GV'){for(const [i,q] of l.examTask.items.entries())await page.locator('input[name=cloze'+i+'][value="'+q.answer+'"]').check()}
 else{for(const [i,q] of l.questions.entries())await page.locator('input[name=q'+i+'][value="'+q.answer+'"]').check();await page.locator('#listen').click();await page.waitForFunction(()=>document.getElementById('audioStatus').textContent.includes('1 / 2'))}
 await page.locator('#check').click();
 if(part.startsWith('W'))assert.match(await page.locator('#result').innerText(),/لم تُحتسب درجة نهائية/);
 }
 await page.goto(base+'exam-centre.html');
 assert.match(await page.locator('#summary').innerText(),/30 \/ 40/);
 assert.match(await page.locator('#summary').innerText(),/10؛/);
 assert.match(await page.locator('#summary').innerText(),/7 \/ 7/);
 const summary=await page.evaluate(()=>FalajExam.summary(FalajExam.active(Number(document.getElementById('grade').value))));
 assert.equal(summary.final,false);assert.equal(summary.pending,10);assert.equal(summary.unattempted,0);
 await page.reload();assert.match(await page.locator('#summary').innerText(),/30 \/ 40/);
 const downloaded=page.waitForEvent('download');await page.locator('#export').click();const file=await downloaded;assert.match(file.suggestedFilename(),/falaj-exam-review-grade/);
 console.log('Grade '+grade+' all seven exam components, pending writing marks, session reload and report export passed');
 }
 for(const grade of [8,9]){
 for(const kind of ['plan','worksheet','cards','quiz','slides','activity']){
 // New browser context per user download batch. Chrome limits repeated downloads in one context.
 const exportContext=await browser.newContext({...contextOptions,acceptDownloads:true});
 try{
 const page=await exportContext.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'production-centre.html?curriculum=FALAJ-EN-G'+grade+'-EXAM-GV');
 await page.locator('#kind').selectOption(kind);await page.locator('#build').click();assert.equal(await page.locator('#preview').isVisible(),true);
 for(const [button,ext] of [['docx','docx'],['pptx','pptx'],['scorm','zip'],['json','json'],['html','html']]){
 console.log('Export start: grade '+grade+' '+kind+' '+ext);const event=page.waitForEvent('download',{timeout:10000});await page.locator('#'+button).click();const f=await event.catch(async e=>{throw Error('Export failed: '+grade+' '+kind+' '+ext+' — '+await page.locator('#status').innerText()+' — '+e.message)});assert.ok(f.suggestedFilename().endsWith('.'+ext));const path=await f.path(),buf=require('node:fs').readFileSync(path);assert.ok(buf.length>100);
 if(['docx','pptx','zip'].includes(ext)){assert.equal(buf.readUInt32LE(0),0x04034b50);const entries={};let p=0;while(buf.readUInt32LE(p)===0x04034b50){const size=buf.readUInt32LE(p+18),nl=buf.readUInt16LE(p+26),xl=buf.readUInt16LE(p+28),name=buf.subarray(p+30,p+30+nl).toString();entries[name]=buf.subarray(p+30+nl+xl,p+30+nl+xl+size).toString();p+=30+nl+xl+size}assert.equal(buf.readUInt32LE(p),0x02014b50);assert.ok(entries[ext==='docx'?'word/document.xml':ext==='pptx'?'ppt/presentation.xml':'imsmanifest.xml']);for(const [name,value] of Object.entries(entries)){if(name.endsWith('.xml')||name.endsWith('.rels'))assert.equal(await page.evaluate(s=>!new DOMParser().parseFromString(s,'application/xml').querySelector('parsererror'),value),true)}}
 if(ext==='zip'){
 const entries={};let p=0;while(buf.readUInt32LE(p)===0x04034b50){const n=buf.readUInt16LE(p+26),x=buf.readUInt16LE(p+28),size=buf.readUInt32LE(p+18);entries[buf.subarray(p+30,p+30+n).toString()]=buf.subarray(p+30+n+x,p+30+n+x+size).toString();p+=30+n+x+size}
 const player=await exportContext.newPage();await player.addInitScript(()=>{window.calls=[];window.API={LMSInitialize(){calls.push('init');return 'true'},LMSGetValue(){return 'not attempted'},LMSSetValue(k,v){calls.push([k,v]);return 'true'},LMSCommit(){calls.push('commit');return 'true'},LMSFinish(){calls.push('finish');return 'true'}}});await player.route('http://127.0.0.1:8000/__scorm_test__',route=>route.fulfill({contentType:'text/html',body:entries['index.html']}));await player.goto('http://127.0.0.1:8000/__scorm_test__');await player.locator('#done').click();assert.match(await player.locator('#status').innerText(),/Write your response first/);await player.locator('#response').fill('Independent practice');await player.locator('#done').click();assert.match(await player.locator('#status').innerText(),/Completion saved/);assert.deepEqual(await player.evaluate(()=>window.calls),['init',['cmi.core.lesson_status','incomplete'],['cmi.core.lesson_status','completed'],'commit']);await player.close();
 }
 if(ext==='json')assert.equal(Object.hasOwn(JSON.parse(buf.toString()),'keys'),false);
 if(process.env.FALAJ_EXPORT_DIR&&!mobile&&['docx','pptx','zip'].includes(ext))await f.saveAs(require('node:path').join(process.env.FALAJ_EXPORT_DIR,f.suggestedFilename()));
 }
 }finally{await exportContext.close()}
 }
 console.log('Grade '+grade+' six production types and five downloadable formats passed');
 }
 await page.goto(base+'production-centre.html?curriculum=FALAJ-EN-G8-EXAM-L2');
 await page.locator('#kind').selectOption('worksheet');
 await page.locator('#build').click();
 assert.match(await page.locator('#preview').innerText(),/Teacher-led listening/);
 assert.match(await page.locator('#keys').textContent(),/Listening script/);
 assert.equal(await page.locator('#sendPublisher').isDisabled(),true);
 await page.locator('#edit').click();
 await page.locator('#fields textarea').first().fill('Reviewed listening worksheet');
 await page.locator('#apply').click();
 assert.match(await page.locator('#preview').innerText(),/Reviewed listening worksheet/);
 assert.equal(await page.locator('#sendPublisher').isDisabled(),true);
 await page.locator('#reviewed').check();
 assert.equal(await page.locator('#sendPublisher').isDisabled(),true);
 await page.locator('#academic').check();await page.locator('#visual').check();
 assert.equal(await page.locator('#sendPublisher').isDisabled(),false);
 await page.locator('#edit').click();await page.locator('#cancel').click();
 assert.equal(await page.locator('#sendPublisher').isDisabled(),true);
 await page.locator('#edit').click();await page.locator('#fields textarea').nth(2).fill('TODO placeholder');await page.locator('#apply').click();
 assert.match(await page.locator('#qualityStatus').innerText(),/تمنع الاعتماد/);
 assert.equal(await page.locator('#reviewed').isDisabled(),true);
 await page.locator('#build').click();
 await page.locator('#edit').click();await page.locator('#fields textarea').first().fill('Reviewed listening worksheet');await page.locator('#apply').click();
 await page.locator('#academic').check();await page.locator('#visual').check();await page.locator('#reviewed').check();
 assert.equal(await page.locator('#sendPublisher').isDisabled(),false);
 await Promise.all([page.waitForURL('**/lesson-to-noor.html?*'),page.locator('#sendPublisher').click()]);
 await page.waitForFunction(()=>document.querySelector('#files').files.length===3);
 const staged=await page.locator('#files').evaluate(async el=>Promise.all([...el.files].map(async f=>[f.name,await f.text()])));
 assert.deepEqual(staged.map(([name])=>name.split('.').pop()),['docx','pptx','zip']);
 for(const [,bytes] of staged){assert.match(bytes,/Reviewed listening worksheet/);assert.doesNotMatch(bytes,/Listening script — read twice|Hi Salim\. Are you ready/)}
 await page.locator('#build').click();
 await page.locator('#save').waitFor({state:'visible'});
 await page.waitForFunction(()=>!document.querySelector('#save').disabled);
 assert.equal(await page.locator('#directSend').isDisabled(),true);
 assert.equal(await page.locator('#recovery').isDisabled(),false);
 await page.locator('#files').setInputFiles([{name:'broken.zip',mimeType:'application/zip',buffer:Buffer.from('not a SCORM package')},{name:'practice.txt',mimeType:'text/plain',buffer:Buffer.from('Student practice')}]);
 await page.locator('#build').click();await page.waitForFunction(()=>!document.querySelector('#save').disabled);
 assert.match(await page.locator('#rows').innerText(),/broken.zip.*مرفوض/);
 assert.equal(await page.locator('#review input').count(),1);
 await page.reload();
 assert.equal(await page.locator('#files').evaluate(el=>el.files.length),0);
 console.log('Edited resource reached publisher locally with three student files and no live send');
 assert.deepEqual(errors,[]);
 console.log((mobile?'Mobile viewport':'Desktop')+' browser smoke checks passed');
 await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
