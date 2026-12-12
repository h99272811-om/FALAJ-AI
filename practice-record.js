/* FALAJ V1.0 — local practice evidence contract, not authenticated grades */
(function(root){
"use strict";
const key="falaj.practice.v1", sources=["writing","games","assessment"], skills=["listening","reading","writing","speaking","grammar","vocabulary","mixed"];
function validate(x){
 if(!x||typeof x!=="object"||Array.isArray(x))throw Error("Invalid evidence");
 const str=(v,n)=>typeof v==="string"&&v.trim().length>0&&v.length<=n;
 if(!str(x.id,100)||!str(x.learner,100)||!str(x.activity,160)||!sources.includes(x.source)||!skills.includes(x.skill)||!Number.isInteger(x.grade)||x.grade<1||x.grade>12||!Number.isFinite(x.score)||!Number.isFinite(x.max)||x.max<=0||x.score<0||x.score>x.max||!str(x.createdAt,40)||!Number.isFinite(Date.parse(x.createdAt)))throw Error("Invalid evidence fields");
 const out={id:x.id,learner:x.learner,activity:x.activity,source:x.source,skill:x.skill,grade:x.grade,score:x.score,max:x.max,createdAt:new Date(x.createdAt).toISOString(),status:"practice",verified:false};
 if(x.phase!=null){if(x.source!=="assessment"||!["exam","recovery","reassessment"].includes(x.phase)||!/^assessment-[a-zA-Z0-9_-]{1,70}$/.test(x.id)|| (x.phase==="exam"?x.parentId!=null:typeof x.parentId!=="string"||!/^assessment-[a-zA-Z0-9_-]{1,70}$/.test(x.parentId)))throw Error("Invalid phase");out.phase=x.phase;out.parentId=x.parentId??null;}return out;
}
function read(store){const raw=store.getItem(key);if(raw===null)return [];const rows=JSON.parse(raw);if(!Array.isArray(rows))throw Error("Invalid local record");return rows.map(validate);}
function append(store,input){const item=validate(input),rows=read(store),old=rows.find(x=>x.id===item.id);if(old){if(JSON.stringify(old)!==JSON.stringify(item))throw Error("Conflicting evidence ID");return old;}rows.push(item);store.setItem(key,JSON.stringify(rows));return item;}
function summarize(rows,learner){const selected=rows.map(validate).filter(x=>x.learner===learner);return {attempts:selected.length,bySkill:skills.map(skill=>({skill,attempts:selected.filter(x=>x.skill===skill).length})),officialGrades:0};}
const api=Object.freeze({validate,read,append,summarize,key});
if(typeof module==="object"&&module.exports)module.exports=api;else root.FalajPracticeRecord=api;
})(typeof globalThis==="object"?globalThis:this);
