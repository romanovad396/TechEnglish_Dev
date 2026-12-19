// One audio channel for all activities. Only fixed course clips are played.
(() => {
 const lines=["Hi, I'm Byte! Ready to listen?","Nice work!","You got it!","Great listening!","Exactly. You caught that detail!","Almost! Let's listen again.","That's a tricky one. Try it slowly.","Keep going. You're getting there!","Perfect score! You did it!","Session complete! See you next time.","Listen for the key words.","Listen first. Then choose your answer."];
 let current,enabled=false;
 try{enabled=localStorage.getItem('te-byte-voice')==='on'}catch{}
 function stop(){
  const item=current;
  if(!item)return;
  current=null;
  item.audio.pause();
  if(item.utterance)window.speechSynthesis.cancel();
  item.done?.();
 }
 function play(key,text,{rate=1,start,progress,done,error}={}){
  stop();
  const audio=new Audio();
  const item=current={audio,done};
  const guard=f=>(...args)=>{if(current===item)f?.(...args)};
  const fail=guard(()=>{stop();error?.()});
  const fallback=guard(()=>{
   if(item.utterance)return;
   audio.pause();
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail();
   try{
    const u=item.utterance=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.rate=rate;u.onstart=guard(start);u.onend=guard(stop);u.onerror=fail;
    window.speechSynthesis.speak(u);
   }catch{fail()}
  });
  audio.onplaying=guard(start);
  audio.ontimeupdate=guard(()=>{if(audio.duration)progress?.(audio.currentTime/audio.duration)});
  audio.onended=guard(stop);
  audio.onerror=fallback;
  audio.src='/audio/'+key+'.mp3';
  audio.preservesPitch=true;
  audio.defaultPlaybackRate=audio.playbackRate=rate;
  audio.play().catch(fallback);
 }
 function say(i,root,force=false){
  if(!enabled&&!force)return;
  const robot=root?.querySelector('.byte-robot');
  play('byte'+i,lines[i],{
   start:()=>robot?.classList.add('bt-speaking'),
   done:()=>robot?.classList.remove('bt-speaking'),
   error:()=>{const msg=root?.querySelector('[data-byte-line]');if(msg)msg.textContent=lines[i]+' · Audio unavailable.'}
  });
 }
 function setVoice(on){
  if(!on)stop();
  enabled=on;
  try{localStorage.setItem('te-byte-voice',on?'on':'off')}catch{}
  document.querySelectorAll('[data-voice-toggle]').forEach(b=>{b.textContent=label();b.setAttribute('aria-pressed',String(on))});
 }
 const label=()=>enabled?'Mute Byte':'Enable voice';
 const toggle=()=>'<button type="button" data-nav data-voice-toggle aria-pressed="'+enabled+'" class="softbtn wl-btn">'+label()+'</button>';
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-voice-toggle]');
  if(!b)return;
  setVoice(!enabled);
  if(enabled){
   const card=b.closest('.ear-card');
   say(card?(card.querySelector('.ear-order')?10:11):0,b.closest('section,dialog,.byte-hero')||document);
  }
 });
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('close',stop,true);
 window.Voice={play,stop,say,lines,toggle};
})();
