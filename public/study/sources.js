(()=>{
'use strict';
const stop=new Set('this that these those with from your their they them have will would should could when which where what into about then than there before after also been were does each some more other only must make using used while such every very through without between because always first last'.split(' '));
const words=s=>s.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)||[];
function analyze(text){
 const lines=text.slice(0,200000).replace(/```[\s\S]*?```/g,' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^#+\s*/gm,'').split(/(?<=[.!?])\s+|[\r\n]+/).map(s=>s.trim().replace(/\s+/g,' ')).filter(s=>s.length<=240&&words(s).length>=5&&!/[<>@{}]|https?:|www\.|[^\x00-\x7F]{5}/i.test(s));
 const freq=new Map();
 for(const line of lines)for(const w of words(line))if((w.length>=4||['api','git','sql','bug','web','css'].includes(w))&&!stop.has(w))freq.set(w,(freq.get(w)||0)+1);
 const terms=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)||b.length-a.length).slice(0,60);
 const result=[],used=new Set();
 for(const line of new Set(lines)){
  const tokens=new Set(words(line));
  const key=terms.find(w=>tokens.has(w)&&!used.has(w)&&new RegExp('\\b'+w+'\\b','i').test(line));
  if(!key)continue;
  const alternatives=terms.filter(w=>!tokens.has(w)).slice(0,3);
  if(alternatives.length<2)continue;
  const gap=line.replace(new RegExp('\\b'+key+'\\b','gi'),'_____');
  result.push({line,gap,key,options:[key,...alternatives]});used.add(key);
  if(result.length===20)break;
 }
 return result;
}
const tr=(en,ru)=>window.TENav.language()==='ru'?ru:en;
const storage=()=> 'te-sources-v1:'+window.sourceOwner;
function read(){
 const list=JSON.parse(localStorage.getItem(storage())||'[]');
 if(!Array.isArray(list))throw Error();
 return list;
}
function questions(module){
 try{return read().filter(s=>s.active&&(module==null||s.module===module)).flatMap(s=>s.items.map(q=>({...q,name:s.name,module:s.module})))}
 catch{return []}
}
function mount(root){
 const modules=window.Course.sourceModules();
 root.innerHTML=`<section class="src-panel card"><h2 data-ru="Мои материалы">My materials</h2>
 <p data-ru="Вставь английский текст или выбери TXT / Markdown до 200 КБ. Укажи модуль и проверь задания перед добавлением.">Paste English text or choose a TXT or Markdown file up to 200 KB. Choose a module and review the questions before saving.</p>
 <form><label><span data-ru="Название">Title</span><input name="titleText" maxlength="70" placeholder="API basics"></label>
 <label><span data-ru="Модуль курса">Course module</span><select name="mod"></select></label>
 <label class="src-wide"><span data-ru="Файл с устройства">File from device</span><input type="file" accept=".txt,.md,.markdown" name="file"></label>
 <label class="src-wide"><span data-ru="Текст на английском">English text</span><textarea name="source" rows="5" maxlength="200000" required placeholder="A server receives requests from a client. The browser displays the response on the screen."></textarea></label>
 <p class="src-wide" data-ru="Вопросы и отрывки сохраняются только в этом браузере. На общем устройстве удали их после занятия. Используй материалы, которые вправе обрабатывать, без личных данных и секретов.">Questions and excerpts stay in this browser. Remove them after use on shared devices. Use permitted material without secrets or personal data.</p>
 <button class="limebtn" data-ru="Создать задания">Generate questions</button></form>
 <p role="status"></p><div class="src-preview"></div></section><div class="src-list"></div>`;
 const form=root.querySelector('form'),{source,file,titleText,mod}=form.elements,status=root.querySelector('[role=status]'),preview=root.querySelector('.src-preview'),list=root.querySelector('.src-list');
 const el=(parent,tag,text)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
 const button=(parent,label,fn)=>{const b=el(parent,'button',label);b.type='button';b.className='softbtn';b.onclick=fn;return b};
 modules.forEach((m,i)=>mod.add(new Option(m,i)));
 mod.value=String(Math.max(0,modules.findIndex(m=>m.startsWith(window.TENav.level()))));
 function update(fn){
 try{const all=read();fn(all);localStorage.setItem(storage(),JSON.stringify(all));renderList();return true}
 catch{status.textContent=tr('Cannot save. Check browser storage.','Не удалось сохранить. Проверь хранилище браузера.');return false}
 }
 function renderList(){
 list.replaceChildren();
 for(const s of read()){
 const row=el(list,'article','');row.className='src-panel card';
 el(row,'h3',s.name);el(row,'p',modules[s.module]+' · '+tr('Questions','Заданий')+' · '+s.items.length);
 const actions=el(row,'div','');actions.className='src-actions';
 button(actions,tr('Take test','Пройти тест'),()=>window.Course.sourceTest(s));
 button(actions,s.active?tr('Pause in lessons','Отключить в уроках'):tr('Include in lessons','Включить в уроках'),()=>update(all=>{const a=all.find(x=>x.id===s.id);if(a)a.active=!a.active}));
 button(actions,tr('Delete','Удалить'),()=>{if(confirm(tr('Delete this set from this browser?','Удалить набор из браузера?')))update(all=>{const i=all.findIndex(x=>x.id===s.id);if(i>=0)all.splice(i,1)})});
 }
 }
 form.oninput=()=>{preview.replaceChildren();status.textContent=''};
 file.onchange=async()=>{
 const f=file.files[0];if(!f)return;
 source.value='';
 if(f.size>200000||!/[.](txt|md|markdown)$/i.test(f.name)){status.textContent=tr('Choose TXT or Markdown up to 200 KB.','Выбери TXT или Markdown до 200 КБ.');return}
 try{const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(file.files[0]!==f)return;source.value=text;titleText.value=f.name.replace(/\.[^.]+$/,'').slice(0,70)}
 catch{status.textContent=tr('Use UTF-8 text.','Нужен текст в кодировке UTF-8.')}
 };
 form.onsubmit=e=>{
 e.preventDefault();preview.replaceChildren();
 const items=analyze(source.value);
 if(!items.length){status.textContent=tr('Add several complete English sentences with different vocabulary.','Добавь несколько полных английских предложений с разной лексикой.');return}
 status.textContent=tr('Choose questions to add to lessons and warm-ups.','Выбери задания для уроков и разминок.');
 const checks=items.map(q=>{
 const label=el(preview,'label',''),box=el(label,'input','');box.type='checkbox';box.checked=true;
 el(label,'span',q.gap+' → '+q.key);return box});
 button(preview,tr('Save selected','Добавить выбранные'),()=>{
 const chosen=items.filter((_,i)=>checks[i].checked);if(!chosen.length){status.textContent=tr('Select a question.','Выбери задание.');return}
 if(update(all=>all.unshift({id:crypto.randomUUID(),name:titleText.value.trim()||tr('Practice','Тренировка')+' · '+new Date().toLocaleDateString(),module:+mod.value,items:chosen,active:true}))){
 preview.replaceChildren();source.value='';titleText.value='';file.value='';status.textContent=tr('Added to lessons and daily practice.','Добавлено в уроки и ежедневную практику.');list.scrollIntoView({block:'nearest'})}
 });
 };
 try{renderList()}catch{status.textContent=tr('Storage unavailable','Хранилище недоступно')}
 window.TENav.sync(root);
}
window.SourceLibrary={analyze,mount,questions};
})();
