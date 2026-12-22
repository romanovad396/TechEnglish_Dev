import test from 'node:test';
import assert from 'node:assert/strict';
import account,{serveAccount,config} from '../netlify/functions/account.mjs';
import fs from 'node:fs';
const origin='https://techenglish-test.netlify.app';
const req=(data,opts={})=>new Request(origin+'/api/account',{
  method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data),...opts
});

test('only the stable HTTPS origin may use accounts',async()=>{
  let calls=0;
  const accountHandler=()=>{calls++;throw Error();};
  for(const request of [
    req({}, {headers:{origin:'https://other.example','content-type':'application/json'}}),
    req({}, {headers:{'content-type':'application/json'}}),
    new Request('https://preview.netlify.app/api/account',{method:'POST',headers:{origin,'content-type':'application/json'},body:'{}'})
  ]) assert.equal((await serveAccount(request,{origin,accountHandler})).status,403);
  assert.equal((await serveAccount(req({}),{origin:'http://example.com',accountHandler})).status,503);
  assert.equal((await serveAccount(req({}),{origin:'https://example.com/path',accountHandler})).status,503);
  assert.equal(calls,0);
});
test('invalid JSON, non JSON and oversized requests fail without running backend',async()=>{
  let calls=0;
  const accountHandler=()=>{calls++;throw Error();};
  assert.equal((await serveAccount(req({},{body:'{'}),{origin,accountHandler})).status,400);
  assert.equal((await serveAccount(req({},{body:'x'.repeat(850001)}),{origin,accountHandler})).status,413);
  assert.equal((await serveAccount(req({},{headers:{origin,'content-type':'text/plain'}}),{origin,accountHandler})).status,415);
  assert.equal((await serveAccount(new Request(origin+'/api/account'),{origin,accountHandler})).status,405);
  assert.equal(calls,0);
});
test('adapter passes a verified origin and preserves multiple secure cookies and retry delay',async()=>{
  const request=req({action:'login'},{headers:{origin,'content-type':'application/json',cookie:'__Host-te_session=example'}});
  const response=await serveAccount(request,{origin,accountHandler:async(request,res,{callback})=>{
    assert.equal(callback,origin+'/account/');
    assert.equal(request.headers.host,'techenglish-test.netlify.app');
    assert.equal(request.headers.cookie,'__Host-te_session=example');
    assert.deepEqual(request.body,{action:'login'});
    res.setHeader('Set-Cookie','discard=1');
    res.setHeader('Set-Cookie',['__Host-te_session=a; HttpOnly; Secure; Path=/','__Host-te_refresh=b; HttpOnly; Secure; Path=/']);
    res.setHeader('Retry-After','60');
    return res.status(429).json({message:'Wait'});
  }});
  assert.equal(response.status,429);
  assert.deepEqual(await response.json(),{message:'Wait'});
  assert.equal(response.headers.getSetCookie().length,2);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.equal(response.headers.get('retry-after'),'60');
});
test('shared GitHub OAuth handler returns to the backup site',async()=>{
  const previous={url:process.env.SUPABASE_URL,key:process.env.SUPABASE_ANON_KEY};
  process.env.SUPABASE_URL='https://db.example';
  process.env.SUPABASE_ANON_KEY='example-anon-key';
  try{
    const response=await serveAccount(req({action:'github'}),{origin});
    assert.equal(response.status,200);
    const result=new URL((await response.json()).url);
    assert.equal(result.origin,'https://db.example');
    assert.equal(result.searchParams.get('redirect_to'),origin+'/account/');
    assert.equal(result.searchParams.get('code_challenge_method'),'s256');
    assert.match(response.headers.getSetCookie()[0],/__Host-te_pkce=.*HttpOnly; Secure; SameSite=Lax; Path=\//);
  }finally{
    for(const [key,val] of [['SUPABASE_URL',previous.url],['SUPABASE_ANON_KEY',previous.key]]){
      if(val===undefined)delete process.env[key];else process.env[key]=val;
    }
  }
});
test('Netlify exposes the existing same-origin API route and preserves page CSP',()=>{
  assert.ok(config.path.includes('/api/account'));
  const v=JSON.parse(fs.readFileSync('vercel.json','utf8'));
  const n=fs.readFileSync('netlify.toml','utf8');
  const policy=v.headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
  assert.ok(n.includes(JSON.stringify(policy)));
});
