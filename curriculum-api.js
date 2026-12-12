(function(root){"use strict";
const d=root.FalajCurriculum;
function get(id){const lesson=d.lessons.find(x=>x.id===id);if(!lesson)return null;const course=d.courses.find(x=>x.id===lesson.course);if(!course)return null;return {lesson,course}}
function available(id,engine){const x=get(id);return x&&x.lesson.status!=="source_pending"&&x.lesson.engines.includes(engine)?x:null}
function questions(id,engine){const x=available(id,engine);if(!x)return [];return x.lesson.questions.filter(q=>q.skill!=="listening"&&Array.isArray(q.options)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length).map(q=>({t:q.q,o:q.options.slice(),a:q.answer,why:[q.feedback,q.ar].filter(Boolean).join(" — "),skill:q.skill}))}
root.FalajContent=Object.freeze({get,available,questions});
})(window);