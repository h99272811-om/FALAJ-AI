(function(root){"use strict";
const KEY="falaj.exam.session.v1",parts=["L1","L2","GV","R1","R2","W1","W2"];
function limits(g){if(g!==8&&g!==9)throw Error("Invalid grade");return {L1:5,L2:5,GV:10,R1:g===8?5:4,R2:g===8?5:6,W1:5,W2:5}}
function load(){const v=JSON.parse(sessionStorage.getItem(KEY)||"null");return v&&typeof v.id==="string"&&v.results&&[8,9].includes(v.grade)?v:null}
function active(g){const v=load();return v?.grade===g?v:null}
function start(g){limits(g);const v={id:crypto.randomUUID(),grade:g,results:{},startedAt:Date.now()};sessionStorage.setItem(KEY,JSON.stringify(v));return v}
function record(id,g,part,r){const v=active(g),max=limits(g)[part];if(!v||v.id!==id||!parts.includes(part))throw Error("Invalid session");if(!Number.isInteger(r.score)||!Number.isInteger(r.pending)||r.score<0||r.pending<0||r.score+r.pending>max)throw Error("Invalid score");if(part.startsWith("W")&&(r.score!==0||r.pending!==5||!Array.isArray(r.responses)||r.responses.length!==1||!r.responses[0].trim()))throw Error("Writing requires review");if(part!=="R2"&&!part.startsWith("W")&&r.pending!==0)throw Error("Invalid pending score");v.results[part]={score:r.score,pending:r.pending,responses:Array.isArray(r.responses)?r.responses.map(s=>String(s).slice(0,20000)):null};sessionStorage.setItem(KEY,JSON.stringify(v));return v}
function summary(v){const max=limits(v.grade);let score=0,pending=0,submitted=0,unattempted=0;for(const p of parts){const r=v.results[p];if(r){submitted++;score+=r.score;pending+=r.pending}else unattempted+=max[p]}return {score,pending,submitted,unattempted,total:40,complete:submitted===7,final:false}}
root.FalajExam=Object.freeze({active,start,record,summary,limits,parts});
})(window);