const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8'), context=vm.createContext({window:{}});
for(const p of ['curriculum-index.js','curriculum-api.js','lesson-navigation.js'])vm.runInContext(read(p),context);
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
const nav=context.window.FalajLessonNav;
for(const c of d.courses){
 const list=nav.list(c.id);
 check(list.length===d.lessons.filter(l=>l.course===c.id).length,'course list completeness');
 for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i];check(a.unit<=b.unit,'unit ordering');if(a.unit===b.unit)check((a.lessonNumber??999)<=(b.lessonNumber??999),'lesson ordering')}
 for(const l of list){const label=nav.label(l,true);check(label.includes('Unit '+l.unit),'unit label');check(l.lessonNumber?label.includes('Lesson '+l.lessonNumber+' – '):label.includes('Extra practice'),'lesson label')}
}
check(read('curriculum-browser.html').includes('FalajLessonNav.list'),'shared navigation integration');
// Durable academic coverage gates: these verify structural coverage, not human academic approval.
const targetGroups=['FALAJ-EN-G8-U1-L1','FALAJ-EN-G8-U1-SCOPE','FALAJ-EN-G8-U2-REVIEW','FALAJ-EN-G8-U2-SCOPE','FALAJ-EN-G8-U3-L1','FALAJ-EN-G8-U3-L5','FALAJ-EN-G9-U2-READING'];
for(const id of targetGroups){
 const l=api.get(id).lesson;
 check(l.vocabulary.length===(id.includes('G9')?8:12),id+' expected target count');
 check(new Set(l.vocabulary).size===l.vocabulary.length,id+' unique vocabulary');
 for(const target of l.vocabulary){
  const matches=l.questions.filter(q=>q.targetVocabulary===target);
  check(matches.length===1,id+' unique practice '+target);
  check(matches[0].options[matches[0].answer]===target,id+' answer '+target);
 }
}
for(const l of d.lessons){
 for(const q of l.questions){
  check(typeof q.feedback==='string'&&q.feedback.trim().length>0,l.id+' English explanation');
  check(typeof q.ar==='string'&&/[\u0600-\u06ff]/.test(q.ar),l.id+' Arabic explanation');
  check(q.options.every(o=>typeof o==='string'&&o.trim())&&new Set(q.options.map(o=>o.trim().toLowerCase())).size===q.options.length,l.id+' distinct options');
  if(q.targetGrammar)check(l.grammar.includes(q.targetGrammar),l.id+' grammar target');
  if(q.targetVocabulary)check(l.vocabulary.includes(q.targetVocabulary),l.id+' vocabulary target');
 }
 if(l.speaking){const s=l.speaking;for(const k of ['prompt','ar','support','core','stretch'])check(typeof s[k]==='string'&&s[k].trim().length>0,l.id+' speaking '+k);check(s.criteria.length===4,l.id+' speaking criteria')}
 if(l.audio?.type==='browser_speech'){check(l.audio.script.trim().length>0&&l.audio.maxPlays===2,l.id+' audio metadata');check(api.questions(l.id,'assessment').length===l.questions.length,l.id+' linked audio questions');check(api.questions(l.id,'games').length===0,l.id+' listening excluded from games')}
}
for(const c of d.courses)for(const u of [1,2,3]){
 const ls=d.lessons.filter(l=>l.course===c.id&&l.unit===u&&l.status==='teacher_review_required');
 check(ls.some(l=>l.speaking),c.id+' U'+u+' speaking');
 check(ls.some(l=>l.audio?.type==='browser_speech'),c.id+' U'+u+' listening');
 check(ls.some(l=>l.questions.some(q=>q.skill==='reading')),c.id+' U'+u+' reading');
 check(ls.some(l=>l.master),c.id+' U'+u+' writing');
}
for(const c of d.courses){const b=c.examBlueprint,n=c.grade===8;check(b.source.edition==='September 2026'&&b.source.printedPage===(n?51:53),'handbook provenance');check(b.durationMinutes===120&&b.totalMarks===40,'exam timing and marks');check(b.components.length===7&&b.components.reduce((s,x)=>s+x.marks,0)===40,'exam sections');const get=id=>b.components.find(x=>x.id===id);check(get('R1').options===(n?6:5)&&get('R1').items===(n?5:4),'matching specification');check(get('R2').items===(n?5:6)&&get('R2').format==='short_answer','reading response format');check(get('GV').options===(n?3:4)&&get('GV').items===10,'cloze specification');check(get('W1').format===(n?'survey_report':'narrative'),'writing genre');check(['W1','W2'].every(id=>get(id).minimumWords===(n?80:100)&&get(id).review==='teacher'),'writing assessment boundary');check(get('L2').format===(n?'true_false':'mcq')&&get('L1').plays===2&&get('L2').plays===2,'listening specification');check(b.status==='reference_verified_implementation_partial','no premature exam approval')}
const wc=s=>s.trim().split(/\s+/).length,within=(s,range)=>wc(s)>=range[0]&&wc(s)<=range[1];
for(const c of d.courses){
 for(const part of ['R1','R2']){
 const l=api.get('FALAJ-EN-G'+c.grade+'-EXAM-'+part).lesson,t=l.examTask,b=c.examBlueprint.components.find(x=>x.id===part);
 check(t.format===b.format&&l.status==='teacher_review_required','reading format and review boundary');
 check(!!api.available(l.id,'assessment'),'reading assessment available');
 if(part==='R1'){
 check(t.prompts.length===b.items&&t.choices.length===b.options,'matching item count');
 check(t.answers.length===b.items&&new Set(t.answers).size===b.items&&t.answers.every(a=>Number.isInteger(a)&&a>=0&&a<t.choices.length),'matching answer validity');
 check(t.feedback.length===b.items&&t.ar.length===b.items,'matching feedback');
 for(const [i,p] of t.prompts.entries())check(c.grade===8?within(p+' '+t.choices[t.answers[i]],b.words.combinedPair):within(p,b.words.people),'matching prompt length');
 if(c.grade===9)for(const o of t.choices)check(within(o,b.words.choices),'matching option length');
 }else{
 check(t.items.length===b.items&&within(t.passage,b.words),'short answer length and count');
 for(const item of t.items)check(item.q.trim()&&item.answers.length>=2&&item.answers.every(a=>typeof a==='string'&&a.trim())&&item.ar.trim(),'short answer alternatives and feedback');
 }
 }
}
for(const c of d.courses){const l=api.get('FALAJ-EN-G'+c.grade+'-EXAM-GV').lesson,t=l.examTask,b=c.examBlueprint.components.find(x=>x.id==='GV');check(t.format===b.format&&t.items.length===10&&t.segments.length===11,'cloze structure');check(!!api.available(l.id,'assessment'),'cloze available');const full=t.segments.map((s,i)=>s+(i<t.items.length?t.items[i].options[t.items[i].answer]:'')).join('');check(within(full,b.words),'cloze restored word count');for(const q of t.items){check(q.options.length===b.options&&new Set(q.options).size===b.options,'cloze options');check(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&q.options.every(o=>wc(o)===1),'cloze single-word answer');check(q.feedback.trim()&&q.ar.trim(),'cloze bilingual feedback')}}
const pictureCode=read('curriculum-assessment.html').match(/function pictureSource\(key\)\{const shapes=(\{[^\n]+?\});if\(/);
check(!!pictureCode,'local picture map');const pictureMap=JSON.parse(pictureCode[1]);
for(const c of d.courses)for(const part of ['L1','L2']){
 const l=api.get('FALAJ-EN-G'+c.grade+'-EXAM-'+part).lesson,b=c.examBlueprint.components.find(x=>x.id===part),a=l.audio;
 check(l.examComponent===part&&l.questions.length===b.items,'listening section count');
 check(a.maxPlays===b.plays&&a.turns.map(t=>t.text).join('\n')===a.script,'listening script consistency');
 check(new Set(a.turns.map(t=>t.speaker)).size===b.speakers,'listening speaker count');
 check(api.questions(l.id,'assessment').length===b.items,'listening assessment availability');
 for(const q of l.questions){check(q.options.length===b.options,'listening options');if(part==='L1')check(q.pictures.length===3&&new Set(q.pictures).size===3&&q.pictures.every(p=>Object.prototype.hasOwnProperty.call(pictureMap,p)),'picture references')}
 if(part==='L1'){check(a.numberedTexts===true&&a.turns.length===5,'numbered texts');for(const t of a.turns)check(within(t.text,b.words),'individual listening word range')}
 else check(within(a.turns.map(t=>t.text).join(' '),b.words),'dialogue or interview word range');
}
for(const c of d.courses)for(const part of ['W1','W2']){const l=api.get('FALAJ-EN-G'+c.grade+'-EXAM-'+part).lesson,t=l.examTask,b=c.examBlueprint.components.find(x=>x.id===part);check(t.format===b.format&&t.minimumWords===b.minimumWords&&t.marks===5&&t.review==='teacher','writing exam specification');check(t.rubric.levels.length===5&&t.rubric.levels.every((v,i)=>v.score===i+1&&v.en.trim()&&v.ar.trim()),'writing rubric levels');check(!!api.available(l.id,'assessment'),'writing assessment available');if(t.chart)check(t.chart.values.reduce((n,v)=>n+v[1],0)===t.chart.total,'survey totals')}
console.log(checks+' curriculum checks passed');
