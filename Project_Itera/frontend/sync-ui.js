import {IteraCloud} from './cloud.js';
const $=id=>document.getElementById(id), store=window.iteraStore;
let client=null, account=null, busy=false, timer=null, generation=0;
const status=t=>$('cloudStatus').textContent=t;
const metaKey=()=> 'itera-sync-meta-'+account;
const snapshot=()=>{const s=store.read();delete s.notified;return s;};
const fingerprint=s=>JSON.stringify(s);
function meta(){try{return JSON.parse(localStorage.getItem(metaKey())||'null');}catch{return null;}}
function remember(version,payload){localStorage.setItem(metaKey(),JSON.stringify({version,fingerprint:fingerprint(payload)}));}
async function sync(){
 if(!client||busy||!navigator.onLine)return;
 busy=true;$('sync').disabled=true;$('logout').disabled=true;
 try{
 const remote=await client.pull(), local=snapshot(), previous=meta();
 const changed=!previous||previous.fingerprint!==fingerprint(local);
 const remoteChanged=!previous||previous.version!==remote.version;
 if(!remote.payload){const v=await client.push(0,local);remember(v,local);}
 else if(remoteChanged&&changed){
 const empty=!previous&&local.tasks.length===0&&local.revisions.length===0&&local.activity.length===0;
 if(empty||fingerprint(local)===fingerprint(remote.payload)){store.replace(remote.payload);remember(remote.version,remote.payload);}
 else {const choice=prompt('Sync conflict. Type CLOUD to replace this device, DEVICE to replace cloud, or cancel to keep both unchanged. Export backups first.','');if(choice==='CLOUD'){store.replace(remote.payload);remember(remote.version,remote.payload);}else if(choice==='DEVICE'){const v=await client.push(remote.version,local);remember(v,local);}else{status('Conflict unresolved. Both copies retained.');return;}}
 }else if(remoteChanged){store.replace(remote.payload);remember(remote.version,remote.payload);}
 else if(changed){const v=await client.push(remote.version,local);remember(v,local);}
 status('Synced · '+new Date().toLocaleTimeString());
 }catch(e){status('Sync pending: '+e.message);}finally{busy=false;$('sync').disabled=!client;$('logout').disabled=!client;}
}
function queue(){clearTimeout(timer);if(client)timer=setTimeout(sync,1200);}
async function login(register){if(busy||client)return;const form=$('cloudForm');if(!form.reportValidity())return;busy=true;const f=new FormData(form);try{const c=new IteraCloud(f.get('url'),f.get('key'));if(register){await c.signUp(f.get('email'),f.get('password'));status('Registration submitted. Confirm your email if required, then sign in.');return;}const user=await c.signIn(f.get('email'),f.get('password'));account=user.id;client=c;store.switchAccount(account);form.hidden=true;$('logout').disabled=false;$('sync').disabled=false;status('Signed in');}catch(e){status(e.message);}finally{form.elements.password.value='';busy=false;}if(client)await sync();}
$('cloudForm').onsubmit=e=>{e.preventDefault();login(false);};$('signup').onclick=()=>login(true);$('sync').onclick=sync;
$('logout').onclick=()=>{if(busy)return;clearTimeout(timer);client.signOut();client=null;account=null;store.switchAccount(null);$('cloudForm').hidden=false;$('sync').disabled=true;$('logout').disabled=true;status('Signed out. Account data remains on this device.');};
window.addEventListener('itera-change',queue);window.addEventListener('online',sync);setInterval(()=>{if(client&&navigator.onLine)sync();},60000);
