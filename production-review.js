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
root.FalajProductionReview=Object.freeze({validate,stage,take});
})(typeof window==='undefined'?globalThis:window);
