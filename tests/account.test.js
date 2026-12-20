import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/account.js';

process.env.SUPABASE_URL='https://example.test';
process.env.SUPABASE_ANON_KEY='placeholder';
const email='student@example.test',password='a long test phrase';
const tokens={access_token:'testAccess',refresh_token:'testRefresh',expires_in:1800};
async function invoke(body,cookie='',responses=[],origin='https://school.test'){
 const calls=[],headers={};
 const res={statusCode:200,setHeader(k,v){headers[k]=v},status(code){this.statusCode=code;return this},json(value){this.payload=value}};
 const realFetch=global.fetch;
 try{
  global.fetch=async(url,opts)=>{
   calls.push({url,opts});const [data,status=200,headers={}]=responses.shift()||[{},500];
   return Response.json(data,{status,headers});
  };
  await handler({method:'POST',headers:{cookie,origin,host:'school.test','content-type':'application/json'},body},res);
  return {...res,calls,cookies:headers['Set-Cookie']};
 }finally{global.fetch=realFetch;}
}
test('guest cannot read or save private data or use cloud quota',async()=>{
 for(const action of ['session','save','mentor']){
  const r=await invoke({action});assert.equal(r.statusCode,401);assert.equal(r.calls.length,0);
 }
});
test('reject cross-origin and invalid requests before upstream calls',async()=>{
 assert.equal((await invoke({action:'login'},'',[],'https://other.test')).statusCode,403);
 const r=await invoke({action:'register',email,password:'short',firstName:'A'});
 assert.equal(r.statusCode,400);assert.equal(r.calls.length,0);
});
test('existing passwords still work and tokens stay in secure cookies',async()=>{
 const r=await invoke({action:'login',email,password:'oldPass1'},'',[[tokens]]);
 assert.deepEqual(r.payload,{signedIn:true});
 for(const c of r.cookies.slice(0,2))assert.match(c,/^__Host-te_.*HttpOnly; Secure; SameSite=Lax; Path=\//);
});
test('refresh and read only the current account',async()=>{
 const r=await invoke({action:'session'},'__Host-te_refresh=example',[[tokens],[{id:'a',email}],[[]]]);
 assert.equal(r.payload.accountId,'a');assert.equal(r.calls[1].opts.headers.Authorization,'Bearer testAccess');
 assert.match(r.calls[2].url,/user_id=eq.a/);
});
test('no cross-account writes and no silent conflicts',async()=>{
 const body={action:'save',data:{},accountId:'a',version:1};
 const stale=await invoke(body,'__Host-te_session=example',[[{id:'b'}]]);
 assert.equal(stale.statusCode,409);assert.equal(stale.calls.length,1);
 const conflict=await invoke(body,'__Host-te_session=example',[[{id:'a'}],[[]]]);
 assert.equal(conflict.statusCode,409);
});
test('recovery requires same-browser verifier and server exchange',async()=>{
 const body={action:'reset',code:'sample',password};
 assert.equal((await invoke(body)).statusCode,400);
 const sent=await invoke({action:'recover',email},'',[[{}]]);
 const secret=sent.cookies[0].split(';')[0];
 const r=await invoke(body,secret,[[tokens],[{}],[{}]]);
 assert.equal(r.payload.ok,true);assert.equal(r.calls[1].opts.method,'PUT');
 assert.equal(r.calls[1].opts.headers.Authorization,'Bearer testAccess');
 assert.equal((await invoke(body,secret,[[{},400]])).statusCode,400);
});
test('logout expires all cookies even when provider cannot revoke',async()=>{
 const r=await invoke({action:'logout'},'__Host-te_session=example',[[{},503]]);
 assert.equal(r.payload.revoked,false);assert(r.cookies.every(c=>c.includes('Max-Age=0')));
});
test('public signup options depend on provider configuration and verified email delivery',async()=>{
 const settings={external:{email:true,github:true},disable_signup:false};
 delete process.env.AUTH_EMAIL_READY;
 const initial=await invoke({action:'githubStatus'},'',[[settings]]);
 assert.deepEqual(initial.payload,{enabled:true,emailReady:false,allowSignup:true});
 process.env.AUTH_EMAIL_READY='true';
 const enabled=await invoke({action:'githubStatus'},'',[[settings]]);
 assert.equal(enabled.payload.emailReady,true);
 delete process.env.AUTH_EMAIL_READY;
});

test('signup reports SMTP outages without leaking provider details',async()=>{
 const r=await invoke({action:'register',email,password,firstName:'A'},'',[[{error_code:'unexpected_failure',msg:'525 Unauthorized IP address'},500]]);
 assert.equal(r.statusCode,503);assert.equal(r.payload.code,'email_delivery');
 assert.doesNotMatch(JSON.stringify(r.payload),/525|Unauthorized IP/);
 assert.match(r.calls[0].url,/signup\?redirect_to=/);
 assert.equal(r.cookies,undefined);
});
test('login handles incorrect credentials and unconfirmed email differently',async()=>{
 for(const code of ['invalid_credentials','email_not_confirmed']){
  const r=await invoke({action:'login',email,password},'',[[{error_code:code},400]]);
  assert.equal(r.statusCode,400);assert.equal(r.payload.code,code);assert.equal(r.cookies,undefined);
 }
});
test('resend accepts only a valid email and reports success generically',async()=>{
 const invalid=await invoke({action:'resend',email:'bad'});assert.equal(invalid.statusCode,400);assert.equal(invalid.calls.length,0);
 const sent=await invoke({action:'resend',email},'',[[{}]]);
 assert.equal(sent.payload.ok,true);assert.match(sent.calls[0].url,/resend\?redirect_to=/);
 assert.deepEqual(JSON.parse(sent.calls[0].opts.body),{type:'signup',email});
 const missing=await invoke({action:'resend',email},'',[[{error_code:'user_not_found'},404]]);
 assert.deepEqual(missing.payload,sent.payload);
 const limited=await invoke({action:'resend',email},'',[[{error_code:'over_email_send_rate_limit'},429]]);
 assert.equal(limited.statusCode,429);
 const failed=await invoke({action:'resend',email},'',[[{msg:'SMTP failure'},500]]);
 assert.equal(failed.statusCode,503);assert.equal(failed.payload.code,'email_delivery');
});
test('successful signup waits for confirmation without setting a session',async()=>{
 const r=await invoke({action:'register',email,password,firstName:'A'},'',[[{id:'pending'}]]);
 assert.deepEqual(r.payload,{signedIn:false});assert.equal(r.cookies,undefined);
 const duplicate=await invoke({action:'register',email,password,firstName:'A'},'',[[{error_code:'user_already_exists'},422]]);
 assert.deepEqual(duplicate.payload,r.payload);
});

const mentorBody={action:'mentor',prompt:'Explain the present perfect.',accountId:'a'};
const mentorCookie='__Host-te_session=example';
async function mentorEnv(fn,withBackup=false){
 const before=[process.env.MENTOR_API_KEY,process.env.GROQ_API_KEY];
 process.env.MENTOR_API_KEY='test-key';
 if(withBackup)process.env.GROQ_API_KEY='backup-key';
 else delete process.env.GROQ_API_KEY;
 try{return await fn();}finally{
  for(const [i,name] of ['MENTOR_API_KEY','GROQ_API_KEY'].entries()){
   if(before[i]===undefined)delete process.env[name];else process.env[name]=before[i];
  }
 }
}
test('upstream free AI limit is distinct from user quota and is not retried',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{error:{message:'provider-specific details'}},429,{'Retry-After':'120'}]]);
 assert.equal(response.statusCode,429);assert.equal(response.payload.code,'mentor_provider_rate_limit');
 assert.equal(response.payload.retryAfter,120);assert.equal(response.calls.length,3);
 assert.doesNotMatch(JSON.stringify(response.payload),/provider-specific details/);
 const request=JSON.parse(response.calls[2].opts.body);
 assert.equal(request.model,'openrouter/free');assert.equal(request.provider.data_collection,'deny');
}));
test('user limit stops before contacting an AI provider',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[false]]);
 assert.equal(response.statusCode,429);assert.equal(response.payload.code,'mentor_user_rate_limit');assert.equal(response.calls.length,2);
}));
test('consented reserve can answer when the free primary returns 429',async()=>mentorEnv(async()=>{
 const response=await invoke({...mentorBody,allowGroq:true},mentorCookie,[[{id:'a'}],[true],[{},429],[{choices:[{message:{content:'Use have plus a past participle.'}}]}]]);
 assert.equal(response.payload.provider,'Groq');assert.match(response.calls[3].url,/api\.groq\.com/);
 assert.equal(JSON.parse(response.calls[2].opts.body).model,'openrouter/free');
 assert.equal(JSON.parse(response.calls[3].opts.body).model,'openai/gpt-oss-20b');
},true));
test('no Groq call without explicit cloud reserve consent',async()=>mentorEnv(async()=>{
 const response=await invoke({...mentorBody,allowGroq:false},mentorCookie,[[{id:'a'}],[true],[{},429]]);
 assert.equal(response.payload.code,'mentor_provider_rate_limit');assert.equal(response.calls.length,3);
 assert.equal(response.payload.retryAfter,60);
},true));
