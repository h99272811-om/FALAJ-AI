const assert=require('node:assert/strict');
global.window=global;
require('../curriculum-index');require('../curriculum-api');require('../production-engine');
require('../production-export');require('../production-review');
let count=0;
for(const l of FalajCurriculum.lessons){
 if(!FalajContent.available(l.id,'publisher')){
  assert.throws(()=>FalajProduction.build(l.id,'worksheet'),/Content unavailable/);continue;
 }
 for(const kind of FalajProduction.kinds){
  const r=FalajProduction.build(l.id,kind);
  assert.ok(FalajProductionReview.validate(r),l.id+' '+kind);
  if(['cards','plan'].includes(kind))assert.deepEqual(r.keys,[]);
  if(l.audio?.type==='browser_speech'&&['worksheet','quiz','activity','slides'].includes(kind)){
   assert.ok(r.sections.some(s=>s.title==='Teacher-led listening'));
   assert.ok(r.keys.some(k=>k.startsWith('Listening script')));
   assert.ok(!JSON.stringify(r.sections).includes(l.audio.script));
  }
  for(const fmt of ['docx','pptx','scorm']){
   const bytes=Buffer.from(FalajExport[fmt](r));
   assert.equal(bytes.readUInt32LE(0),0x04034b50);
   assert.ok(!bytes.includes(Buffer.from('Listening script — read twice')));
  }
  count++;
 }
}
const memory=new Map(),storage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k),removeItem:k=>memory.delete(k)};
const r=FalajProduction.build('FALAJ-EN-G8-EXAM-GV','worksheet');
assert.ok(r.keys.length);
FalajProductionReview.stage(storage,r);
assert.deepEqual(FalajProductionReview.take(storage,r.meta.id),{...r,keys:[]});
assert.equal(FalajProductionReview.take(storage,r.meta.id),null);
FalajProductionReview.stage(storage,r);
assert.equal(FalajProductionReview.take(storage,'another-lesson'),null);
assert.throws(()=>FalajProductionReview.stage(storage,{...r,sections:[]}),/غير صالحة/);
console.log(count+' production resource combinations validated; Office and SCORM generated for every combination');
