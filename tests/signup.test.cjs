const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../public/'+p,'utf8');
async function mount(result,signup=false){
 const nodes={},calls=[];let now=100000,tick;
 const get=k=>nodes[k]??={value:'',dataset:{},setAttribute(){},focus(){},addEventListener(k,f){this[k]=f}};
 const form=get('form');
 form.elements={firstName:get('first'),lastName:get('last'),email:get('email'),password:get('password')};
 form.querySelectorAll=()=>[get('[type=submit]'),get('#switch')];
 const request=async p=>{
  if(p.action==='session')throw {status:401};
  if(p.action==='githubStatus')return {enabled:true,allowSignup:true,emailReady:true};
  calls.push(p);return result();
 };
 vm.runInNewContext(read('account.js').replace(/^import .*$/m,''),{document:{querySelector:get},window:{teSignupLink:signup,TENav:{sync(){},language:()=> 'ru'}},location:{search:'?mode=register',hash:''},request,URLSearchParams,setInterval:f=>tick=f,Date:{now:()=>now}});
 await new Promise(r=>setImmediate(r));
 if(signup)return {get,calls};
 assert.equal(get('#registration').hidden,false);
 get('email').value='person@example.test';get('password').value='a long testing phrase';get('first').value='Test';
 return {get,calls,send:()=>form.onsubmit({preventDefault(){}}),advance:n=>{now+=n*1000;tick()}};
}
test('signup prevents double submits, keeps address, clears password and allows resend after timeout',async()=>{
 const {get,calls,send,advance}=await mount(()=>({signedIn:false}));
 await Promise.all([send(),send()]);await send();assert.equal(calls.length,1);
 assert.equal(get('password').value,'');assert.ok(get('[type=submit]').disabled);
 advance(61);assert.equal(get('[type=submit]').disabled,false);await send();
 assert.equal(calls[1].action,'resend');assert.equal(calls[1].email,calls[0].email);
 get('#switch').onclick();assert.equal(get('[type=submit]').disabled,false);
});
test('429 countdown is address-specific, network errors leave form usable',async()=>{
 const a=await mount(()=>{throw {status:429,retryAfter:34}});
 await a.send();assert.match(a.get('#waitMail').textContent,/34/);
 a.get('email').value='other@example.test';a.get('email').input();assert.equal(a.get('[type=submit]').disabled,false);
 const b=await mount(()=>{throw Error('Connection interrupted. Please try again.')});
 await b.send();assert.equal(b.get('email').readOnly,false);assert.equal(b.get('[type=submit]').disabled,false);
});
test('both landing pages offer direct login and signup and offline illustration needs no fetch',()=>{
 for(const p of ['index.html','ru/index.html'])for(const mode of ['login','register'])assert.ok(read(p).includes('/account/?mode='+mode));
 assert.match(read('offline.html'),/<svg/);assert.doesNotMatch(read('offline.html'),/src=/);
});

test('signup confirmation shows a welcome screen without opening a session',async()=>{
 const {get,calls}=await mount(()=>{},true);
 assert.equal(get('#confirmed').hidden,false);
 assert.equal(get('#registration').hidden,true);
 get('#welcomeLogin').onclick();
 assert.equal(get('#confirmed').hidden,true);
 assert.deepEqual(calls,[]);
});
