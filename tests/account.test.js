import test from 'node:test';
import assert from 'node:assert/strict';
import {handleAccount,requestCloudAI} from '../api/account.js';
import {EventEmitter} from 'node:events';
const handler=(req,res)=>handleAccount(req,res,{providerRequest:(...args)=>fetch(...args)});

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
   if(data instanceof Error)throw data;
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

const mentorBody={action:'mentor',prompt:'Explain the present perfect.',accountId:'a',allowCloudflare:true};
const mentorCookie='__Host-te_session=example';
const envNames=['CLOUDFLARE_ACCOUNT_ID','CLOUDFLARE_API_TOKEN','MENTOR_API_KEY','GROQ_API_KEY'];
async function mentorEnv(fn,withBackup=false){
 const before=envNames.map(name=>process.env[name]);
 process.env.CLOUDFLARE_ACCOUNT_ID='a'.repeat(32);
 process.env.CLOUDFLARE_API_TOKEN='test-key';
 process.env.MENTOR_API_KEY='retired-key';
 if(withBackup)process.env.GROQ_API_KEY='backup-key';
 else delete process.env.GROQ_API_KEY;
 try{return await fn();}finally{
  for(const [i,name] of envNames.entries()){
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
 assert.equal(request.model,undefined);assert.equal(request.response_format,undefined);
 assert.equal(request.chat_template_kwargs.enable_thinking,false);
 assert.equal(request.max_completion_tokens,700);assert.equal(request.store,false);
 assert.equal(response.calls[2].url,'https://api.cloudflare.com/client/v4/accounts/'+('a'.repeat(32))+'/ai/run/@cf/google/gemma-4-26b-a4b-it');
 assert.equal(response.calls[2].opts.headers.Authorization,'Bearer test-key');
}));
test('user limit stops before contacting an AI provider',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[false]]);
 assert.equal(response.statusCode,429);assert.equal(response.payload.code,'mentor_user_rate_limit');assert.equal(response.calls.length,2);
}));
test('consented reserve can answer when the free primary returns 429',async()=>mentorEnv(async()=>{
 const response=await invoke({...mentorBody,allowGroq:true},mentorCookie,[[{id:'a'}],[true],[{},429],[{choices:[{message:{content:'Use have plus a past participle.'}}]}]]);
 assert.equal(response.payload.provider,'Groq');assert.match(response.calls[3].url,/api\.groq\.com/);
 assert.match(response.calls[2].url,/\/ai\/run\/@cf\/google\/gemma-4-26b-a4b-it$/);
 assert.equal(JSON.parse(response.calls[3].opts.body).model,'openai/gpt-oss-20b');
},true));
test('no Groq call without explicit cloud reserve consent',async()=>mentorEnv(async()=>{
 const response=await invoke({...mentorBody,allowGroq:false},mentorCookie,[[{id:'a'}],[true],[{},429]]);
 assert.equal(response.payload.code,'mentor_provider_rate_limit');assert.equal(response.calls.length,3);
 assert.equal(response.payload.retryAfter,60);
},true));

test('Cloudflare handles a bilingual structured mentor answer',async()=>mentorEnv(async()=>{
 const reply=JSON.stringify({text:'I have fixed the bug.',translation:'Я исправил ошибку.'});
 const response=await invoke({...mentorBody,prompt:'Return only JSON with two string fields: text and translation. Explain Present Perfect.'},mentorCookie,[[{id:'a'}],[true],[{success:true,result:{choices:[{message:{content:reply},finish_reason:'stop'}]}}]]);
 assert.equal(response.statusCode,200);assert.equal(response.payload.provider,'Cloudflare · Gemma 4');assert.equal(response.payload.text,reply);
 const body=JSON.parse(response.calls[2].opts.body);assert.equal(body.response_format,undefined);
 assert(!JSON.stringify(body).includes('retired-key'));assert(!JSON.stringify(body).includes('accountId'));
}));
test('Cloudflare grading accepts only structured boolean output',async()=>mentorEnv(async()=>{
 const body={...mentorBody,prompt:'Return only JSON with boolean correct and string explanation. Judge grammar.'};
 const valid=await invoke(body,mentorCookie,[[{id:'a'}],[true],[{choices:[{message:{content:'{"correct":true,"explanation":"Correct grammar."}'}}]}]]);
 assert.equal(valid.statusCode,200);assert.equal(JSON.parse(valid.calls[2].opts.body).max_completion_tokens,300);
 const invalid=await invoke(body,mentorCookie,[[{id:'a'}],[true],[{choices:[{message:{content:'{"correct":"yes","explanation":"Correct."}'}}]}]]);
 assert.equal(invalid.statusCode,503);assert.equal(invalid.calls.length,3);
}));
test('Cloudflare daily allowance failure waits until the next UTC day',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{errors:[{code:3036,message:'daily allocation exhausted'}]},429]]);
 const reset=new Date();reset.setUTCHours(24,0,0,0);
 assert.equal(response.statusCode,429);assert.equal(response.payload.code,'mentor_provider_quota');
 assert(Math.abs(response.payload.retryAfter-Math.ceil((reset.getTime()-Date.now())/1000))<=2);
 assert.equal(response.calls.length,3);
}));
test('legacy clients cannot send student data to Cloudflare without fresh consent',async()=>mentorEnv(async()=>{
 const {allowCloudflare,...legacy}=mentorBody;
 const response=await invoke(legacy,mentorCookie,[[{id:'a'}]]);
 assert.equal(response.statusCode,503);assert.equal(response.payload.code,'mentor_unconfigured');assert.equal(response.calls.length,1);
}));
test('missing Cloudflare configuration never uses the retired OpenRouter key',async()=>mentorEnv(async()=>{
 delete process.env.CLOUDFLARE_API_TOKEN;
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}]]);
 assert.equal(response.statusCode,503);assert.equal(response.payload.code,'mentor_unconfigured');assert.equal(response.calls.length,1);
}));
test('provider failure is not retried with the same Cloudflare key',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{},502]]);
 assert.equal(response.statusCode,503);assert.equal(response.calls.length,3);
}));

test('native Workers AI response envelope supports response text',async()=>mentorEnv(async()=>{
 const response=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{success:true,result:{response:'Use have and a past participle.'}}]]);
 assert.equal(response.statusCode,200);assert.equal(response.payload.text,'Use have and a past participle.');
}));
test('native Workers AI response envelope supports structured answers',async()=>mentorEnv(async()=>{
 const body={...mentorBody,prompt:'Return only JSON with two string fields: text and translation. Explain grammar.'};
 const answer={text:'I have fixed it.',translation:'Я исправил это.'};
 const response=await invoke(body,mentorCookie,[[{id:'a'}],[true],[{success:true,result:{response:answer}}]]);
 assert.equal(response.statusCode,200);assert.deepEqual(JSON.parse(response.payload.text),answer);
}));
test('provider failure categories are safe and logs contain no provider message or credentials',async()=>mentorEnv(async()=>{
 const logs=[],original=console.warn;
 try{
  console.warn=(...args)=>logs.push(args);
  for(const [status,code,expected,success] of [[403,10000,'mentor_provider_auth',false],[403,5035,'mentor_provider_plan',false],[400,5000,'mentor_provider_request',false],[200,5000,'mentor_unavailable',false]]){
   const r=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{success,errors:[{code,message:'secret-provider-detail'}],result:{response:'not valid'}},status]]);
   assert.equal(r.statusCode,503);assert.equal(r.payload.code,expected);
   assert.doesNotMatch(JSON.stringify(r.payload),/secret-provider-detail|test-key/);
  }
  assert.equal(logs.length,4);assert.match(JSON.stringify(logs),/providerCode/);
  assert.doesNotMatch(JSON.stringify(logs),/secret-provider-detail|test-key|Explain the present perfect|example.test/);
 }finally{console.warn=original;}
}));
test('invalid structured response and unavailable quota have distinct codes',async()=>mentorEnv(async()=>{
 const body={...mentorBody,prompt:'Return only JSON with boolean correct and string explanation. Judge grammar.'};
 const invalid=await invoke(body,mentorCookie,[[{id:'a'}],[true],[{success:true,result:{response:{correct:'yes',explanation:'Yes.'}}}]]);
 assert.equal(invalid.payload.code,'mentor_provider_response');
 const quota=await invoke(body,mentorCookie,[[{id:'a'}],[{},503]]);
 assert.equal(quota.payload.code,'mentor_quota_unavailable');assert.equal(quota.calls.length,2);
}));

test('network failure returns a distinct safe code and does not retry',async()=>mentorEnv(async()=>{
 const warnings=[],original=console.warn;try{
  console.warn=(...args)=>warnings.push(args);
  const error=Object.assign(new Error('private detail test-key'),{code:'ECONNRESET'});
  const r=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[error]]);
  assert.equal(r.payload.code,'mentor_provider_network');assert.equal(r.calls.length,3);
  assert.match(JSON.stringify(warnings),/ECONNRESET/);assert.doesNotMatch(JSON.stringify(warnings),/private detail|test-key/);
 }finally{console.warn=original;}
}));
test('credentials pasted with Bearer prefix are normalized; malformed tokens are not transmitted',async()=>mentorEnv(async()=>{
 process.env.CLOUDFLARE_API_TOKEN='Bearer test-key';
 const r=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{success:true,result:{response:'Answer'}}]]);
 assert.equal(r.calls[2].opts.headers.Authorization,'Bearer test-key');
 process.env.CLOUDFLARE_API_TOKEN='test-key\na second line';
 const invalid=await invoke(mentorBody,mentorCookie,[[{id:'a'}]]);
 assert.equal(invalid.payload.code,'mentor_provider_auth');assert.equal(invalid.calls.length,1);
}));
test('provider redirect is not followed or retried',async()=>mentorEnv(async()=>{
 const r=await invoke(mentorBody,mentorCookie,[[{id:'a'}],[true],[{},307,{Location:'https://other.test/'}]]);
 assert.equal(r.payload.code,'mentor_provider_request');assert.equal(r.calls.length,3);
}));
test('native HTTPS transport sends one explicit-length request and preserves status',async()=>{
 let calls=0;
 const send=(url,options,callback)=>{
  calls++;assert.equal(url,'https://example.test/model');assert.equal(options.headers['Content-Length'],Buffer.byteLength('{"prompt":"Привет"}'));
  const req=new EventEmitter();
  req.end=body=>{
   assert.equal(body,'{"prompt":"Привет"}');
   const incoming=new EventEmitter();incoming.headers={'retry-after':'30'};incoming.statusCode=307;
   callback(incoming);incoming.emit('data',Buffer.from('{"success":false}'));incoming.emit('end');
  };return req;
 };
 const r=await requestCloudAI('https://example.test/model',{method:'POST',headers:{},body:'{"prompt":"Привет"}'},send);
 assert.equal(calls,1);assert.equal(r.status,307);assert.equal(r.ok,false);assert.equal(r.headers.get('retry-after'),'30');assert.deepEqual(await r.json(),{success:false});
});

test('reject malformed and oversized API requests before contacting Supabase',async()=>{
 for(const body of [null,[],42,'{ "action":"session" }']){
  const r=await invoke(body);assert.equal(r.statusCode,400);assert.equal(r.calls.length,0);
 }
 const r=await invoke({action:'login',extra:'x'.repeat(850001)});
 assert.equal(r.statusCode,413);assert.equal(r.calls.length,0);
});
test('only bounded string-valued progress maps can be saved',async()=>{
 const body={action:'save',accountId:'a',version:0};
 for(const data of [[],{'te-profile':{}},JSON.parse('{"__proto__":"bad"}'),{constructor:'bad'},
  {'te-profile':'x'.repeat(200001)},Object.fromEntries(Array.from({length:129},(_,i)=>['te-'+i,'x']))]){
  const r=await invoke({...body,data},'__Host-te_session=example',[[{id:'a'}]]);
  assert.equal(r.statusCode,400);assert.equal(r.calls.length,1);
 }
 const data={'te-profile':'{"first":"Анна"}','techenglish.practice.v1.docs':'{}'};
 const saved=await invoke({...body,data},'__Host-te_session=example',[[{id:'a'}],[[{version:1}]]]);
 assert.deepEqual(saved.payload,{version:1});
 assert.deepEqual(JSON.parse(saved.calls[1].opts.body).data,data);
});
test('corrupt stored progress is not silently reset or exposed to client',async()=>{
 const r=await invoke({action:'session'},'__Host-te_session=example',[[{id:'a'}],[[{data:{constructor:'bad'},version:1}]]]);
 assert.equal(r.statusCode,503);assert.equal(r.payload.data,undefined);
});
test('logout renews an expired session to revoke it when possible',async()=>{
 const r=await invoke({action:'logout'},'__Host-te_session=expired; __Host-te_refresh=refresh',[[{},401],[tokens],[{}]]);
 assert.equal(r.payload.revoked,true);
 assert.equal(r.calls.length,3);
 assert.equal(r.calls[1].opts.headers.Authorization,undefined);
 assert.equal(r.calls[2].opts.headers.Authorization,'Bearer testAccess');
 assert(r.cookies.every(c=>c.includes('Max-Age=0')));
});
test('feedback uses authenticated identity, validates input and confirms storage',async()=>{
 const body={action:'feedback',topic:'Idea',message:'Add practice',author:'forged'};
 assert.equal((await invoke(body)).statusCode,401);
 const cookie='__Host-te_session=testAccess';
 const who=[{id:'student'}];
 assert.equal((await invoke({...body,message:'   '},cookie,[who])).statusCode,400);
 const r=await invoke(body,cookie,[who,[true]]);
 assert.equal(r.payload.ok,true);
 assert.deepEqual(JSON.parse(r.calls[1].opts.body),{p_topic:'Idea',p_message:'Add practice'});
 assert.equal(r.calls[1].opts.headers.Authorization,'Bearer testAccess');
 assert.equal((await invoke(body,cookie,[who,[false]])).statusCode,429);
 assert.equal((await invoke(body,cookie,[who,[{},404]])).statusCode,503);
});

const person={id:'one',email},sessionCookie='__Host-te_session=testAccess';
const remove={action:'deleteSelf',accountId:'one',confirmation:'DELETE'};
const admin={action:'adminSummary',accountId:'one'};
const access={recent:true,admin:false};
test('management rejects guests, stale owners and cross-origin requests',async()=>{
 for(const body of [remove,admin,{action:'accountAccess',accountId:'one'}]){
  assert.equal((await invoke(body)).statusCode,401);
  assert.equal((await invoke(body,sessionCookie,[],'https://else.test')).statusCode,403);
  const stale=await invoke(body,sessionCookie,[[{id:'two'}]]);
  assert.equal(stale.statusCode,409);assert.equal(stale.calls.length,1);
 }
});
test('roles, recent login and exact confirmation are mandatory',async()=>{
 for(const [body,role,status] of [[{...admin,admin:true},access,403],[remove,{...access,admin:true},403],[remove,{...access,recent:false},403],[{...remove,confirmation:'delete'},access,400],[remove,null,401]]){
  const r=await invoke(body,sessionCookie,[[person],[role]]);
  assert.equal(r.statusCode,status);assert.equal(r.calls.length,2);
 }
});
test('summary strips author and extra fields',async()=>{
 const data={users:2,newWeek:1,progress:1,feedbackCount:1,feedback:[{topic:'Bug',message:'hello',author:'hidden',created_at:'today'}]};
 const r=await invoke(admin,sessionCookie,[[person],[{...access,admin:true}],[data]]);
 assert.equal(r.payload.users,2);assert.equal(r.payload.feedback[0].author,undefined);
 assert.match(r.calls.at(-1).url,/te_admin_summary$/);
});
test('self deletion sends no target and clears session only on success',async()=>{
 for(const [result,status,expected] of [[true,200,200],[false,200,403],[{},503,503]]){
  const r=await invoke({...remove,user_id:'two'},sessionCookie,[[person],[access],[result,status]]);
  assert.equal(r.statusCode,expected);assert.equal(Boolean(r.cookies),expected===200);
  assert.deepEqual(JSON.parse(r.calls.at(-1).opts.body),{p_confirmation:'DELETE'});
  assert.equal(r.calls.at(-1).opts.headers.Authorization,'Bearer testAccess');
  if(expected===200)assert.ok(r.cookies.some(c=>c.includes('__Host-te_session=;')));
 }
});
test('missing migration fails closed',async()=>{
 const r=await invoke(remove,sessionCookie,[[person],[{},404]]);
 assert.equal(r.statusCode,503);assert.equal(r.calls.length,2);
});

test('email cooldown respects both provider timing formats without leaking the raw error',async()=>{
 for(const [body,headers,seconds] of [[{msg:'For security purposes, you can only request this after 37 seconds.'},{},37],[{message:'private'}, {'Retry-After':'12'},12],[{msg:'private'},{},undefined]]){
  const r=await invoke({action:'resend',email},'',[[body,429,headers]]);
  assert.equal(r.statusCode,429);assert.equal(r.payload.retryAfter,seconds);
  assert.equal(r.payload.code,'rate_limited');assert.ok(!JSON.stringify(r.payload).includes('private'));
 }
});
