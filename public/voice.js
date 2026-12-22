// One audio channel for all activities. Only fixed course clips are played.
(() => {
 const lines=["Hi, I'm Byte! Ready to listen?","Nice work!","You got it!","Great listening!","Exactly. You caught that detail!","Almost! Let's listen again.","That's a tricky one. Try it slowly.","Keep going. You're getting there!","Perfect score! You did it!","Session complete! See you next time.","Listen for the key words.","Listen first. Then choose your answer.","Good catch!", "That's right!", "You nailed it!", "Yes! That's the one.", "Well done, teammate!", "Spot on!", "You found the answer!", "Take your time. I'm here.", "Let's look at that together.", "One step at a time.", "It's okay to make mistakes.", "Take a breath. You've got this.", "Let's try a smaller step.", "You're on a roll!", "Look at you go!", "What a streak!", "Good ear!", "You heard it right!", "Listen once more, slowly.", "Try listening for one word.", "Every answer right! Amazing!", "A perfect round! Well done!", "You made it to the end!", "Good work today, teammate!"];
 // Cycle through each response group independently, including across lesson changes.
 const groups={
  correct:[1,2,12,13,14,15,16,17,18],retry:[7,19,20,21,22,23,24],
  combo:[25,26,27],heard:[3,28,29,4],listenAgain:[5,6,30,31],
  perfect:[8,32,33],finished:[9,34,35]
 };
 const cursors=new Map();
 function pick(kind){
  const options=groups[kind];
  const i=cursors.get(kind)??Math.floor(Math.random()*options.length);
  cursors.set(kind,(i+1)%options.length);
  return options[i];
 }
 function react(kind,root){
  say(pick(kind),root);
 }
 const packs={
  lesson:[
   ['ivy','Ivy','Soft · UK','Мягкий · Великобритания'],
   ['max','Max','Low · US','Низкий · США'],
   ['june','June','Clear · US','Чёткий · США']
  ],
  byte:[
   ['orbit','Orbit','Low and gentle','Низкий и спокойный'],
   ['luna','Luna','Light and soft','Лёгкий и мягкий'],
   ['nova','Nova','Warm and steady','Тёплый и ровный']
  ]
 };
 const prefKey='te-voices-v1';
 let current,settings,storeRef;
 const defaults=()=>({lesson:'ivy',byte:'orbit',enabled:false});
 function read(){
  // The signed-in store is attached after page load. Keep account choices
  // separate from public demo and guest preferences on shared devices.
  const store=window.guestMode?null:window.studyStore||null;
  if(settings&&storeRef===store)return settings;
  storeRef=store;
  settings=defaults();
  try{
   const target=store||localStorage;
   const saved=JSON.parse(target.getItem(prefKey));
   for(const role of Object.keys(packs)){
    if(packs[role].some(([id])=>id===saved?.[role]))settings[role]=saved[role];
   }
   settings.enabled=typeof saved?.enabled==='boolean'?saved.enabled:localStorage.getItem('te-byte-voice')==='on';
  }catch{}
  return settings;
 }
 function update(next){
  settings=next;
  let saved=true;
  try{(storeRef||localStorage).setItem(prefKey,JSON.stringify(settings))}catch{saved=false}
  document.querySelectorAll('[data-voice-toggle]').forEach(b=>{
   const action=b.querySelector('.voice-action');
   if(action){
    action.textContent=quickLabel();
    b.dataset.speaking=String(settings.enabled);
   }else{
    b.textContent=label();b.setAttribute('aria-pressed',String(settings.enabled));
   }
  });
  return saved;
 }
 function stop(){
  const item=current;
  if(!item)return;
  current=null;
  item.audio.pause();
  item.abort?.abort();if(item.objectURL)URL.revokeObjectURL(item.objectURL);
  if(item.utterance)window.speechSynthesis.cancel();
  item.done?.();
 }
 function playClip(pack,key,text,{rate=1,start,progress,done,error,clear=false}={},allowReader=false){
  stop();
  const audio=new Audio();
  const item=current={audio,done,byte:key.startsWith('byte')};
  const guard=f=>(...args)=>{if(current===item)f?.(...args)};
  const fail=guard(()=>{stop();error?.()});
  const fallback=guard(()=>{
   if(item.utterance)return;
   audio.pause();
   // A device reader is a last resort for learning material only. Never
   // replace a preview or Byte with the device's default voice.
   if(clear||!allowReader||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail();
   try{
    const u=item.utterance=new SpeechSynthesisUtterance(text);
    u.lang=pack==='ivy'?'en-GB':'en-US';u.rate=rate;u.onstart=guard(start);u.onend=guard(stop);u.onerror=fail;
    window.speechSynthesis.speak(u);
   }catch{fail()}
  });
  if(key==='resource'&&allowReader)return fallback();
  audio.onplaying=guard(start);
  audio.ontimeupdate=guard(()=>{if(audio.duration)progress?.(audio.currentTime/audio.duration)});
  audio.onended=guard(stop);
  audio.onerror=fallback;
  const url='/audio/'+pack+'/'+key+'.mp3'+(/^w\d+$/.test(key)?'?v=2':'');
  const play=guard(src=>{
   audio.src=src;audio.volume=1;audio.preservesPitch=true;
   audio.defaultPlaybackRate=audio.playbackRate=rate;
   audio.play().catch(fallback);
  });
  if(clear){
   item.abort=new AbortController();
   import('/speech-audio.mjs').then(m=>m.loud(url,item.abort.signal)).then(guard(blob=>{
    item.objectURL=URL.createObjectURL(blob);play(item.objectURL);
   })).catch(guard(()=>play(url)));
  }else play(url);
 }
 function play(key,text,hooks){
  playClip(read().lesson,key,text,hooks,true);
 }
 function say(i,root,force=false){
  const prefs=read();
  if(!prefs.enabled&&!force)return;
  const robot=root?.querySelector('.byte-robot');
  playClip(prefs.byte,'byte'+i,lines[i],{
   start:()=>robot?.classList.add('bt-speaking'),
   done:()=>robot?.classList.remove('bt-speaking'),
   error:()=>{const msg=root?.querySelector('[data-byte-line]');if(msg)msg.textContent=lines[i]+' · Audio unavailable.'}
  });
 }
 // Task controls stay outside the answer form so grading never disables them.
 const quickLabel=()=>read().enabled?'Mute Byte':'Unmute Byte';
 const quick=()=>`<button type="button" data-voice-toggle class="byte-sound" data-speaking="${read().enabled}">
  <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="sound-on" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="sound-off" d="m16 9 6 6m0-6-6 6"/>
  </svg><span data-nav class="voice-action">${quickLabel()}</span></button>`;
 const label=()=>read().enabled?'Mute Byte':'Enable voice';
 const button=(style='softbtn wl-btn')=>`<button type="button" data-voice-open aria-haspopup="dialog" class="${style} voice-open"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 8v4m4-8v12m4-15v18m4-14v10m4-7v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span data-nav>Voices</span></button>`;
 const toggle=()=>button()+'<button type="button" data-nav data-voice-toggle aria-pressed="'+read().enabled+'" class="softbtn wl-btn">'+label()+'</button>';
 function open(){
  if(document.querySelector('#voice-picker'))return;
  stop();
  const prefs=read();
  const ru=document.documentElement.dataset.nav==='ru';
  const tr=(en,local)=>ru?local:en;
  const modal=document.createElement('dialog');
  modal.id='voice-picker';modal.lang=ru?'ru':'en';
  modal.setAttribute('aria-labelledby','voice-title');
  const group=(role,title,description)=>`<fieldset>
   <legend>${title}</legend>
   <p>${description}</p>
   ${packs[role].map(([id,name,en,local])=>`<div class="vp-row">
    <label><input type="radio" name="${role}" value="${id}" ${prefs[role]===id?'checked':''}>
     <span class="vp-name">${name}</span><span class="vp-desc">${tr(en,local)}</span></label>
    <button type="button" data-sample="${id}" data-role="${role}" aria-label="${tr('Preview','Послушать')} ${name}" aria-pressed="false">
     <svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M5 3q0-1 1-.5l11 6.7q1 .8 0 1.6L6 17.5q-1 .5-1-.5Z"/><rect x="4" y="4" width="12" height="12" rx="2"/></svg>
    </button>
   </div>`).join('')}
  </fieldset>`;
  modal.innerHTML=`<form>
   <div class="vp-head"><h2 id="voice-title">${tr('Choose voices','Выбор голосов')}</h2><button type="button" class="vp-x" aria-label="${tr('Close','Закрыть')}">×</button></div>
   <div class="vp-body">
   ${group('lesson',tr('Listening','Аудирование'),tr('This voice reads the exercises and speaks first in conversations.','Этот голос читает задания и начинает диалоги.'))}
   ${group('byte','Byte',tr('Choose a voice for tips and encouragement.','Выберите голос для подсказок и поддержки.'))}
   <label class="vp-enable"><input type="checkbox" name="enabled" ${prefs.enabled?'checked':''}>${tr('Let Byte speak during practice','Голосовые подсказки Byte')}</label>
   <div class="vp-status" role="status"></div></div>
   <div class="vp-actions"><button type="button" class="vp-cancel">${tr('Cancel','Отмена')}</button>
    <button type="submit" class="vp-save">${tr('Save voices','Сохранить')}</button></div>
  </form>`;
  const form=modal.querySelector('form'),status=modal.querySelector('.vp-status');
  const close=()=>{stop();modal.close()};
  modal.querySelector('.vp-x').onclick=close;
  modal.querySelector('.vp-cancel').onclick=close;
  modal.addEventListener('close',()=>modal.remove(),{once:true});
  modal.addEventListener('click',event=>{
   const b=event.target.closest('[data-sample]');if(!b)return;
   const playing=b.getAttribute('aria-pressed')==='true';
   stop();status.textContent='';
   if(playing)return;
   const role=b.dataset.role,id=b.dataset.sample;
   const name=packs[role].find(([value])=>value===id)[1];
   const mark=on=>{
    b.setAttribute('aria-pressed',String(on));
    b.setAttribute('aria-label',(on?tr('Stop','Остановить'):tr('Preview','Послушать'))+' '+name);
   };
   mark(true);
   playClip(id,role==='byte'?'byte0':'sample','',{
    done:()=>mark(false),
    error:()=>{status.textContent=tr('Cannot play this sample. Please try again.','Не удалось воспроизвести пример. Попробуйте снова.')}
   });
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const next={lesson:form.elements.lesson.value,byte:form.elements.byte.value,enabled:form.elements.enabled.checked};
   if(update(next))close();
   else{
    stop();
    status.textContent=tr('Storage unavailable. The change only applies to this tab.','Хранилище недоступно. Настройки действуют только в этой вкладке.');
   }
  });
  document.body.append(modal);modal.showModal();
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-voice-open]'))return open();
  const b=e.target.closest('[data-voice-toggle]');
  if(!b)return;
  const prefs=read();
  if(current?.byte)stop();
  update({...prefs,enabled:!prefs.enabled});
  // Never interrupt a narrator, or start a greeting inside an exercise.
  if(read().enabled&&!current&&!b.classList.contains('byte-sound')){
   const card=b.closest('.ear-card');
   say(card?(card.querySelector('.ear-order')?10:11):0,b.closest('section,dialog,.byte-hero')||document);
  }
 });
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('close',stop,true);
 window.Voice={play,stop,say,pick,react,lines,toggle,button,open,quick};
})();

