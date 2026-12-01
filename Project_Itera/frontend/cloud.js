// Optional cloud client. No service-role key belongs in this file.
export class IteraCloud {
 constructor(url,key){const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co'))throw Error('Use your HTTPS Supabase project URL');this.url=u.origin;this.key=key;this.session=null;this.onSession=()=>{};}
 async request(path,method='GET',body,authenticated=true){const headers={apikey:this.key,'Content-Type':'application/json'};if(authenticated){if(!this.session)throw Error('Sign in first');headers.Authorization='Bearer '+this.session.access_token;}const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);try{const r=await fetch(this.url+path,{method,headers,signal:controller.signal,...(body===undefined?{}:{body:JSON.stringify(body)})});const raw=await r.text();let data;try{data=raw?JSON.parse(raw):null;}catch{throw Error('Unexpected cloud response ('+r.status+')');}if(!r.ok)throw Error(data?.message||data?.msg||data?.error_description||'Cloud request failed ('+r.status+')');return data;}catch(e){if(e.name==='AbortError')throw Error('Connection timed out; local changes retained');throw e;}finally{clearTimeout(timeout);}}
 async signIn(email,password){this.session=await this.request('/auth/v1/token?grant_type=password','POST',{email,password},false);this.onSession(this.session);return this.session.user;}
 async googleSignIn(redirectTo){
 const bytes=crypto.getRandomValues(new Uint8Array(32));
 const encode=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const verifier=encode(bytes);
 const challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 sessionStorage.setItem('itera-pkce-verifier',verifier);
 const query=new URLSearchParams({provider:'google',redirect_to:redirectTo,code_challenge:challenge,code_challenge_method:'s256'});
 location.assign(this.url+'/auth/v1/authorize?'+query);
 }
 async exchangeCode(code){
 const verifier=sessionStorage.getItem('itera-pkce-verifier');
 if(!verifier)throw Error('Google login must be completed in the same browser tab.');
 this.session=await this.request('/auth/v1/token?grant_type=pkce','POST',{auth_code:code,code_verifier:verifier},false);
 sessionStorage.removeItem('itera-pkce-verifier');
 this.onSession(this.session);
 return this.session.user;
 }
 async signUp(email,password){return this.request('/auth/v1/signup','POST',{email,password},false);}
 async refresh(){if(!this.session)throw Error('Sign in first');if(this.session.expires_at&&this.session.expires_at>Date.now()/1000+60)return;this.session=await this.request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:this.session.refresh_token},false);this.onSession(this.session);}
 async pull(){await this.refresh();const rows=await this.request('/rest/v1/itera_state?select=version,payload');return rows[0]||{version:0,payload:null};}
 async push(expected,payload){await this.refresh();return this.request('/rest/v1/rpc/itera_save','POST',{expected,data:payload});}
 signOut(){this.session=null;}
}
