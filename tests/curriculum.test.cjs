const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8'), context=vm.createContext({window:{}});
for(const p of ['curriculum-index.js','curriculum-api.js'])vm.runInContext(read(p),context);
const d=context.window.FalajCurriculum,api=context.window.FalajContent;
let checks=0;function check(v,msg){checks++;assert.ok(v,msg)}
check(new Set(d.lessons.map(x=>x.id)).size===d.lessons.length,'duplicate lesson');
check(new Set(d.courses.map(x=>x.id)).size===d.courses.length,'duplicate course');
for(const l of d.lessons){
 check(!!api.get(l.id),'lookup');check(d.courses.some(c=>c.id===l.course),'course');
 for(const q of l.questions){check(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,'answer bounds');check(new Set(q.options).size===q.options.length,'duplicate options')}
 for(const e of ['writing','games','assessment','publisher'])check(Boolean(api.available(l.id,e))===(l.status!=='source_pending'&&l.engines.includes(e)),'engine availability');
 if(l.engines.includes('games'))check(api.questions(l.id,'games').length===l.questions.filter(q=>q.skill!=='listening').length,'game count');
}
check(api.get('nonexistent')===null,'unknown lesson');
check(api.questions('FALAJ-EN-G9-U2-L5','games').length===0,'pending content blocked');
check(api.questions('FALAJ-EN-G8-CLIMATE-001','assessment').length===6,'listening excluded');
for(const p of ['curriculum-index.js','curriculum-api.js','rocket-race.html','smart-writing.html','curriculum-browser.html','curriculum-assessment.html','lesson-to-noor.html','index.html']){
 const s=read(p),blocks=p.endsWith('.html')?[...s.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(m=>!m[0].includes('type="application/json"')).map(m=>m[1]):[s];for(const c of blocks)new vm.Script(c);check(true,p);
}
check(api.get('FALAJ-EN-G8-U2-REVIEW').lesson.vocabulary.length===12,'sports target list');
for(const l of d.lessons.filter(l=>l.engines.includes('writing'))){
 const m=l.master;
 for(const k of ['purpose','baseline','modelTask','sentenceTask','structure','writing','transfer','recoveryTask','developingHint'])check(typeof m[k]==='string'&&!!m[k].trim(),l.id+' '+k);
 check(!!m.segments[0].text&&!!m.segments[2].text&&m.writing_check.length===4&&m.levels.length===3,'writing master structure');
}
const writing=read('smart-writing.html');
check(writing.includes('id="writingTopic"')&&writing.includes("$('writingTopic').textContent"),'dynamic writing title');
check(writing.includes("['no','يحتاج تحسينًا']"),'explicit negative review');
check(writing.includes('M.id,M.version,S.answers[11],score'),'lesson-specific evidence');
check(read('curriculum-browser.html').includes('a.unit-b.unit'),'unit ordering');
console.log(checks+' curriculum checks passed');
