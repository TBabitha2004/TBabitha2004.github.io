const assert=require('node:assert/strict');
(async()=>{
 const fs=require('node:fs');
 const source=fs.readFileSync(__dirname+'/cloud.js','utf8');
 const {IteraCloud}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const client=new IteraCloud('https://example.supabase.co','test-key');
 let saved=0;
 client.onSession=()=>saved++;
 global.fetch=async()=>new Response(JSON.stringify({user:{id:'test'},access_token:'a',refresh_token:'r',expires_at:0}));
 await client.signIn('test@example.com','password');
 assert.equal(saved,1);
 await client.refresh();
 assert.equal(saved,2);
 global.fetch=async()=>new Response('invalid response',{status:502});
 await assert.rejects(()=>client.pull(),/Unexpected cloud response/);
 client.signOut();
 assert.equal(client.session,null);
 console.log('Cloud client tests passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
