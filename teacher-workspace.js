(function(root){"use strict";
const KEY="falaj.teacher.v2.local";
const blank=()=>({version:2,teacher:"",school:"",year:"2026/2027",classes:[],slots:[],plans:[],resources:[],evidence:[]});
const validId=s=>typeof s==="string"&&s.length>0&&s.length<=160;
function validate(s){if(!s||s.version!==2||!["teacher","school","year"].every(k=>typeof s[k]==="string"&&s[k].length<=200)||!["classes","slots","plans","resources","evidence"].every(k=>Array.isArray(s[k])&&s[k].length<=10000))throw Error("Invalid workspace");
const ids=new Set();for(const c of s.classes){if(!validId(c.id)||ids.has(c.id)||!root.FalajCurriculum.courses.some(x=>x.id===c.course)||!validId(c.section))throw Error("Invalid class");ids.add(c.id)}
const belongs=(id,lesson)=>{const c=s.classes.find(x=>x.id===id);return c&&root.FalajContent.get(lesson)?.course.id===c.course};
for(const x of s.slots)if(!ids.has(x.classId)||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isInteger(x.period)||x.period<1||x.period>12||!Number.isInteger(x.minutes)||x.minutes<20||x.minutes>90)throw Error("Invalid slot");
if(new Set(s.slots.map(x=>x.date+"|"+x.period)).size!==s.slots.length)throw Error("Duplicate timetable slot");
for(const x of s.plans)if(!belongs(x.classId,x.lessonId)||!["planned","completed"].includes(x.status)||!s.slots.some(y=>y.classId===x.classId&&y.date===x.date&&y.period===x.period))throw Error("Invalid plan");
if(new Set(s.plans.map(x=>x.date+"|"+x.period)).size!==s.plans.length)throw Error("Duplicate plan");
for(const x of s.resources)if(!root.FalajContent.get(x.lessonId)||!validId(x.title)||!["book","audio","video","document","game","web"].includes(x.kind)||!/^https:\/\//i.test(x.url)||!["student","teacher"].includes(x.audience))throw Error("Invalid resource");
for(const x of s.evidence)if(!validId(x.id)||!Number.isInteger(x.indicator)||x.indicator<1||x.indicator>13||!validId(x.note)||!["draft","documented"].includes(x.status)||!ids.has(x.classId))throw Error("Invalid evidence");
return JSON.parse(JSON.stringify(s))}
function load(store){const raw=store.getItem(KEY);return raw===null?blank():validate(JSON.parse(raw))}
function save(store,s){const safe=validate(s);store.setItem(KEY,JSON.stringify(safe));return safe}
function lessons(course,unit){return root.FalajCurriculum.lessons.filter(l=>l.course===course&&l.unit===Number(unit)&&!l.id.includes("-EXAM-")).sort((a,b)=>(a.lessonNumber??99)-(b.lessonNumber??99))}
function schedule(s,classId,orderedIds,start,end){s=validate(s);const c=s.classes.find(x=>x.id===classId);if(!c||!Array.isArray(orderedIds)||!orderedIds.length||new Set(orderedIds).size!==orderedIds.length||orderedIds.some(id=>root.FalajContent.available(id,"publisher")?.course.id!==c.course))throw Error("Choose reviewed-source lesson sequence");const used=new Set(s.plans.filter(p=>p.classId===classId).map(p=>p.lessonId));const queue=orderedIds.filter(id=>!used.has(id));const slots=s.slots.filter(x=>x.classId===classId&&x.date>=start&&x.date<=end&&!s.plans.some(p=>p.date===x.date&&p.period===x.period)).sort((a,b)=>a.date.localeCompare(b.date)||a.period-b.period);const additions=slots.slice(0,queue.length).map((x,i)=>({...x,lessonId:queue[i],status:"planned"}));return {state:validate({...s,plans:[...s.plans,...additions]}),added:additions.length,remaining:queue.slice(additions.length)}}
function prepare(id,minutes){const r=root.FalajProduction.build(id,"plan");if(!Number.isInteger(minutes)||minutes<20||minutes>90)throw Error("Invalid lesson duration");const weights=[5,8,12,10,5],times=weights.map(x=>Math.floor(x*minutes/40));for(let i=0;times.reduce((a,b)=>a+b,0)<minutes;i++)times[i%5]++;const stages=["Diagnostic and prior knowledge","Model target skill","Guided differentiated practice","Independent application","Exit ticket and feedback"];r.sections[1]={title:minutes+"-minute sequence",lines:stages.map((s,i)=>times[i]+" min — "+s)};return r}
function needs(s,today){return s.slots.filter(x=>x.date>=today&&!s.plans.some(p=>p.date===x.date&&p.period===x.period)).sort((a,b)=>a.date.localeCompare(b.date)||a.period-b.period)}
root.FalajTeacher=Object.freeze({blank,validate,load,save,lessons,schedule,prepare,needs,KEY});
})(window);