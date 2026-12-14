(function(){"use strict";
const K="falaj.local.learner.v1";
function profile(){const x=JSON.parse(localStorage.getItem(K)||"null");return x&&typeof x.id==="string"&&Number.isInteger(x.grade)&&x.grade>=1&&x.grade<=12?x:null}
function create(grade){if(!Number.isInteger(grade)||grade<1||grade>12)throw Error("اختر الصف");const p={id:crypto.randomUUID(),grade};localStorage.setItem(K,JSON.stringify(p));return p}
function save(data){const p=profile();if(!p)throw Error("أنشئ ملفًا تدريبيًا محليًا أولًا");return FalajPracticeRecord.append(localStorage,{...data,learner:p.id,grade:p.grade})}
window.FalajLocal=Object.freeze({profile,create,save});
})();