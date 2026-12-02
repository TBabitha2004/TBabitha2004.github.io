import {IteraCloud} from './cloud.js';
const $=id=>document.getElementById(id), store=window.iteraStore;
let client=null, account=null, busy=false, timer=null, initialFingerprint='', queued=false;
const sessionKey='itera-session-v1', optInKey='itera-cloud-enabled';
function persistSession(){if(client&&account&&client.session)localStorage.setItem(sessionKey,JSON.stringify({url:client.url,key:client.key,session:client.session,account}));}
const status=t=>$('cloudStatus').textContent=t;
const metaKey=()=> 'itera-sync-meta-'+account;
const snapshot=()=>{const s=store.read();delete s.notified;return s;};
const canonical=s=>Array.isArray(s)?s.map(canonical):s&&typeof s==='object'?Object.fromEntries(Object.keys(s).sort().map(k=>[k,canonical(s[k])])):s;
const fingerprint=s=>JSON.stringify(canonical(s));
function meta(){try{return JSON.parse(localStorage.getItem(metaKey())||'null');}catch{return null;}}
function backupLocal(payload){localStorage.setItem('itera-conflict-backup-'+account,JSON.stringify({savedAt:new Date().toISOString(),payload}));}
function remember(version,payload){localStorage.setItem(metaKey(),JSON.stringify({version,fingerprint:fingerprint(payload)}));}
async function sync(){
 if(!client)return;if(busy){queued=true;return;}if(!navigator.onLine){status('Offline · changes saved on this device');return;}
 busy=true;$('sync').disabled=true;$('logout').disabled=true;
 try{
 const remote=await client.pull(), local=snapshot(), previous=meta();
 localStorage.setItem(sessionKey,JSON.stringify({url:client.url,key:client.key,session:client.session,account}));
 const changed=!previous||previous.fingerprint!==fingerprint(local);
 const remoteChanged=!previous||previous.version!==remote.version;
 if(!remote.payload){const v=await client.push(0,local);remember(v,local);}
 else if(remoteChanged&&changed){
 const empty=!previous&&fingerprint(local)===initialFingerprint;
 if(empty||fingerprint(local)===fingerprint(remote.payload)){if(fingerprint(snapshot())!==fingerprint(local)){queued=true;return;}store.replace(remote.payload);remember(remote.version,remote.payload);}
 else {const choice=prompt('Sync conflict. Type CLOUD to replace this device, DEVICE to replace cloud, or cancel to keep both unchanged. Export backups first.','');if(choice==='CLOUD'){backupLocal(local);store.replace(remote.payload);remember(remote.version,remote.payload);}else if(choice==='DEVICE'){backupLocal(remote.payload);const v=await client.push(remote.version,local);remember(v,local);}else{status('Conflict unresolved. Both copies retained.');return;}}
 }else if(remoteChanged){if(fingerprint(snapshot())!==fingerprint(local)){queued=true;status('Local edits pending; cloud update deferred');return;}store.replace(remote.payload);remember(remote.version,remote.payload);}
 else if(changed){const v=await client.push(remote.version,local);remember(v,local);}
 if(fingerprint(snapshot())!==meta()?.fingerprint){queued=true;status('Local changes pending synchronization');}else status('Synced · '+new Date().toLocaleTimeString());
 }catch(e){status('Sync pending: '+e.message);}finally{busy=false;$('sync').disabled=!client;$('logout').disabled=!client;if(queued){queued=false;queue();}}
}
function queue(){clearTimeout(timer);if(!client)return;if(busy){queued=true;return;}timer=setTimeout(sync,1200);}
async function login(register){if(busy||client)return;const form=$('cloudForm');if(!form.reportValidity())return;busy=true;const f=new FormData(form);try{const c=new IteraCloud(f.get('url'),f.get('key'));if(register){await c.signUp(f.get('email'),f.get('password'));status('Registration submitted. Confirm your email if required, then sign in.');return;}const user=await c.signIn(f.get('email'),f.get('password'));account=user.id;client=c;localStorage.setItem(optInKey,'yes');client.onSession=persistSession;localStorage.setItem(sessionKey,JSON.stringify({url:c.url,key:c.key,session:c.session,account}));store.switchAccount(account);initialFingerprint=fingerprint({categories:[{id:'study',name:'Study',color:'#6366f1',study:true},{id:'daily',name:'Daily work',color:'#e9a23b',study:false}],tasks:[],revisions:[],activity:[],method:'adaptive',theme:'light',accent:'#6366f1',revisionNotify:true,taskNotify:false,quietStart:'',quietEnd:'',exams:[]});form.hidden=true;$('logout').disabled=false;$('sync').disabled=false;status('Signed in');}catch(e){status(e.message);}finally{if(client||register)form.elements.password.value='';busy=false;}if(client)await sync();}
$('cloudForm').onsubmit=e=>{e.preventDefault();login(false);};$('signup').onclick=()=>login(true);$('sync').onclick=sync;
$('logout').onclick=()=>{if(busy)return;clearTimeout(timer);client.signOut();localStorage.removeItem(sessionKey);localStorage.removeItem(optInKey);client=null;account=null;store.switchAccount(null);$('cloudForm').hidden=false;$('sync').disabled=true;$('logout').disabled=true;status('Signed out. Account data remains on this device.');};
window.addEventListener('itera-change',queue);window.addEventListener('online',sync);window.addEventListener('offline',()=>{if(client)status('Offline · changes saved on this device');});window.addEventListener('focus',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});setInterval(()=>{if(client&&navigator.onLine&&!document.hidden)sync();},15000);

try{const saved=JSON.parse(localStorage.getItem(sessionKey)||'null');if(localStorage.getItem(optInKey)==='yes'&&saved?.session?.user?.id===saved?.account&&saved?.account){client=new IteraCloud(saved.url,saved.key);client.session=saved.session;account=saved.account;client.onSession=persistSession;initialFingerprint=fingerprint({categories:[{id:'study',name:'Study',color:'#6366f1',study:true},{id:'daily',name:'Daily work',color:'#e9a23b',study:false}],tasks:[],revisions:[],activity:[],method:'adaptive',theme:'light',accent:'#6366f1',revisionNotify:true,taskNotify:false,quietStart:'',quietEnd:'',exams:[]});store.switchAccount(account);$('cloudForm').hidden=true;$('logout').disabled=false;$('sync').disabled=false;status(navigator.onLine?'Restoring session…':'Offline · changes saved on this device');if(navigator.onLine)sync();}}catch(e){status('Session restore failed. Sign in again.');}

if(!client&&localStorage.getItem(sessionKey)){status('Personal mode active. Sign in to recover your previous account data.');}
const recoveryButton=document.createElement('button');recoveryButton.type='button';recoveryButton.textContent='Download conflict recovery backup';$('logout').after(recoveryButton);recoveryButton.onclick=()=>{if(!account){alert('Sign in to access account recovery backups.');return;}const raw=localStorage.getItem('itera-conflict-backup-'+account);if(!raw){alert('No conflict recovery backup available.');return;}try{const backup=JSON.parse(raw);const url=URL.createObjectURL(new Blob([JSON.stringify(backup.payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='itera-recovery-'+backup.savedAt.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){alert('Unable to export recovery backup: '+e.message);}};

const googleButton=document.createElement('button');
googleButton.type='button';googleButton.textContent='Sign in with Google';
// Google OAuth is retained for future configuration; not exposed in personal mode.
// $('cloudForm').append(googleButton);
googleButton.onclick=async()=>{if(busy||client)return;try{const f=new FormData($('cloudForm'));const c=new IteraCloud(f.get('url'),f.get('key'));await c.googleSignIn(location.origin+location.pathname);}catch(e){status(e.message);}};
(async()=>{const params=new URLSearchParams(location.search);const code=params.get('code');if(!code||!sessionStorage.getItem('itera-pkce-verifier'))return;if(client){status('Sign out before switching accounts.');return;}busy=true;try{const f=new FormData($('cloudForm'));const c=new IteraCloud(f.get('url'),f.get('key'));const user=await c.exchangeCode(code);account=user.id;client=c;localStorage.setItem(optInKey,'yes');client.onSession=persistSession;persistSession();store.switchAccount(account);initialFingerprint=fingerprint({categories:[{id:'study',name:'Study',color:'#6366f1',study:true},{id:'daily',name:'Daily work',color:'#e9a23b',study:false}],tasks:[],revisions:[],activity:[],method:'adaptive',theme:'light',accent:'#6366f1',revisionNotify:true,taskNotify:false,quietStart:'',quietEnd:'',exams:[]});$('cloudForm').hidden=true;params.delete('code');history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));}catch(e){status('Google sign-in failed: '+e.message);}finally{busy=false;}if(client)sync();})();

const personalButton=document.createElement('button');
personalButton.type='button';personalButton.textContent='Copy account data to personal mode';
$('logout').after(personalButton);
personalButton.onclick=()=>{
 if(!account||busy){alert('Sign in first and wait for synchronization to finish.');return;}
 if(!confirm('Copy your current account data to personal mode? Any existing personal-mode data will be backed up on this device. Cloud data will remain unchanged.'))return;
 try{
 const payload=store.read();
 const previous=localStorage.getItem('itera-v1');
 if(previous)localStorage.setItem('itera-personal-before-copy',previous);
 localStorage.setItem('itera-v1',JSON.stringify(payload));
 $('logout').click();
 status('Account data copied to personal mode. Cloud data unchanged.');
 }catch(e){status('Copy failed: '+e.message);}
};

const personalRecovery=document.createElement('button');
personalRecovery.type='button';
personalRecovery.textContent='Download previous personal data';
$('export').after(personalRecovery);
personalRecovery.onclick=()=>{
 const raw=localStorage.getItem('itera-personal-before-copy');
 if(!raw){alert('No previous personal-mode backup available.');return;}
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='itera-personal-recovery.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
