/* Local assessment interchange. No official grades or identity verification. */
(function(root){
"use strict";
function build(api,store,profile,packet){
 if(!profile||!packet||packet.schema!=="falaj.assessment.practice.v1"||packet.learner!==profile.id||packet.grade!==profile.grade||!Array.isArray(packet.rows)||!packet.rows.length||packet.rows.length>500)throw Error("Invalid packet or learner mismatch");
 const current=api.read(store), map=new Map(current.map(x=>[x.id,x])), seen=new Set();
 const rows=packet.rows.map(row=>{
 if(!row||!["exam","recovery","reassessment"].includes(row.phase)||!["listening","reading","writing","grammar","vocabulary","speaking","mixed"].includes(row.skill)||typeof row.id!=="string"||! /^[a-zA-Z0-9_-]{1,70}$/.test(row.id)||typeof row.activity!=="string"||row.activity.length>130)throw Error("Invalid assessment row");
 if(row.phase==="exam"&&row.parentId!=null)throw Error("Unexpected parent");
 if(row.phase!=="exam"&&(typeof row.parentId!=="string"||! /^[a-zA-Z0-9_-]{1,70}$/.test(row.parentId)))throw Error("Parent required");
 const id="assessment-"+row.id;
 if(seen.has(id))throw Error("Duplicate packet ID");seen.add(id);
 const item=api.validate({id,learner:profile.id,grade:profile.grade,source:"assessment",skill:row.skill,activity:row.phase+" | "+row.activity,score:row.score,max:row.max,createdAt:row.createdAt,phase:row.phase,parentId:row.parentId==null?null:"assessment-"+row.parentId});
 const old=map.get(id);if(old&&JSON.stringify(old)!==JSON.stringify(item))throw Error("Conflicting ID");map.set(id,item);return item;
 });
 for(const item of rows)if(item.phase!=="exam"){const parent=map.get(item.parentId);if(!parent||parent.learner!==item.learner||parent.grade!==item.grade||parent.skill!==item.skill||parent.phase!==(item.phase==="recovery"?"exam":"recovery")||Date.parse(parent.createdAt)>Date.parse(item.createdAt))throw Error("Invalid recovery chain");}
 const next=[...map.values()];store.setItem(api.key,JSON.stringify(next));return next.length-current.length;
}
function backup(api,store,profile){if(!profile)throw Error("Missing profile");return {schema:"falaj.practice.backup.v1",profile:{id:profile.id,grade:profile.grade},rows:api.read(store).filter(x=>x.learner===profile.id)}}
function restore(api,store,profile,packet){
 if(!profile||!packet||packet.schema!=="falaj.practice.backup.v1"||packet.profile?.id!==profile.id||packet.profile?.grade!==profile.grade||!Array.isArray(packet.rows)||packet.rows.length>10000)throw Error("Backup does not match current local profile");
 const current=api.read(store),map=new Map(current.map(x=>[x.id,x])),seen=new Set();
 for(const raw of packet.rows){const x=api.validate(raw);if(x.learner!==profile.id||x.grade!==profile.grade||seen.has(x.id))throw Error("Invalid backup row");seen.add(x.id);const old=map.get(x.id);if(old&&JSON.stringify(old)!==JSON.stringify(x))throw Error("Conflicting backup row");map.set(x.id,x)}
 for(const x of map.values())if(x.phase&&x.phase!=="exam"){const p=map.get(x.parentId);if(!p||p.learner!==x.learner||p.grade!==x.grade||p.skill!==x.skill||p.phase!==(x.phase==="recovery"?"exam":"recovery")||Date.parse(p.createdAt)>Date.parse(x.createdAt))throw Error("Invalid backup recovery chain")}
 store.setItem(api.key,JSON.stringify([...map.values()]));return map.size-current.length;
}
const api=Object.freeze({build,backup,restore});if(typeof module==="object"&&module.exports)module.exports=api;else root.FalajAssessment=api;
})(typeof globalThis==="object"?globalThis:this);
