(() => {
 const {levels}=window.TENav;
 const {WorkCases:cases,Dialogues:dialogs,Voice:voice}=window;
 const shuffle=items=>{
  const copy=items.slice();
  for(let j=copy.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1));
   [copy[j],copy[k]]=[copy[k],copy[j]];
  }
  return copy;
 };
 const sounds=[
  ['sprint','w12','Sprint starts with /s/ before /p/.'],
  ['print','print','Print starts with /pr/. There is no /s/ at the start.'],
  ['paint','paint','Paint has the same vowel as day. It ends in /nt/.'],
  ['patch','w8','Patch ends with the same sound as watch.']
 ];
 function soundTasks(){
  return sounds.map(([script,audio,tip])=>({kind:'Sound check',ask:'Which word did you hear?',script,audio,tip,lang:'en',
   answers:[script,...sounds.map(row=>row[0]).filter(s=>s!==script)]}));
 }
 function tasks(id,ru){
  const d=dialogs[id],a=cases[id*2],b=cases[id*2+1],lang=ru?'ru':'en';
  function word(c){
   const group=cases.slice(c.id-c.id%4,c.id-c.id%4+4);
   const field=ru?'ru':'definition';
   return {kind:'Word',ask:ru?'Choose the Russian translation.':'What does this word mean?',audio:'w'+c.id,script:c.term,
    answers:[c[field],...shuffle(group.filter(x=>x!==c)).slice(0,2).map(x=>x[field])],lang};
  }
  return [word(a),word(b),
   {kind:'Sentence',ask:ru?'Which translation matches the sentence?':'Which sentence has the same meaning?',
    audio:'s'+a.id,script:a.audio,answers:window.PhraseMeanings[id].slice(ru?3:0,ru?6:3),lang},
   {kind:'Dictation',ask:'Put the words in the order you hear them.',audio:'s'+b.id,script:b.audio,
    pieces:b.audio.toLowerCase().replace(/[.?!,]/g,'').split(' ')},
   ...d.questions.map(([ask,...answers],i)=>({kind:i?'Detail':'Main idea',ask,answers,audio:'d'+id,script:d.a+'\n'+d.b,lang:'en'}))];
 }
 function mount(root,initial,modules,esc){
  const $=s=>root.querySelector(s);
  const art=mood=>window.ByteArt(window.ByteGame?.rank()||1,mood);
  const btn=(act,label,style='',attr='')=>`<button type="button" class="wl-btn ${style}" data-ear="${act}" ${attr}>${esc(label)}</button>`;
  const store=()=>window.studyStore||localStorage;
  let level=initial,ru=false,history={},round,t,bank,picks,graded,assisted,heard;
  try{ru=localStorage.getItem('te-ear-language')==='ru'}catch{}
  try{history=JSON.parse(store().getItem('te-ear-v1'))||{}}catch{}
  const focus=selector=>{
   const el=$(selector);
   el.focus({preventScroll:true});
   if(el.getBoundingClientRect().top<0||el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'nearest'});
  };
  function menu(){
   voice.stop();
   round=null;
   const offset=levels.indexOf(level)*4;
   const easy=level.startsWith('A');
   root.innerHTML=`<section class="wl-welcome ear-intro"><div><small>LISTENING / ${level}</small>
    <h1>Listening</h1>
    <p>${easy?'Listen to two people at work. Play it again or slow it down.':'Follow a technical conversation. Pick out the main point, then listen again for a specific detail.'}</p>
    <div class="wl-actions">${levels.map(l=>btn('level-'+l,l,l===level?'chosen':'',`aria-pressed="${l===level}"`)).join('')}</div>
    <div class="wl-actions">${btn('hello','Hear Byte')}${voice.toggle()}<span data-byte-line role="status"></span></div></div>${art('wave')}</section>
    <section data-word-host></section><div class="wl-top ear-lang"><div><b data-nav>Answer language</b><p class="wl-muted">For words and sentences only. Conversations stay in English.</p></div>
    <div class="wl-actions">${btn('en','English',!ru?'chosen':'',`aria-pressed="${!ru}"`)}${btn('ru','Русский',ru?'chosen':'',`lang="ru" aria-pressed="${ru}"`)}</div></div>
    <div class="ear-sounds"><div><b>Can you hear the difference?</b><p class="wl-muted">sprint · print · paint · patch</p></div>${btn('sounds','Sound check')}</div>
    <div class="wl-grid">${[offset,offset+2].map(i=>`<section class="wl-box"><small>MODULE ${1+i/2} · ${level}</small><h2>${modules[i/2]}</h2>
     ${[i,i+1].map(n=>`<button type="button" class="wl-btn ear-open" data-ear="open-${n}"><span>${esc(dialogs[n].title)}<small>${history[n]?'Best · '+history[n].best+' / 6':'6 tasks'}</small></span><span aria-hidden="true">→</span></button>`).join('')}</section>`).join('')}</div>
    <p class="wl-muted ear-note">${window.Course?'Your best score per session earns 5 XP per correct answer.':'Guest scores stay in this browser. Open Listening in your account to earn XP.'}</p>`;
   window.WordStudio?.mount($('[data-word-host]'));
  }
  function start(id,indices){
   const check=id==='sounds';
   const items=check?soundTasks():tasks(id,ru);
   indices=indices||(check?shuffle([0,1,2,3]):[0,1,2,3,4,5]);
   round={id,indices,items,title:check?'Sound check':dialogs[id].title,i:0,missed:[],help:[],score:0};
   show();
  }
  function show(){
   voice.stop();
   const {id,i,items,indices}=round;
   t=items[indices[i]];
   heard=assisted=graded=false;
   bank=shuffle(t.answers||t.pieces);
   if(t.pieces&&bank.join(' ')===t.pieces.join(' '))bank.push(bank.shift());
   picks=[];
   const bars=Array.from({length:42},(_,i)=>`<i style="height:${18+Math.round(75*Math.abs(Math.sin(i*1.91)*Math.cos(i*.24)))}%"></i>`).join('');
   root.innerHTML=`<section class="wl-box ear-card">
    <div class="wl-top">${btn('menu','All sessions')}<small>${level} · ${esc(round.title)}</small>${voice.toggle()}</div>
    <progress aria-label="Tasks finished" max="${indices.length}" value="${i}"></progress>
    <small>${i+1} / ${indices.length} · <span data-nav>${t.kind.toUpperCase()}</span></small><h2 tabindex="-1" lang="en" data-no-i18n>${esc(t.ask)}</h2>
    <div class="ear-player">
     <div class="ear-art">${art('listen')}</div>
     <div class="ear-deck"><div class="ear-wave" aria-hidden="true">${bars}</div>
     <div class="wl-actions">${btn('play','Play','chosen')}${btn('slow','Play slowly')}</div></div>
    </div>
    <div class="wl-top ear-help">${btn('hint','Show transcript')}<span role="status" class="wl-muted">Listen first.</span></div>
    <div class="ear-script" lang="en" hidden></div>
    <div class="ear-response">${t.pieces?`<div class="ear-order" aria-live="polite"></div><div class="wl-actions ear-bank">${bank.map((v,i)=>btn('pick-'+i,v,'','data-piece disabled')).join('')}</div>
    <div class="wl-actions">${btn('undo','Undo','','disabled')}${btn('check','Check','chosen','disabled')}</div>`:
    `<div class="wl-choices">${bank.map((v,i)=>btn('answer-'+i,v,'',`lang="${t.lang}" data-choice disabled`)).join('')}</div>`}</div>
    <div class="ear-result" aria-live="polite"></div></section>`;
   $('.ear-card').scrollIntoView({block:'start'});focus('h2');
  }
  function unlock(){
   heard=true;
   if(!graded)root.querySelectorAll('[data-choice],[data-piece]').forEach((b,i)=>{b.disabled=picks.includes(i)});
  }
  function transcript(failed=false){
   if(!graded){assisted=true;unlock()}
   $('.ear-script').hidden=false;
   $('.ear-script').textContent=t.script;
   $('[data-ear="hint"]').hidden=true;
   $('.ear-help span').textContent=(failed?'Audio unavailable. ':'')+(graded?'Transcript':(round.id==='sounds'?'Reading practice':'Reading practice · no XP for this answer'));
  }
  function listen(slow){
   const play=$('[data-ear="play"]');
   if(!slow&&play.dataset.playing){voice.stop();return}
   voice.stop();
   const bars=root.querySelectorAll('.ear-wave i');
   play.dataset.playing='1';play.textContent='Stop';
   $('.ear-wave').classList.add('on');
   const paint=ratio=>bars.forEach((b,i)=>b.classList.toggle('lit',i/bars.length<ratio));
   paint(0);
   voice.play(t.audio,t.script,{clear:true,
    rate:slow?.75:1,
    start:()=>{unlock();if(!assisted&&!graded)$('.ear-help span').textContent=slow?'0.75×':'1×'},
    progress:paint,
    done:()=>{delete play.dataset.playing;play.textContent='Replay';$('.ear-wave').classList.remove('on');paint(0)},
    error:()=>transcript(true)
   });
  }
  function order(){
   $('.ear-order').textContent=picks.map(j=>bank[j]).join(' ');
   $('[data-ear="undo"]').disabled=!picks.length;
   $('[data-ear="check"]').disabled=picks.length!==bank.length;
   unlock();
  }
  function grade(index){
   if(graded||!heard)return;
   voice.stop();graded=true;
   const correct=t.pieces?picks.map(i=>bank[i]).join(' ')===t.pieces.join(' '):bank[index]===t.answers[0];
   const {i,indices}=round;
   if(assisted)round.help.push(indices[i]);
   if(correct&&!assisted)round.score++;
   if(!correct)round.missed.push(indices[i]);
   root.querySelectorAll('.ear-response button').forEach(b=>{b.disabled=true});
   root.querySelectorAll('[data-choice]').forEach((b,j)=>{
    if(bank[j]===t.answers[0])b.classList.add('correct');
    else if(index===j)b.classList.add('miss');
   });
   $('progress').value=i+1;
   const line=voice.pick(!correct?'listenAgain':assisted?'correct':'heard');
   const last=i===indices.length-1;
   // Keep the second question a listening task, even after the gist check.
   const hold=t.kind==='Main idea'&&!last&&!assisted;
   if(!hold)transcript();
   else $('[data-ear="hint"]').hidden=true;
   $('.ear-result').innerHTML=`<div class="wl-coach">${art(correct?'happy':'care')}<div><strong>${correct?'Correct':'Correct answer'}</strong>
    ${!correct?`<div lang="${t.lang||'en'}">${esc(t.answers?.[0]||t.script)}</div>`:''}
    <p data-byte-line>${voice.lines[line]}</p>${t.tip?'<div>'+esc(t.tip)+'</div>':''}</div></div>
    ${btn('next',last?'Finish':'Next','chosen')}`;
   voice.say(line,$('.ear-result'));focus('[data-ear="next"]');
  }
  function finish(){
   voice.stop();
   const {id,score,missed,help,indices}=round;
   const review=[...new Set([...missed,...help])].sort();
   let xp=0,note='';
   if(id==='sounds'||!window.Course)window.StudyChip?.complete();
   if(indices.length===6){
    history[id]={best:Math.max(score,history[id]?.best||0)};
    try{store().setItem('te-ear-v1',JSON.stringify(history))}catch{note='Progress could not be saved in this browser.'}
    xp=window.Course?.recordListening(id,score)||0;
   }
   const line=voice.pick(!review.length?'perfect':'finished');
   root.innerHTML=`<section class="wl-box ear-card"><small>${esc(round.title)}</small>
   <h2 tabindex="-1">${score} / ${indices.length} correct by ear</h2>
   ${window.byteFinale({mood:!review.length?'win':score?'pass':'care',xp,rank:window.ByteGame?.rank()||1,english:true})}
   <p data-byte-line>${voice.lines[line]}</p>
   ${help.length?`<p data-nav>With a transcript · ${help.length}</p>`:''}
   ${review.length?`<p><span data-nav>Review ·</span> ${review.map(i=>round.items[i].kind).join(', ')}</p>`:''}
   <div class="wl-actions">${review.length?btn('review','Review mistakes','chosen'):''}
   ${btn(id==='sounds'?'sounds':'open-'+id,'Try again')}${id%4<3?btn('open-'+(id+1),'Next session',review.length?'':'chosen'):''}${
    btn('menu','All sessions')}</div><p role="status" data-nav>${note}</p></section>`;
   round.review=review;
   voice.say(line,root);focus('h2');
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-ear]');if(!b||b.disabled)return;
   const [op,val]=b.dataset.ear.split('-');
   switch(op){
    case 'level':level=val;menu();focus('[data-ear="level-'+val+'"]');break;
    case 'ru':case 'en':
     ru=op==='ru';try{localStorage.setItem('te-ear-language',op)}catch{}
     menu();focus('[data-ear="'+op+'"]');break;
    case 'hello':$('[data-byte-line]').textContent=voice.lines[0];voice.say(0,root,true);break;
    case 'menu':
     if(location.hash==='#lab/listen/sounds')window.history.replaceState(null,'','#lab/listen');
     menu();root.scrollIntoView();break;
    case 'open':start(+val);break;
    case 'sounds':
     window.history.replaceState(null,'','#lab/listen/sounds');
     start('sounds');break;
    case 'play':case 'slow':listen(op==='slow');break;
    case 'hint':transcript();break;
    case 'pick':picks.push(+val);order();break;
    case 'undo':picks.pop();order();break;
    case 'answer':case 'check':grade(+val);break;
    case 'next':++round.i<round.indices.length?show():finish();break;
    case 'review':start(round.id,round.review);break;
   }
  };
  if(location.hash==='#lab/listen/sounds')start('sounds');else menu();
 }
 window.Listening={mount,tasks,soundTasks};
})();

