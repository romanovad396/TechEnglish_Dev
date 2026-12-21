const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=readFileSync(join(__dirname,'../public/study/mentor.js'),'utf8');

class Element {
 constructor(){this.dataset={};this.attrs={};this.items=[];this.value='';this.open=false;this._text='';}
 set textContent(value){this.items=[];this._text=String(value);}
 get textContent(){return this._text+this.items.map(x=>x.textContent).join('');}
 append(...nodes){this.items.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k]??null;}
 addEventListener(){}
 focus(){}
 showModal(){this.open=true;}
 close(){this.open=false;}
 set innerHTML(_){
  this.nodes=Object.fromEntries(['.tm-mode','.tm-status','.tm-model','.tm-cloud','.tm-send','.tm-log','.tm-close','.tm-chips','.tm-intro','form','textarea'].map(k=>[k,new Element()]));
  this.nodes.form.querySelector=()=>this.nodes.textarea;
 }
 querySelector(key){return this.nodes[key];}
}
function setup(handler){
 let now=100000;
 class Clock extends Date{static now(){return now}}
 const calls=[],dialog=new Element();
 const document={documentElement:{dataset:{nav:'ru'}},createElement:tag=>tag==='dialog'?dialog:new Element(),body:new Element(),activeElement:null};
 const window={
  Course:{stats:()=>({level:'B1'})},guestMode:false,confirm:()=>true,
  TENav:{sync(node){if(node.dataset.ru)node.textContent=node.dataset.ru;}},
  accountRequest:async(body)=>{calls.push(body);return handler(calls.length);}
 };
 vm.runInNewContext(source,{window,document,Date:Clock,matchMedia:()=>({matches:true}),AbortController,AbortSignal,setTimeout:()=>0,clearTimeout:()=>{}});
 window.openMentor();
 const $=key=>dialog.querySelector(key);
 const step=()=>new Promise(resolve=>setImmediate(resolve));
 const send=async question=>{$('textarea').value=question;$('form').onsubmit({preventDefault(){}});await step();};
 const answers=()=>$('.tm-log') .items.filter(x=>x.className==='tm-msg tm-assistant');
 return {window,calls,$,send,answers,advance:ms=>{now+=ms}};
}
test('free provider 429 falls back to the bilingual guide and waits before another request',async()=>{
 const ui=setup(n=>{
  if(n===1)throw Object.assign(new Error('Rate limited'),{status:429,code:'mentor_provider_rate_limit',retryAfter:90});
  return {provider:'Cloudflare · Gemma 4',text:JSON.stringify({text:'Use an before a vowel sound.',translation:'Используй an перед гласным звуком.'})};
 });
 ui.$('.tm-cloud').onclick();
 assert.equal(ui.$('.tm-mode').textContent,'Облачный ИИ');
 await ui.send('Explain the difference between Present Perfect and Past Simple using programming examples.');
 assert.equal(ui.$('.tm-mode').textContent,'Справочник');
 assert.match(ui.$('.tm-status').textContent,/Достигнут лимит/);
 assert.match(ui.answers()[0].textContent,/I have fixed the login bug/);
 assert.match(ui.answers()[0].textContent,/I fixed the login bug yesterday/);
 assert.match(ui.answers()[0].items[0].textContent,/Справочник/);
 await ui.answers()[0].items[2].onclick();
 assert.match(ui.answers()[0].textContent,/Я исправил ошибку входа вчера/);
 ui.$('.tm-cloud').onclick();
 assert.equal(ui.calls.length,1);
 assert.equal(ui.$('.tm-mode').textContent,'Справочник');
 ui.advance(100000);
 ui.$('.tm-cloud').onclick();
 await ui.send('Explain articles with API.');
 assert.equal(ui.calls.length,2);
 assert.equal(ui.calls[1].allowCloudflare,true);
 assert.doesNotMatch(ui.calls[1].prompt,/I fixed the login bug yesterday/);
 assert.match(ui.answers()[1].textContent,/Cloudflare · Gemma 4/);
 assert.match(ui.answers()[1].textContent,/Use an before a vowel sound/);
});
test('grading safely returns unverified when the cloud is rate limited',async()=>{
 const ui=setup(()=>{throw Object.assign(new Error('Rate limited'),{status:429});});
 ui.$('.tm-cloud').onclick();
 const response=await ui.window.TechMentor.grade({answer:'Alternative',reference:'Original',prompt:'Write a sentence.',level:'A1'});
 assert.equal(response.correct,null);assert.equal(response.source,'local');
 assert.equal(ui.$('.tm-mode').textContent,'Справочник');
 assert.equal(ui.calls.length,1);
 await ui.window.TechMentor.grade({answer:'Another',reference:'Original'});
 assert.equal(ui.calls.length,1);
});

test('provider authentication failure is described without exposing upstream details',async()=>{
 const ui=setup(()=>{throw Object.assign(new Error('secret-provider-detail'),{status:503,code:'mentor_provider_auth',retryAfter:60});});
 ui.$('.tm-cloud').onclick();
 await ui.send('Explain Present Perfect.');
 assert.equal(ui.$('.tm-mode').textContent,'Справочник');
 assert.match(ui.$('.tm-status').textContent,/Ошибка доступа к облачному ИИ/);
 assert.doesNotMatch(ui.$('.tm-status').textContent,/secret-provider-detail/);
 assert.equal(ui.calls.length,1);
});

test('API definition does not fall back to an unrelated article rule',async()=>{
 const ui=setup(()=>{throw Object.assign(Error('network'),{status:503,code:'mentor_provider_network'});});
 ui.$('.tm-cloud').onclick();await ui.send('What is an API?');
 assert.match(ui.$('.tm-status').textContent,/не смог установить соединение/);
 assert.match(ui.answers()[0].textContent,/Application Programming Interface/);
 assert.doesNotMatch(ui.answers()[0].textContent,/При первом упоминании/);
 await ui.answers()[0].items[2].onclick();assert.match(ui.answers()[0].textContent,/Application Programming Interface/);
 await ui.send('Explain articles with API.');
 assert.match(ui.answers()[1].textContent,/a or an|артикл|При первом упоминании|гласн/i);
});
