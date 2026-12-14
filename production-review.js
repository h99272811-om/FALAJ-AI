(function(root){
"use strict";
const key='falaj.production.publisher.v1';
const kinds=['plan','worksheet','cards','quiz','slides','activity'];
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
function validate(r){
 const m=r?.meta;
 if(!m||!text(m.id,120)||![8,9].includes(m.grade)||![1,2].includes(m.term)||!kinds.includes(m.kind)||!text(m.title,180)||!text(m.pages,500)||!text(m.status,120))return false;
 return Array.isArray(r.sections)&&r.sections.length>0&&r.sections.length<=30&&r.sections.every(s=>s&&text(s.title,180)&&Array.isArray(s.lines)&&s.lines.length>0&&s.lines.length<=200&&s.lines.every(l=>text(l,6000)))&&Array.isArray(r.keys)&&r.keys.length<=200&&r.keys.every(k=>text(k,16000));
}
function inspect(r,baseline){
 const findings=[];const add=(code,severity,message)=>findings.push({code,severity,message});
 if(!validate(r)){add('structure','block','حقول فارغة أو بنية غير صالحة.');return {findings,pass:false}}
 const norm=v=>v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 const seen=new Set();for(const sec of r.sections){for(const line of sec.lines){const n=norm(line);if(seen.has(n))add('duplicate','block','بند مكرر: '+line.slice(0,80));seen.add(n);if(/\b(undefined|null|lorem ipsum|TODO)\b/i.test(line))add('placeholder','block','نص غير مكتمل: '+line.slice(0,80));if(line.length>1800)add('layout','warning','بند طويل؛ افحص تقسيم الصفحات والشرائح.');}}
 if(baseline){for(const k of ['id','grade','term','kind','pages','source'])if(r.meta[k]!==baseline.meta[k])add('reference','block','تغيرت بيانات المرجع أو التصنيف: '+k);
 if(r.keys.length!==baseline.keys.length)add('key-count','block','عدد بنود مفتاح المعلم لا يطابق الأصل.');
 if(JSON.stringify(r.sections)!==JSON.stringify(baseline.sections)||JSON.stringify(r.keys)!==JSON.stringify(baseline.keys))add('edited','warning','تغيرت المهام أو المفاتيح؛ يلزم التحقق اليدوي من المعنى والإجابات.');
 }else add('reference','warning','لا تتوفر نسخة أصلية للمقارنة.');
 if(r.keys.some(k=>r.sections.some(s=>s.lines.some(l=>norm(l)===norm(k)))))add('key-leak','block','يوجد بند مطابق لمفتاح المعلم في نسخة الطالب.');
 const all=r.sections.flatMap(s=>s.lines).join(' ');
 if(!/\bsupport\b/i.test(all)||!/\bstretch\b/i.test(all))add('differentiation','warning','لا يظهر دعم وإثراء صريحان؛ تحقق من ملاءمة التمايز لنوع المورد.');
 add('academic','manual','تحقق من صحة المحتوى والأهداف والإجابات والمصدر؛ الفحص الآلي لا يحكم على صحتها الدلالية.');
 add('visual','manual','راجع وضوح الخط وتوزيع الصفحات والشرائح في التطبيق الأصلي.');
 return {findings,pass:!findings.some(f=>f.severity==='block')};
}
function snapshot(r){return JSON.stringify(r)}
function stage(store,r){
 if(!validate(r))throw Error('بيانات المورد غير صالحة.');
 const student={meta:r.meta,sections:r.sections,keys:[]};
 const item=JSON.stringify({createdAt:Date.now(),student});
 if(item.length>500000)throw Error('المورد أكبر من حد النقل المحلي.');
 store.setItem(key,item);
}
function take(store,id){
 const raw=store.getItem(key);
 if(!raw)return null;
 store.removeItem(key);
 if(raw.length>500000)return null;
 try {
  const {createdAt,student}=JSON.parse(raw);
  return Number.isFinite(createdAt)&&Date.now()>=createdAt&&Date.now()-createdAt<=300000&&validate(student)&&student.meta.id===id&&student.keys.length===0?student:null;
 }catch{return null}
}
root.FalajProductionReview=Object.freeze({validate,inspect,snapshot,stage,take});
})(typeof window==='undefined'?globalThis:window);
