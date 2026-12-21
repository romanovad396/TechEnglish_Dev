const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const js=fs.readFileSync(__dirname+'/../public/study/session.js','utf8');
function setup(access){
 function el(tag){return {tag,children:[],setAttribute(){},append(n){this.children.push(n)},replaceChildren(){this.children=[]},showModal(){},focus(){},add(){}}}
 const doc={createElement:el,body:el('body')},calls=[];
 let deleted=false;
 const mount=new Function('document','window','Option',js.slice(js.indexOf('function management('),js.indexOf('function signedIn('))+';return management')(doc,{TENav:{language:()=> 'en'}},class {});
 mount(async body=>{
  calls.push(body);
  if(body.action==='accountAccess')return access;
  if(body.action==='adminSummary')return {users:1,newWeek:1,progress:1,feedbackCount:1,feedback:[{message:'<b>Test</b>',created_at:'2026-01-01',topic:'Idea'}]};
  return {deleted:true};
 },()=>{deleted=true});
 const walk=n=>[n,...n.children.flatMap(walk)];
 return {find:q=>walk(doc.body).find(n=>n.textContent===q||n.tag===q),calls,deleted:()=>deleted};
}
test('delete dialog requires exact typed confirmation and prevents repeat submission',async()=>{
 const a=setup({recent:true,admin:false});await Promise.resolve();
 a.find('Delete my account…').onclick();
 const input=a.find('input'),submit=a.find('Delete permanently');
 for(const value of ['','delete','DELETE ']){input.value=value;input.oninput();assert.equal(submit.disabled,true);await submit.onclick()}
 assert.equal(a.calls.length,1);
 input.value='DELETE';input.oninput();assert.equal(submit.disabled,false);
 await Promise.all([submit.onclick(),submit.onclick()]);assert.equal(a.calls.length,2);assert.equal(a.deleted(),true);
});
test('older sessions cannot open destructive controls',async()=>{
 const a=setup({recent:false,admin:false});await Promise.resolve();
 assert.equal(a.find('Delete my account…'),undefined);
 assert.equal(a.find('Admin dashboard'),undefined);
});
test('admin view only renders feedback as text',async()=>{
 const a=setup({recent:true,admin:true});await Promise.resolve();
 assert.equal(a.find('Delete my account…'),undefined);
 await a.find('Admin dashboard').onclick();
 assert.equal(a.find('<b>Test</b>').tag,'p');assert.equal(a.calls.length,2);
});
