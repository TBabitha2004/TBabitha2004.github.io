// Optional cloud client. No service-role key belongs in this file.
export class IteraCloud {
 constructor(url,key){const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co'))throw Error('Use your HTTPS Supabase project URL');this.url=u.origin;this.key=key;this.session=null;this.onSession=()=>{};}
 async request(path,method='GET',body,authenticated=true){const headers={apikey:this.key,'Content-Type':'application/json'};if(authenticated){if(!this.session)throw Error('Sign in first');headers.Authorization='Bearer '+this.session.access_token;}const r=await fetch(this.url+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});const data=await r.json();if(!r.ok)throw Error(data.message||data.msg||data.error_description||'Cloud request failed');return data;}
 async signIn(email,password){this.session=await this.request('/auth/v1/token?grant_type=password','POST',{email,password},false);this.onSession(this.session);return this.session.user;}
 async signUp(email,password){return this.request('/auth/v1/signup','POST',{email,password},false);}
 async refresh(){if(!this.session)throw Error('Sign in first');if(this.session.expires_at&&this.session.expires_at>Date.now()/1000+60)return;this.session=await this.request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:this.session.refresh_token},false);this.onSession(this.session);}
 async pull(){await this.refresh();const rows=await this.request('/rest/v1/itera_state?select=version,payload');return rows[0]||{version:0,payload:null};}
 async push(expected,payload){await this.refresh();return this.request('/rest/v1/rpc/itera_save','POST',{expected,data:payload});}
 signOut(){this.session=null;}
}
