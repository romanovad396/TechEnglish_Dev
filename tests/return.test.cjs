const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const origin='https://techenglishdev.vercel.app';
function navigate(fetch,path='/account/',method='GET'){
 const listeners={};let result;
 const self={location:{origin},addEventListener:(k,cb)=>listeners[k]=cb};
 vm.runInNewContext(read('public/sw.js'),{self,URL,Response,fetch,AbortController,setTimeout,clearTimeout});
 listeners.fetch({request:{url:origin+path,method,mode:'navigate'},respondWith:p=>result=p});
 return result;
}
function check(html,csp){
 const script=html.match(/<script>(.*?)<\/script>/)[1];
 assert.ok(csp.includes('sha256-'+crypto.createHash('sha256').update(script).digest('base64')));
 let clean;const window={};
 vm.runInNewContext(script,{window,URLSearchParams,location:{pathname:'/account/',search:'',hash:'#access_token=fake&refresh_token=fake&type=signup'},history:{replaceState:(a,b,path)=>clean=path}});
 assert.equal(clean,'/account/');assert.equal(window.teSignupLink,true);
}
test('clean signup fragment before external resources load',()=>{
 const html=read('public/account/index.html');
 assert.ok(html.indexOf('<script>')<html.indexOf('<link'));
 for(const rule of JSON.parse(read('vercel.json')).headers.filter(h=>h.source==='/(.*)'||h.source==='/account/(.*)')){
  for(const h of rule.headers.filter(h=>h.key==='Content-Security-Policy'))check(html,h.value);
 }
});
test('a failed account navigation has a self-contained no-store recovery screen',async()=>{
 for(const fetch of [async()=>{throw Error()},async()=>new Response('',{status:503})]){
  const r=await navigate(fetch);const html=await r.text();
  assert.equal(r.headers.get('Cache-Control'),'no-store');assert.ok(html.includes('/account/?mode=login'));
  check(html,r.headers.get('Content-Security-Policy'));
 }
});
test('healthy response, API, OAuth and password reset stay intact',async()=>{
 const ok=new Response('ok');assert.equal(await navigate(async()=>ok),ok);
 for(const p of ['/api/account','/account/?code=example','/study/'])assert.equal(navigate(null,p),undefined);
 assert.equal(navigate(null,'/account/','POST'),undefined);
});
