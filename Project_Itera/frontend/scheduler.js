(function(root){'use strict';
const fixed=[1,3,7,14,30,60,90];
function day(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
function addDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return day(d);}
function next(r,method,rating,today){if(![1,2,3,4].includes(rating))throw Error('Invalid rating');const step=(r.step||0)+1;const interval=method==='fixed'?Math.max(1,fixed[Math.min(step,6)]-fixed[Math.min(step-1,6)]||90):Math.max(1,Math.min(365,Math.round((r.interval||1)*[0,0,1.2,2,3][rating])));return {...r,step,interval,due:addDays(today,interval),lastReviewed:today};}
const api={day,addDays,next};if(typeof module!=='undefined')module.exports=api;else root.IterScheduler=api;
})(globalThis);