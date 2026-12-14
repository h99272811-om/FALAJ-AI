const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const w={},ctx=vm.createContext({window:w});for(const f of ['curriculum-index.js','curriculum-api.js','production-engine.js','production-review.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const {FalajCurriculum:d,FalajContent:c,FalajProduction:p,FalajProductionReview:q}=w;let count=0;
for(const l of d.lessons.filter(l=>c.available(l.id,'publisher')))for(const k of p.kinds){const v=p.build(l.id,k),f=q.inspect(v,v);assert.equal(f.pass,true,l.id+' '+k+' '+JSON.stringify(f.findings));count++}
assert.ok(count>=300);
const baseline=p.build('FALAJ-EN-G8-EXAM-GV','worksheet'),clone=()=>JSON.parse(JSON.stringify(baseline));
for(const [code,mutate] of [['structure',v=>v.meta.title=''],['duplicate',v=>v.sections[0].lines.push(v.sections[0].lines[0])],['placeholder',v=>v.sections[0].lines[0]='TODO'],['reference',v=>v.meta.grade=9],['key-count',v=>v.keys.pop()],['key-leak',v=>v.sections[0].lines.push(v.keys[0])]]){const v=clone();mutate(v);const f=q.inspect(v,baseline);assert.equal(f.pass,false,code);assert.ok(f.findings.some(x=>x.code===code),code)}
const changed=clone();changed.sections[0].lines[0]+=' Revised.';assert.notEqual(q.snapshot(changed),q.snapshot(baseline));assert.ok(q.inspect(changed,baseline).findings.some(x=>x.code==='edited'));
console.log(count+' production resources and six blocking defect scenarios passed');
