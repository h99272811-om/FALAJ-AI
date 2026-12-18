/* FALAJ V3.3.4 record integration regression, executes the module embedded in actual lesson. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'master-environment.html'),'utf8');
const source=html.slice(html.indexOf('const falajRecords=(()=>{'),html.indexOf('/* Card presentation and explicitly supplementary'));
const KEY='falaj.ourPlanet.G8A-U1-L1.v1';
const db=new Map();
function setup(){
 let fail=false,confirmAction=()=>true, downloads=[],events={};
 const els=new Map();const elem=id=>{if(!els.has(id))els.set(id,{id,value:'',textContent:'',classList:{toggle(){}},click(){downloads.push(this.download)}});return els.get(id)};
 const ctx=vm.createContext({console,structuredClone,Blob,URL,setTimeout:()=>0,confirm:(...a)=>confirmAction(...a),document:{getElementById:elem,createElement:elem,addEventListener:(t,fn)=>events[t]=fn},window:{addEventListener(){}},localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('Quota exceeded');db.set(k,v)}},baseline:'',exitResponse:'',deckText:{},deckAnswers:{},workWriting:'',workAnswers:Array(6).fill(''),question:0,answered:false,score:0,missed:[],obs:{},revealed:new Set,tab:'plan',slide:0,lessonPart:1,part1Deck:Array.from({length:15},()=>({title:'a'})),part2Deck:Array.from({length:8},()=>({title:'b'})),teachingDeck:[],slides:[],missionStep:0,missionCorrect:0,missionDone:false,ecoPromise:'',ecoLast:'',render(){}});
 vm.runInContext(source+'\n globalThis.api=falajRecords;',ctx);
 return {ctx,elem,events,fail:v=>fail=v,confirm:v=>confirmAction=v,open(code){elem('f-code').value=code;elem('f-open').onclick()},save(){elem('f-save').onclick()},status(){return elem('f-record-status').textContent}};
}
const state=()=>JSON.parse(db.get(KEY));
(async()=>{
 const a=setup();a.open('A-01');a.ctx.deckText.baseline='I save water.';a.ctx.tab='slides';a.ctx.lessonPart=2;a.ctx.slide=4;
 a.events.click({composedPath:()=>[{id:'removed-button'},{id:'panel'}]}); // event target no longer has a live parent after render
 assert.equal(state().learners['A-01'].responses.navigation.slide,4);
 a.ctx.api.recordAttempt('support');a.ctx.deckAnswers.support0='6';a.save();
 assert.equal(state().learners['A-01'].responses.attempts.support,1);
 a.open('B-02');assert.equal(a.ctx.deckText.baseline,undefined);a.ctx.deckText.baseline='I recycle.';a.save();
 const r=setup();r.open('A-01');assert.equal(r.ctx.deckText.baseline,'I save water.');assert.equal(r.ctx.lessonPart,2);assert.equal(r.ctx.slide,4);assert.equal(r.ctx.deckAnswers.support0,'6');
 r.ctx.deckText.exit='I plant trees.';r.fail(true);r.save();assert.match(r.status(),/Not saved/);r.open('B-02');assert.equal(r.ctx.api.active(),'A-01');r.fail(false);r.save();assert.equal(state().learners['A-01'].responses.writing.exit,'I plant trees.');
 const other=setup();other.open('A-01');other.ctx.deckText.exit='Newer response';other.save();r.ctx.deckText.exit='Conflicting response';r.save();assert.match(r.status(),/another tab/);assert.equal(state().learners['A-01'].responses.writing.exit,'Newer response');
 const restore=setup();const original=state();const backup=structuredClone(original);backup.learners['A-01'].responses.writing.exit='Older backup';backup.learners['C-03']=structuredClone(backup.learners['B-02']);restore.confirm(()=>{const n=state();n.learners['D-04']=structuredClone(n.learners['B-02']);db.set(KEY,JSON.stringify(n));return true});
 await restore.elem('f-restore').onchange({target:{files:[{size:100,text:async()=>JSON.stringify(backup)}],value:''}});
 assert.equal(state().learners['A-01'].responses.writing.exit,'Newer response');assert.ok(state().learners['C-03']);assert.ok(state().learners['D-04']);
 const corrupt=setup();await corrupt.elem('f-restore').onchange({target:{files:[{size:100,text:async()=>'{bad'}],value:''}});assert.match(corrupt.status(),/not restored/);assert.equal(Object.keys(state().learners).length,4);
 const bad=setup();bad.open('__proto__');assert.equal(bad.ctx.api.active(),'');assert.match(bad.status(),/alias/);
 console.log('PASS: 8 record scenarios (detached event, attempts, isolation, reload/resume, quota, conflict, merge restore, corrupt/invalid input).');
})().catch(e=>{console.error(e);process.exitCode=1});
