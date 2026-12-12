(function(root){"use strict";
const d=root.FalajCurriculum;
function get(id){const lesson=d.lessons.find(x=>x.id===id);if(!lesson)return null;const course=d.courses.find(x=>x.id===lesson.course);if(!course)return null;return {lesson,course}}
function available(id,engine){const x=get(id);return x&&["teacher_review_required","approved"].includes(x.lesson.status)&&x.lesson.engines.includes(engine)?x:null}
function questions(id,engine){const x=available(id,engine);if(!x)return [];return x.lesson.questions.filter(q=>(q.skill!=="listening"||(engine==="assessment"&&x.lesson.audio?.type==="browser_speech"&&typeof x.lesson.audio.script==="string"&&x.lesson.audio.script.trim()))&&typeof q.q==="string"&&q.q.trim()&&Array.isArray(q.options)&&q.options.length>=2&&q.options.every(o=>typeof o==="string"&&o.trim())&&new Set(q.options.map(o=>o.trim().toLowerCase())).size===q.options.length&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length).map(q=>({t:q.q,o:q.options.slice(),a:q.answer,why:[q.feedback,q.ar].filter(Boolean).join(" — "),skill:q.skill}))}
root.FalajContent=Object.freeze({get,available,questions});
})(window);