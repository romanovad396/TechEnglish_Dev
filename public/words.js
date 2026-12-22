(() => {
'use strict';
const cache=new Map();
const tr=(en,ru)=>window.TENav.language()==='ru'?ru:en;
const clean=s=>s.trim().replace(/\s+/g,' ').replace(/’/g,"'");
const valid=s=>/^[A-Za-z0-9][A-Za-z0-9 .'+#-]{0,63}$/.test(s);
function samples(src){
 const english=src.match(/^==\s*English\s*==[ \t]*$([\s\S]*?)(?=^==[^=]|(?![\s\S]))/m);
 if(!english)return [];
 const clips=[];
 for(const m of english[1].matchAll(/\{\{audio\|en\|([^|{}\n]+?\.(?:ogg|wav|mp3|oga|opus))([^{}]*)\}\}/gi)){
  const name=m[1].trim().replace(/_/g,' ');
  if(/[:#<>[\]]|syntheti|text.to.speech|robotic|\bTTS\b/i.test(m[0]))continue;
  const region=m[2].match(/\|a=([^|}]+)/)?.[1]||name.match(/^en-(us|uk|ca|au|nz)-/i)?.[1].toUpperCase()||'EN';
  if(!clips.some(c=>c.name===name))clips.push({name,region});
 }
 return clips.slice(0,10);
}
async function api(domain,opts,signal){
 const params=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...opts});
 const r=await fetch('https://'+domain+'/w/api.php?'+params,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Network');
 const j=await r.json();
 if(!j.query?.pages)throw Error('API');
 return j.query.pages;
}
async function lookup(term,signal){
 if(!valid(term))return [];
 if(cache.has(term))return cache.get(term);
 const preferred=groups[0].find(w=>w.toLowerCase()===term.toLowerCase());
 const variants=[...new Set([preferred||term,term,term.toLowerCase(),term.toUpperCase(),term[0].toUpperCase()+term.slice(1)])];
 const pages=await api('en.wiktionary.org',{titles:variants.join('|'),prop:'revisions',rvprop:'content',rvslots:'main',redirects:'1'},signal);
 const clips=pages.sort((a,b)=>variants.indexOf(a.title)-variants.indexOf(b.title)).filter(p=>p.title.toLowerCase()===term.toLowerCase()).map(p=>samples(p.revisions?.[0]?.slots.main.content||'')).find(a=>a.length);
 if(!clips)return [];
 const files=await api('commons.wikimedia.org',{titles:clips.map(c=>'File:'+c.name).join('|'),prop:'imageinfo',iiprop:'url|extmetadata',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl'},signal);
 const out=[];
 const audio=document.createElement('audio');
 for(const file of files){
  const info=file.imageinfo?.[0],meta=info?.extmetadata;
  if(!info?.url?.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))continue;
  const url=info.url.split('?')[0];
  if(!audio.canPlayType(/\.mp3$/i.test(url)?'audio/mpeg':/\.wav$/i.test(url)?'audio/wav':'audio/ogg'))continue;
  const artist=(meta?.Artist?.value||'').replace(/<[^>]*>/g,'').trim();
  const source='https://commons.wikimedia.org/wiki/'+encodeURIComponent(file.title);
  const license=meta?.LicenseShortName?.value||'Commons';
  const licenseUrl=meta?.LicenseUrl?.value?.replace(/^http:/,'https:');
  const region=clips.find(c=>c.name.toLowerCase()===file.title.slice(5).toLowerCase())?.region||'EN';
  out.push({url,artist,source,license,licenseUrl,region});
 }
 if(out.length){if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(term,out)}
 return out;
}
const groups=[["AI","API","ASCII","Android","BIOS","Bluetooth","CPU","CSS","FAQ","FTP","Google","HTML","IP","IT","Internet","JSON","Java","JavaScript","Linux","Microsoft","OS","Python","RAM","SQL","URL","USB","WAN","Wi-Fi","Windows"],["algorithm","application","argument","array","binary","bit","boolean","branch","bug","byte","class","clone","code","command","commit","compile","compiler","computer","constant","debug","developer","dictionary","directory","disk","engineer","error","exception","export","file","folder","fork","framework","function","hardware","heap","import","input","integer","interpreter","kernel","keyboard","library","list","loop","memory","merge","method","module","monitor","mouse","object","output","package","parameter","pointer","process","processor","program","programming","pull","push","queue","recursion","reference","release","repository","screen","script","set","shell","software","source","stack","storage","string","syntax","tag","terminal","thread","tuple","type","user","variable","version"],["access","address","architecture","asynchronous","authentication","authorization","automation","backup","browser","buffer","build","button","cache","callback","client","close","cloud","cluster","component","configuration","connection","container","cookie","crash","data","database","delete","deployment","desktop","device","digital","domain","download","edit","encryption","event","execute","firewall","identity","index","install","instance","integration","interface","laptop","latency","link","load","network","open","password","patch","performance","pipeline","port","privacy","promise","protocol","proxy","query","remote","request","response","router","run","save","schema","security","select","server","session","socket","switch","system","table","test","token","transaction","unit","update","upload","virtual","website","wireless"],["analysis","answer","available","business","career","challenge","change","check","colleague","communicate","company","compare","create","customer","deadline","decision","deliver","design","development","different","difficult","discuss","document","documentation","education","efficient","email","engineering","example","experience","explain","feature","feedback","fix","idea","important","improve","interview","issue","knowledge","learn","listen","manager","mathematics","meeting","message","office","opportunity","organize","plan","possible","prepare","presentation","problem","product","progress","project","question","read","reliable","report","research","review","schedule","science","share","solution","speak","success","support","task","team","technology","understand","useful","work","write"],["English","apple","ask","beautiful","best","better","book","bread","bring","buy","call","car","chair","choose","city","coffee","come","country","day","desk","do","door","drink","drive","eat","enjoy","evening","family","find","finish","first","food","forget","friend","game","give","go","good","happy","health","hear","hello","help","home","interesting","know","language","large","last","left","light","like","live","look","make","market","meet","money","month","morning","music","name","need","new","night","number","orange","people","play","please","price","quick","rain","receive","remember","right","road","room","say","school","see","sell","send","sentence","sleep","slow","small","snow","sorry","sound","start","stop","story","strong","sun","take","talk","tea","tell","thank","think","time","today","tomorrow","train","travel","try","university","voice","wait","walk","want","watch","water","weather","week","welcome","window","word","world","year","yesterday"]];
let current;
function mount(host,externalSearch=false){
 current?.destroy();
 host.className='word-studio';host.dataset.noI18n='';
 let controller,playing,recorder,blob,recorded,timer,generation=0,last='',recording=0;
 let playback=0,preparedURL,listenAbort,analysisAbort;
 function add(parent,tag,text='',cls=''){
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
 }
 function btn(parent,label,fn){
  const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
 }
 function link(parent,label,url){
  const a=add(parent,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
 }
 function pause(){
  ++playback;listenAbort?.abort();playing?.pause();playing=null;
  if(preparedURL){URL.revokeObjectURL(preparedURL);preparedURL=null}
 }
 function clearRecording(){
  ++recording;analysisAbort?.abort();recorded=null;clearTimeout(timer);
  if(recorder){recorder.onstop=null;if(recorder.state==='recording')recorder.stop();recorder.stream.getTracks().forEach(x=>x.stop());recorder=null}
  if(blob){URL.revokeObjectURL(blob);blob=null}
 }
 function reset(){
  ++generation;controller?.abort();pause();clearRecording();
 }
 function capture(parent,player,clip,term,quiz){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
   add(parent,'small',tr('Repeat aloud. Recording unavailable in this browser.','Повтори вслух. Запись в этом браузере недоступна.'));return;
  }
  const line=add(parent,'div','','ws-row');
  const label=tr('● Record myself','● Записать себя');
  const start=btn(line,label,async()=>{
   if(recorder?.state==='recording'){clearTimeout(timer);recorder.stop();return}
   pause();clearRecording();const id=recording;
   start.disabled=true;replay.hidden=true;check.hidden=true;feedback.replaceChildren();
   try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(id!==recording||!host.isConnected){stream.getTracks().forEach(t=>t.stop());return}
    try{recorder=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
    const parts=[];
    recorder.ondataavailable=e=>parts.push(e.data);
    recorder.onstop=()=>{
     stream.getTracks().forEach(t=>t.stop());
     if(id!==recording)return;
     recorded=new Blob(parts,{type:recorder.mimeType});blob=URL.createObjectURL(recorded);
     start.textContent=label;replay.hidden=false;check.hidden=quiz;player.disabled=false;clearTimeout(timer);
    };
    recorder.start();start.textContent=tr('■ Stop','■ Остановить');player.disabled=true;
    timer=setTimeout(()=>{if(id===recording&&recorder.state==='recording')recorder.stop()},10000);
   }catch{clearRecording();note.textContent=tr('Microphone unavailable. Repeat aloud.','Нет доступа к микрофону. Повтори вслух.')}
   finally{start.disabled=false}
  });
  const replay=btn(line,tr('▶ My voice','▶ Мой голос'),()=>{pause();playing=new Audio(blob);playing.play().catch(()=>{})});replay.hidden=true;
  const check=btn(line,tr('Compare sounds · AI','Сравнить звуки · ИИ'),async()=>{
   if(!recorded)return;
   if(analysisAbort){analysisAbort.abort();analysisAbort=null;return}
   pause();const reference=clip(),voice=recorded,task=new AbortController(),id=recording;
   analysisAbort=task;feedback.replaceChildren();check.textContent=tr('Cancel','Отмена');
   start.disabled=true;replay.disabled=true;player.disabled=true;
   const status=add(feedback,'p',tr('Preparing local speech analysis…','Подготовка локальной проверки…'));
   try{
    const {assess,tips}=await import('/practice-phones.mjs');
    const result=await assess(reference.url,voice,term,reference.region,task.signal,ratio=>{
     if(id===recording&&!task.signal.aborted)status.textContent=tr('Downloading local model · ','Загрузка локальной модели · ')+Math.round(100*ratio)+'%';
    });
    if(id!==recording||task.signal.aborted)return;
    feedback.replaceChildren();
    const {verdict,ref,spoken,hint}=result;
    const messages={
     unclear:tr('Byte: I could not identify a reliable difference. Listen and try again in a quiet room.','Byte: не удалось уверенно различить звуки. Послушай ещё раз и повтори в тишине.'),
     reference:tr('Byte: the reference and dictionary differ. Try another recording; no correction is assigned.','Byte: распознавание образца расходится со словарём. Выбери другую запись. Исправлений не назначаю.'),
     retry:tr('Byte: try the whole word again, slowly.','Byte: попробуй повторить всё слово медленнее.'),
     match:tr('Byte: the recognized sounds agree with the selected recording!','Byte: распознанные звуки совпали с выбранной записью!'),
     variant:tr('Byte: this is another dictionary pronunciation.','Byte: это другой словарный вариант произношения.'),
     pair:tr('Byte: possible sound difference — compare these sounds.','Byte: возможное различие — сравни эти звуки.'),
     missing:tr('Byte: one sound may be missing — try repeating it.','Byte: один звук мог потеряться — попробуй повторить его.')
    };
    add(feedback,'strong',messages[verdict.kind],'ws-coach-title');
    if(['pair','missing','match','variant'].includes(verdict.kind)){
     for(const [name,sounds,highlight] of [[tr('Reference','Образец'),ref,verdict.i],[tr('Your attempt','Твоя запись'),spoken,verdict.j]]){
      const row=add(feedback,'div','','ws-phone-row');add(row,'small',name);
      const phonemes=add(row,'div','','ws-row');
      sounds.forEach((phone,i)=>add(phonemes,'span','/'+phone+'/',i===highlight?'ws-focus':''));
     }
    }
    if(hint&&tips[hint]){
     const [exercise,en,ru]=tips[hint];add(feedback,'p',tr(en,ru));add(feedback,'p',tr('Practise: ','Потренируй: ')+exercise);
    }
    add(feedback,'small',tr('An approximate sound comparison, not an accent or fluency score.','Приблизительное сравнение звуков. Не оценка акцента или беглости.'));
   }catch(e){
    if(id===recording)status.textContent=task.signal.aborted?tr('Cancelled','Отменено'):tr('Analysis unavailable or recording unclear. Listen to both clips and try again.','Проверка недоступна или запись неразборчива. Сравни обе записи и повтори.');
   }finally{if(analysisAbort===task)analysisAbort=null;if(id===recording){check.textContent=tr('Compare sounds · AI','Сравнить звуки · ИИ');start.disabled=false;replay.disabled=false;player.disabled=false}}
  });check.hidden=true;
  const feedback=add(parent,'div','','ws-coach');feedback.setAttribute('role','status');
  if(!quiz)add(parent,'small',tr('Optional AI: the first analysis downloads about 140 MB (WASM + model). Your recording never leaves the browser.','ИИ по желанию: первая проверка загрузит около 140 МБ (модель и WASM). Голос не отправляется из браузера.'));
  const note=add(parent,'small',tr('Up to 10 s · stays on this device. Alternate between the sample and your voice.','До 10 с · только на устройстве. Сравни свой голос с образцом.'));
 }
 add(host,'h2',tr('Word studio','Словарная студия'));
 add(host,'p',tr('English recordings · Wiktionary / Wikimedia Commons. Searches go to Wikimedia.','Английские записи · Викисловарь / Wikimedia Commons. Поисковые запросы отправляются в Wikimedia.'));
 let input;
 if(!externalSearch){
  const form=add(host,'form','','ws-row');
  input=add(form,'input');input.required=true;input.maxLength=64;input.placeholder=tr('English word or phrase','Слово или фраза на английском');input.setAttribute('aria-label',input.placeholder);
  add(form,'button',tr('Find audio','Найти запись')).type='submit';
  form.onsubmit=e=>{e.preventDefault();search(input.value)};
 }
 const row=add(host,'div','','ws-row');
 const select=add(row,'select');select.setAttribute('aria-label',tr('Topic','Тема'));
 ['IT · API',tr('Code','Программирование'),tr('Systems','Системы'),tr('Work','Работа'),tr('Life','Общение')].forEach((name,i)=>{add(select,'option',name+' · '+groups[i].length).value=i});
 const roll=quiz=>{
  const list=groups[select.value].filter(x=>x!==last);
  search(list[Math.floor(Math.random()*list.length)],quiz);
 };
 btn(row,tr('Shuffle','Случайное слово'),()=>roll(false));
 btn(row,tr('Dictation','Диктант'),()=>roll(true));
 const shelf=add(host,'details');
 add(shelf,'summary',tr('Browse words','Выбрать из списка'));
 const words=add(shelf,'div','','ws-row ws-words');
 function browse(){
  words.replaceChildren();
  for(const w of groups[select.value])btn(words,w,()=>{shelf.open=false;search(w)});
 }
 select.onchange=browse;browse();
 const output=add(host,'div');output.setAttribute('aria-live','polite');
 async function search(raw,quiz=false){
  reset();const id=generation;
  const term=clean(raw);last=term;
  if(input)input.value=quiz?'':term;
  shelf.open=false;output.replaceChildren();
  if(!valid(term)){add(output,'p',tr('Use an English word or short phrase.','Введи английское слово или короткую фразу.'));return}
  controller=new AbortController();
  const timeout=setTimeout(()=>{if(id===generation)controller.abort()},16000);
  const status=add(output,'p',tr('Looking for audio…','Ищу записи…'));
  const sources=()=>{
   const links=add(output,'div','','ws-row ws-credit');
   link(links,'Wiktionary ↗','https://en.wiktionary.org/wiki/'+encodeURIComponent(term)+'#English');
   link(links,'YouGlish ↗','https://youglish.com/pronounce/'+encodeURIComponent(term)+'/english');
  };
  let clips;
  try{clips=await lookup(term,controller.signal)}
  catch{if(id===generation){status.textContent=tr('Dictionary unavailable. Try again or use video examples.','Словарь недоступен. Повтори поиск или открой видео.');sources()}return}
  finally{clearTimeout(timeout)}
  if(id!==generation||!host.isConnected)return;
  if(!clips.length){
   status.textContent=tr('No playable recording. Try video examples.','Нет подходящей записи. Попробуй видео с примерами.')+' · '+term;
   sources();return;
  }
  status.textContent=quiz?tr('Listen and type the word','Послушай и напиши слово'):term;
  status.className='ws-title';
  const controls=add(output,'div','','ws-row');
  const accents={GA:tr('US','США'),US:tr('US','США'),UK:tr('UK','Британия'),CA:tr('Canada','Канада'),AU:tr('Australia','Австралия'),NZ:tr('New Zealand','Новая Зеландия')};
  const accent=add(controls,'select');accent.setAttribute('aria-label',tr('Recording','Запись'));
  clips.forEach((x,i)=>{add(accent,'option',(Object.hasOwn(accents,x.region)?accents[x.region]:x.region)+' · '+(i+1)+'/'+clips.length).value=i});
  const speed=add(controls,'select');speed.setAttribute('aria-label',tr('Speed','Скорость'));
  [1,.85,.7].forEach(v=>add(speed,'option',v+'×').value=v);
  add(controls,'small',tr('Volume','Громкость'));const volume=add(controls,'input');volume.type='range';volume.min='0.2';volume.max='1';volume.step='.1';volume.value='1';volume.className='ws-volume';volume.setAttribute('aria-label',tr('Volume','Громкость'));volume.oninput=()=>{if(playing)playing.volume=Number(volume.value)};
  const player=btn(controls,tr('▶ Listen','▶ Слушать'),async()=>{
   window.Voice?.stop();pause();const id=playback,clip=clips[accent.value];listenAbort=new AbortController();error.textContent=tr('Preparing clear audio…','Подготавливаю звук…');
   let url=clip.url;
   try{
    const {loud}=await import('/speech-audio.mjs');const data=await loud(url,listenAbort.signal);
    if(id!==playback)return;
    preparedURL=URL.createObjectURL(data);url=preparedURL;error.textContent=tr('Volume normalized','Громкость выровнена');
   }catch{if(id!==playback)return;error.textContent=tr('Original volume','Исходная громкость')}
   if(id!==playback)return;
   const audio=new Audio(url);playing=audio;
   audio.preservesPitch=true;audio.volume=Number(volume.value);audio.playbackRate=Number(speed.value);
   audio.play().catch(()=>{if(playing===audio){error.textContent=tr('Press Play again or try another recording.','Нажми ещё раз или выбери другую запись.')}});
  });
  btn(controls,tr('■ Stop','■ Стоп'),()=>pause());
  const error=add(output,'small');
  const credit=add(output,'div','','ws-row ws-credit');
  function creditLine(){
   pause();error.textContent='';credit.replaceChildren();
   const clip=clips[accent.value];
   link(credit,clip.artist||'Commons ↗',clip.source);
   link(credit,clip.license,clip.licenseUrl?.startsWith('https://creativecommons.org/')?clip.licenseUrl:clip.source);
  }
  accent.onchange=()=>{analysisAbort?.abort();output.querySelector('.ws-coach')?.replaceChildren();creditLine()};creditLine();
  if(quiz){
   const form=add(output,'form','','ws-row'),answer=add(form,'input');
   answer.placeholder=tr('What did you hear?','Что ты услышал?');answer.autocomplete='off';answer.spellcheck=false;answer.setAttribute('aria-label',answer.placeholder);
   add(form,'button',tr('Check','Проверить')).type='submit';
   function reveal(correct){
    status.textContent=(correct?'✓ ':'')+term;form.remove();error.textContent='';
    btn(output,tr('Next →','Дальше →'),()=>roll(true));sources();
   }
   btn(form,tr('Show word','Показать слово'),()=>reveal(false));
   form.onsubmit=e=>{e.preventDefault();if(clean(answer.value).toLowerCase()===term.toLowerCase())reveal(true);else error.textContent=tr('Listen once more.','Послушай ещё раз.')};
  }else sources();
  capture(output,player,()=>clips[accent.value],term,quiz);
 }
 function destroy(){
  reset();observer.disconnect();window.removeEventListener('pagehide',reset);
  window.removeEventListener('te-language-change',language);
  if(current?.host===host)current=null;
 }
 function language(){if(host.isConnected){destroy();host.replaceChildren();mount(host,externalSearch)}}
 const observer=new MutationObserver(()=>{if(!host.isConnected)destroy()});
 observer.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('pagehide',reset);
 window.addEventListener('te-language-change',language);
 current={host,search,destroy,pause};
 return current;
}
window.WordStudio={mount,search:(...args)=>current?.search(...args),pause:()=>current?.pause(),samples,valid};
})();

