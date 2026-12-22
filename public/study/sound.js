(()=>{
'use strict';
const extra=[
 'Our research team interviewed twelve developers.',
 'We need more research before we change the design.',
 'I research how people use mobile apps.',
 'The research suggests that shorter forms are easier to complete.',
 'What research question are you trying to answer?',
 'We conducted user research before the first release.',
 'The browser stores a copy in its cache.',
 'Clear the cache before you run the test again.',
 'A cache hit saves a trip to the server.',
 'The API returns a list of active projects.',
 'Our API requires a valid token.',
 'Check the API documentation for an example.',
 'Please open a pull request for this change.',
 'Can you review my pull request today?',
 'The pull request includes two new tests.',
 'The server rejected the request because the token expired.',
 'We rolled back the release after the server crashed.',
 'The team will roll out the update in stages.',
 'We plan to roll out the feature on Friday.',
 'The database stores each order in a separate row.',
 'We restored the database from a backup.',
 'A code review can catch mistakes before a release.',
 'Could you join the code review tomorrow?',
 'The network delay increased after the update.',
 'We moved the service closer to reduce network latency.'
];
const senses=[
 ['cache','Why keep a local copy of a response?','To avoid fetching it again','To change its author','To reset a password'],
 ['API','What does an API describe?','How programs can interact','How much a laptop weighs','How a monitor displays colours'],
 ['server','What does a web server do?','Responds to requests','Designs icons','Types passwords'],
 ['pull request','What are you asking teammates to do?','Review proposed changes','Replace a keyboard','Close every ticket'],
 ['database','Where would you look up a stored order?','In a collection of records','In a style sheet','In the browser toolbar'],
 ['network','What lets connected devices exchange data?','A network','A font','A folder'],
 ['research','Which is an example of user research?','Interviewing users about a task','Changing the logo at random','Installing a new keyboard'],
 ['code review','What would you do during a code review?','Check a proposed change','Buy a domain','Charge your laptop'],
 ['roll out','What does it mean to roll out a feature?','Make it available to users','Erase the source code','Undo a release']
];
const clean=s=>s.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();
function corpus(){
 const rows=[];
 for(const c of window.WorkCases)rows.push({id:'s'+c.id,text:c.audio});
 window.Course.audioExamples().forEach((text,i)=>rows.push({id:'g'+i,text}));
 window.Dialogues.forEach((d,i)=>rows.push({id:'d'+i,text:d.a+'\n'+d.b}));
 return [...rows,...extra.map(text=>({text}))];
}
function match(text,q){
 const words=[...text.matchAll(/[a-z0-9]+(?:['’][a-z0-9]+)*/gi)],parts=clean(q).split(' ');
 const i=words.findIndex((w,i)=>parts.every((p,j)=>words[i+j]&&clean(words[i+j][0])===p));
 if(i<0)return null;
 const last=words[i+parts.length-1];
 return [words[i].index,last.index+last[0].length];
}
let dispose=()=>{};
function mount(root){
 const rows=corpus(),tr=(en,ru)=>window.TENav.language()==='ru'?ru:en;
 const add=(host,tag,text='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;host.append(n);return n};
 const button=(host,text,fn,cls='softbtn')=>{const b=add(host,'button',text,cls);b.type='button';b.onclick=fn;return b};
 const link=(host,text,url)=>{const a=add(host,'a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 let query='research',index=0,rate=1,mode=0,results=[],generation=0,utterance,timer;
 const passed=new Set();
 function stop(){
  generation++;clearInterval(timer);
  window.Voice.stop();
  if(utterance){speechSynthesis.cancel();utterance=null}
 }
 function search(value,remote=true){
  const q=clean(value);
  if(!q){input.setCustomValidity(tr('Enter an English word','Введи слово на английском'));input.reportValidity();return}
  if(remote)window.WordStudio?.search(value);
  input.setCustomValidity('');query=q;input.value=value;index=0;
  results=rows.map(row=>({...row,span:match(row.text,q)})).filter(r=>r.span);draw();
 }
 root.className='sound-lab';
 const heading=add(root,'h1');
 const form=add(root,'form','','sound-row');
 const input=add(form,'input');input.type='search';input.maxLength=64;input.required=true;input.autocomplete='off';input.oninput=()=>input.setCustomValidity('');
 const submit=add(form,'button','','limebtn');submit.type='submit';
 form.onsubmit=e=>{e.preventDefault();search(input.value)};
 const chips=add(root,'div','','sound-row');
 for(const term of ['research','cache','API','pull request','server','code review','desk','roll out'])button(chips,term,()=>search(term));
 const studio=add(root,'section');
 window.WordStudio?.mount(studio,true);
 const slot=add(root,'section','','card sound-player');
 const more=add(root,'div','','sound-row');
 function draw(){
  stop();slot.replaceChildren();more.replaceChildren();
  heading.textContent=tr('Pronunciation lab','Произношение');
  input.placeholder=tr('English word or phrase','Слово или фраза на английском');input.setAttribute('aria-label',input.placeholder);
  submit.textContent=tr('Find examples','Найти примеры');
  link(more,tr('Video examples on YouGlish ↗','Видео на YouGlish ↗'),'https://youglish.com/pronounce/'+encodeURIComponent(query)+'/english');
  link(more,tr('IT dictionary · TechTerms ↗','IT-словарь · TechTerms ↗'),'https://techterms.com/');
  if(!results.length){
   add(slot,'h2',tr('No course sentences for ','В курсе пока нет предложений для ')+query);
   add(slot,'p',tr('Try a shorter phrase or open the video search below.','Попробуй более короткую фразу или открой поиск видео ниже.'));return;
  }
  const row=results[index],key=mode+'|'+row.text;
  const top=add(slot,'div','','sound-row');
  add(top,'strong',query);add(top,'span',(index+1)+' / '+results.length);
  add(top,'small',row.id?tr('Course recording','Запись курса'):tr('Device voice','Синтез речи'));
  const tabs=add(slot,'div','','sound-row');
  [tr('Listen','Слушать'),tr('Dictation','Диктант'),tr('Speak','Повторить вслух')].forEach((t,i)=>{
   const b=button(tabs,t,()=>{mode=i;draw()});b.setAttribute('aria-pressed',String(i===mode));
  });
  const caption=add(slot,'p','','sound-caption');caption.lang='en';caption.dataset.noI18n='';
  const [a,b]=row.span;
  const reveal=()=>{caption.replaceChildren(row.text.slice(0,a));add(caption,'mark',row.text.slice(a,b));caption.append(row.text.slice(b))};
  if(mode===1)caption.textContent=tr('Listen and type the complete example.','Прослушай и запиши весь пример.');else reveal();
  const controls=add(slot,'div','','sound-row');
  const status=add(slot,'p');status.setAttribute('role','status');
  const play=button(controls,'',()=>playClip(false),'limebtn');
  const idle=()=>{play.textContent=tr('▶ Play','▶ Слушать');play.onclick=()=>playClip(false)};
  idle();
  const speed=add(controls,'select');speed.setAttribute('aria-label',tr('Speed','Скорость'));
  for(const n of [.65,.85,1,1.15])speed.add(new Option(n+'×',n,false,n===rate));
  speed.onchange=()=>{rate=Number(speed.value);playClip(false)};
  button(controls,tr('Repeat ×3','Повтор ×3'),()=>playClip(true));
  const toggle=button(controls,'',()=>{caption.hidden=!caption.hidden;toggleCaption()});
  function toggleCaption(){toggle.textContent=caption.hidden?tr('Show text','Показать текст'):tr('Hide text','Скрыть текст')}
  toggleCaption();if(mode===1)toggle.remove();
  function playClip(loop){
   window.WordStudio?.pause();
   stop();const token=generation;let left=loop?3:1;
   play.textContent=tr('■ Stop','■ Стоп');play.onclick=()=>{stop();idle();status.textContent=''};
   function error(){if(token!==generation)return;stop();idle();status.textContent=tr('Audio unavailable. Try another example or open YouGlish.','Нет звука. Попробуй другой пример или открой YouGlish.')};
   function done(){
    if(token!==generation)return;
    if(--left){setTimeout(()=>{if(token===generation)once()},950);return}
    idle();status.textContent=mode===2?tr('Your turn. Repeat the sentence.','Твой ход. Повтори фразу вслух.'):'';
   }
   function once(){
    status.textContent=loop?(4-left)+' / 3':'';
    if(row.id){window.Voice.play(row.id,row.text,{rate,done,error,clear:true});return}
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return error();
    utterance=new SpeechSynthesisUtterance(row.text);utterance.lang='en-US';utterance.rate=rate;utterance.volume=1;utterance.onend=done;utterance.onerror=error;speechSynthesis.speak(utterance);
   }
   once();
  }
  const score=add(slot,'small');
  const tally=()=>score.textContent=tr('Completed this session · ','Выполнено за занятие · ')+passed.size;
  tally();
  if(mode===1){
   const field=add(slot,'textarea');field.rows=3;field.placeholder=tr('Type what you heard','Запиши услышанное');field.setAttribute('aria-label',field.placeholder);
   const buttons=add(slot,'div','','sound-row');
   let shown=false;
   button(buttons,tr('Check','Проверить'),()=>{
    if(!clean(field.value))return field.focus();
    const correct=clean(field.value)===clean(row.text);
    if(correct){if(!shown)passed.add(key);tally();reveal()}
    status.textContent=correct?tr('Correct!','Верно!'):tr('Listen again and check the word order.','Послушай ещё раз и проверь порядок слов.');
   },'limebtn');
   button(buttons,tr('Show answer','Показать ответ'),()=>{shown=true;reveal()});
  }
  if(mode===2){
   add(slot,'p',tr('Listen, repeat with the same rhythm, then hide the text and try again. Self-check only.','Послушай, повтори в том же ритме, затем скрой текст и повтори по памяти. Самопроверка без микрофона.'));
   button(slot,tr('I repeated it','Я повторил фразу'),()=>{passed.add(key);tally();status.textContent=tr('Now use the phrase in your own example.','Теперь составь свой пример с этой фразой.')});
  }
  const sense=senses.find(([term])=>match(row.text,term)&&clean(term)===query)||senses.find(([term])=>match(row.text,term));
  if(sense&&mode===0){
   const exercise=add(slot,'details');exercise.style.marginTop='18px';
   add(exercise,'summary',tr('Check the meaning','Проверить значение')).style.cursor='pointer';
   add(exercise,'p',sense[1]).lang='en';
   const choices=add(exercise,'div','', 'sound-row');
   const feedback=add(exercise,'p');feedback.setAttribute('role','status');
   const offset=Math.floor(Math.random()*3);
   for(let j=0;j<3;j++){
    const i=(j+offset)%3;
    button(choices,sense[2+i],()=>{
     if(i===0){passed.add('meaning|'+sense[0]);tally();for(const b of choices.children)b.disabled=true}
     feedback.textContent=i===0?tr('Correct!','Верно!'):tr('Try again. Check the term in TechTerms below.','Попробуй ещё раз. Для IT-терминов открой TechTerms ниже.');
    });
   }
  }
  const nav=add(slot,'div','','sound-row');
  for(const [d,label] of [[-1,tr('← Previous','← Назад')],[1,tr('Next →','Дальше →')]])button(nav,label,()=>{index=(index+d+results.length)%results.length;draw()}).disabled=results.length===1;
 }
 search(query,false);
 window.addEventListener('te-language-change',draw);
 dispose=()=>{stop();window.removeEventListener('te-language-change',draw);dispose=()=>{}};
}
window.SoundLab={mount,unmount:()=>dispose(),corpus,match,clean};
})();

