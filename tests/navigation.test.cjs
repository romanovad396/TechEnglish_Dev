const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/../public/nav.js','utf8');

function fixture({stored='en',pathname='/',nodes=[]}={}){
 const store=new Map([['te-nav',stored]]);
 const events=[],observers=[];
 const element=(text='',{tagName='DIV',dataset={},attrs={},excluded=false}={})=>{
  const values=new Map(Object.entries(attrs));
  const n={nodeType:1,tagName,dataset,childNodes:[],isConnected:true,
   querySelectorAll(){return []},matches(){return true},closest(){return excluded?this:null},
   setAttribute(k,v){values.set(k,v)},getAttribute(k){return values.get(k)??null},
   hasAttribute(k){return values.has(k)},addEventListener(){},
   get textContent(){return this.childNodes.map(t=>t.data).join('')},
   set textContent(v){this.childNodes=[{nodeType:3,data:v,parentElement:this}]},
   get value(){return values.get('value')??this.textContent},
   set value(v){values.set('value',v)}
  };n.textContent=text;return n;
 };
 const all=nodes.map(x=>element(x.text,x));
 const toggle=element(),header={prepend(){},append(){}};
 const root={dataset:{},lang:'en'};
 const document={body:{},documentElement:root,createElement:()=>toggle,
  querySelector:s=>s==='.header-right,header nav'?header:null,
  querySelectorAll:s=>s.startsWith('a[hreflang')?[]:all};
 const location={pathname,assigned:null,assign(p){this.assigned=p}};
 const window={dispatchEvent:e=>events.push(e)};
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 class MutationObserver{constructor(fn){observers.push(fn)}observe(){}}
 class CustomEvent{constructor(type,options){this.type=type;this.detail=options.detail}}
 new Function('window','document','localStorage','location','MutationObserver','CustomEvent',code)(window,document,storage,location,MutationObserver,CustomEvent);
 return {window,document,location,all,toggle,store,events,observers};
}

test('EN/RU switching is reversible, persisted, and does not alter options or answer content',()=>{
 const {window,document,all,toggle,store,events}=fixture({nodes:[
  {text:'My workspace'},{text:' Correct '},{text:'All skills',tagName:'OPTION'},
  {text:'Correct',excluded:true},{text:'Task 2 of 10'},{text:'Original',dataset:{ru:'Перевод'}},
  {text:'',attrs:{placeholder:'Write in English…',title:'Switch theme'}},
 ]});
 const [home,correct,goal,answer,task,explicit,input]=all;
 assert.equal(document.documentElement.lang,'en');
 toggle.onclick();
 assert.equal(window.TENav.language(),'ru');
 assert.equal(store.get('te-nav'),'ru');
 assert.equal(home.textContent,'Моя учебная панель');
 assert.equal(correct.textContent,' Верно ');
 assert.equal(goal.textContent,'Все навыки');
 assert.equal(goal.value,'All skills');
 assert.equal(answer.textContent,'Correct');
 assert.equal(task.textContent,'Задание 2 из 10');
 assert.equal(explicit.textContent,'Перевод');
 assert.equal(input.getAttribute('placeholder'),'Напиши по-английски…');
 assert.equal(events.at(-1).detail.language,'ru');
 toggle.onclick();
 assert.equal(home.textContent,'My workspace');
 assert.equal(correct.textContent,' Correct ');
 assert.equal(goal.value,'All skills');
 assert.equal(explicit.textContent,'Original');
 assert.equal(input.getAttribute('title'),'Switch theme');
});

test('dynamic feedback and changed attributes keep their own English originals',()=>{
 const {window,all,toggle,observers}=fixture({stored:'ru',nodes:[{text:'Correct',attrs:{'aria-label':'Use light theme'}}]});
 const node=all[0];
 assert.equal(node.textContent,'Верно');
 node.textContent='Review your answer';
 observers[0]([{target:node,addedNodes:node.childNodes,type:'childList'}]);
 assert.equal(node.textContent,'Проверь свой ответ');
 node.setAttribute('aria-label','Use dark theme');
 observers[0]([{target:node,type:'attributes'}]);
 assert.equal(node.getAttribute('aria-label'),'Включить тёмную тему');
 toggle.onclick();
 assert.equal(node.textContent,'Review your answer');
 assert.equal(node.getAttribute('aria-label'),'Use dark theme');
 assert.equal(window.TENav.t('Unknown user text'),'Unknown user text');
});
test('the Russian landing page persists Russian, but switching to English navigates to the English landing page',()=>{
 const {document,location,toggle,store}=fixture({pathname:'/ru/'});
 assert.equal(store.get('te-nav'),'ru');
 assert.equal(document.documentElement.lang,'ru');
 toggle.onclick();
 assert.equal(store.get('te-nav'),'en');
 assert.equal(location.assigned,'/');
});
