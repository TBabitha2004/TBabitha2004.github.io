'use strict';
const key='itera-v1';
const $=id=>document.getElementById(id);
const defaults={categories:[{id:'study',name:'Study',color:'#6366f1',study:true},{id:'daily',name:'Daily work',color:'#e9a23b',study:false}],tasks:[],revisions:[],activity:[],method:'adaptive',theme:'light'};
let state;
try {state=JSON.parse(localStorage.getItem(key))||defaults;} catch {state=defaults;}
const save=()=>{localStorage.setItem(key,JSON.stringify(state));render();};
const day=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const later=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d);};
const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
const button=(text,fn)=>{const b=node('button',text);b.onclick=fn;return b;};
function render(){
 document.documentElement.style.colorScheme=state.theme;
 $('method').value=state.method;
 $('categories').replaceChildren(...state.categories.map(c=>{const o=node('option',c.name);o.value=c.id;return o;}));
 $('tasks').replaceChildren(...state.tasks.filter(t=>!t.done).map(t=>{
 const c=state.categories.find(c=>c.id===t.category);
 const li=node('li','');li.style.borderLeft='4px solid '+c.color;
 li.append(node('span',t.title+(t.due?' · '+t.due.replace('T',' '):'')),button('Done',()=>{
 if(c.study&&confirm('Schedule revision?')){const notes=prompt('Optional study notes','');state.revisions.push({id:crypto.randomUUID(),title:t.title,notes:notes||'',due:later(1),interval:1,step:0,category:c.id});}
 t.done=true;state.activity.push({date:later(0),category:c.id});save();
 }),button('Delete',()=>{if(confirm('Delete task?')){state.tasks=state.tasks.filter(x=>x.id!==t.id);save();}}));return li;}));
 $('revisions').replaceChildren(...state.revisions.map(r=>{
 const li=node('li','');li.append(node('span',r.title+' · '+r.due),button('Review',()=>{
 if(r.notes)alert(r.notes);
 const rating=prompt('Rate recall: 1 Forgot, 2 Difficult, 3 Good, 4 Easy','3');
 if(!['1','2','3','4'].includes(rating))return;
 const fixed=[1,3,7,14,30,60,90];r.step++;
 r.interval=state.method==='fixed'?fixed[Math.min(r.step,fixed.length-1)]:Math.max(1,Math.min(365,Math.round(r.interval*({1:0,2:1.2,3:2,4:3}[rating]))));
 r.due=later(r.interval);state.activity.push({date:later(0),category:r.category});save();
 }),button('Tomorrow',()=>{r.due=later(1);save();}));return li;}));
 const heat=$('heat');heat.replaceChildren();heat.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);gap:4px';
 for(let i=27;i>=0;i--){const date=later(-i);const events=state.activity.filter(a=>a.date===date);const cell=node('div',date.slice(5));cell.style.cssText='min-height:32px;border:1px solid #8885;padding:4px;border-radius:4px';cell.title=date+': '+events.length+' activities';for(const c of state.categories){const count=events.filter(a=>a.category===c.id).length;if(count){const mark=node('div',c.name+' '+count);mark.style.cssText='background:'+c.color+';color:#111;font-size:11px;overflow-wrap:anywhere';cell.append(mark);}}heat.append(cell);}
}
$('category').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);state.categories.push({id:crypto.randomUUID(),name:f.get('name').trim(),color:f.get('color'),study:f.has('study')});e.target.reset();save();};
$('task').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);state.tasks.push({id:crypto.randomUUID(),title:f.get('title').trim(),category:f.get('category'),due:f.get('due'),done:false});e.target.reset();save();};
$('theme').onclick=()=>{state.theme=state.theme==='light'?'dark':'light';save();};
$('method').onchange=e=>{state.method=e.target.value;save();};
render();
