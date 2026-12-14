const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const w={},ctx=vm.createContext({window:w,TextEncoder,TextDecoder});for(const f of ['curriculum-index.js','curriculum-api.js','production-engine.js','production-export.js','noor-quality.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const {FalajCurriculum:d,FalajContent:c,FalajProduction:p,FalajExport:e,FalajNoorQuality:q}=w;let count=0;
for(const l of d.lessons.filter(l=>c.available(l.id,'publisher')))for(const k of p.kinds){const v=e.scorm(p.build(l.id,k));assert.equal(q.inspectZip(v).ok,true,l.id+' '+k);count++}
const sample=e.scorm(p.build('FALAJ-EN-G8-EXAM-GV','worksheet'));for(const bad of [new Uint8Array(40),sample.slice(0,-1),e.docx(p.build('FALAJ-EN-G8-EXAM-GV','worksheet'))])assert.equal(q.inspectZip(bad).ok,false);
const corrupted=sample.slice();corrupted[0]=0;assert.equal(q.inspectZip(corrupted).ok,false);
console.log(count+' SCORM ZIP preflights and four malformed/non-SCORM rejection cases passed');