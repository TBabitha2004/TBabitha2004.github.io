(function(root){'use strict';
const fixed=[1,3,7,14,30,60,90];
function day(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
function addDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return day(d);}
function next(r,method,rating,today){if(![1,2,3,4,5].includes(rating))throw Error('Invalid rating');const current=Math.max(0,Math.min(6,Math.floor(r.step||0)));const normal=current<6?fixed[current+1]-fixed[current]:90;const interval=rating===1?1:rating===2?Math.min(2,normal):rating===3?Math.max(1,Math.ceil(normal/2)):normal;const step=rating>=4?current+1:current;return {...r,step,interval,due:addDays(today,interval),lastReviewed:today};}
const api={day,addDays,next};if(typeof module!=='undefined')module.exports=api;else root.IterScheduler=api;
})(globalThis);