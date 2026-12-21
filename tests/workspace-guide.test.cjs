const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/../public/study/'+name,'utf8');
test('workspace keeps trainer routes and prioritizes lessons',()=>{
 const html=read('index.html'),main=read('main.js');
 const menu=html.split('<details id="modes">')[1].split('</details>')[0];
 for(const route of ['lab/listen','team','lab','sound','universe']){
  assert.ok(menu.includes('data-page="'+route+'"'));
  assert.ok(main.includes("['"+route+"',"));
 }
 assert.ok(main.indexOf('class="hero"')<main.indexOf('id="byte-plan"'));
 assert.ok(html.indexOf('id="guest-tools"')>html.indexOf('id="saveprefs"'));
});
test('skip is scoped by owner and guide remains replayable',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 function element(){return {children:[],append(el){this.children.push(el)},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},showModal(){this.open=true},focus(){}}}
 const root=element(),doc={createElement:element,body:element(),querySelector:()=>root};
 const w={Course:{stats:()=>({completed:0})},sourceOwner:'guest'};
 new Function('window','document','localStorage',read('team.js'))(w,doc,storage);
 const guide=w.TeamLab.guide;guide(root);assert.equal(root.hidden,false);
 root.children[1].onclick();guide(root);assert.equal(root.hidden,true);
 guide(null,true);const dialog=doc.body.children[0];assert.ok(dialog.open);
 for(let i=0;i<2;i++)dialog.children.at(-1).children.at(-1).onclick();
 assert.equal(dialog.children[0].children[0].textContent,'Quick guide · 3 / 3');
 w.sourceOwner='other';guide(root);assert.equal(root.hidden,false);
});
