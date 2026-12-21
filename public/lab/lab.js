(() => {
 const {levels,level,setLevel}=window.TENav;
 const cases=window.WorkCases;
 const modules=['Your workspace','Meet your team','A day at work','Sprint planning','Status updates','Reading the docs','Code review','Release review','Architecture decisions','Technical negotiations','Precision in specifications','Public communication'];
 const steps=['Read','Vocabulary','Grammar','Word order','Listen','Reply','Write','Speak'];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const shuffle=items=>{
  const a=items.slice();
  for(let i=a.length-1;i>0;--i){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(a.every((v,i)=>v===items[i]))a.push(a.shift());
  return a;
 };
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\bserializ/g,'serialis').replace(/\b(14|70|2|1)\b/g,n=>({14:'fourteen',70:'seventy',2:'two',1:'one'})[n]).replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').trim().replace(/\s+/g,' ');
 function task(c,i){
  const [gap,value]=c.form.match(/\[(.+?)\]/);
  const start=c.id-c.id%4;
  const opts=cases.slice(start,start+4).map(x=>x.term);
  const choice=row=>({ask:row[0],key:row[1],options:row.slice(1,4),hint:row[4]});
  return [
   choice(c.read),
   {ask:c.definition,key:c.term,options:opts},
   {ask:c.form.replace(gap,'_____'),key:value,hint:c.form.replace(gap,value).replace(/\s*\([^()]+\)$/,'')},
   {ask:'Put the parts in order.',key:c.chunks.join(' '),pieces:c.chunks},
   {ask:'Listen and type the sentence.',key:c.audio,voice:true},
   choice(c.reply),
   {ask:c.prompt,model:c.sample},
   {ask:c.speak,talk:true}
  ][i];
 }
 const pref='te-cases-v1';
 let host,progress,active,buffer={},timer;
 const signed=()=>!!window.studyStore;
 function load(){
  try{const data=JSON.parse((window.studyStore||localStorage).getItem(pref));if(data&&typeof data==='object'&&!Array.isArray(data))return data}catch{}
  return buffer;
 }
 function save(){
  buffer=progress;
  try{(window.studyStore||localStorage).setItem(pref,JSON.stringify(progress))}
  catch{host.querySelector('.wl-status').textContent='Storage is unavailable. Keep this tab open to keep your progress.'}
 }
 const rank=()=>window.ByteGame?.rank()||1;
 const art=mood=>window.ByteArt(rank(),mood);
 const link=(href,label,cls='')=>'<a class="wl-btn '+cls+'" href="#lab/'+href+'">'+esc(label)+'</a>';
 const action=(id,label,cls='')=>'<button type="button" class="wl-btn '+cls+'" data-work="'+id+'">'+esc(label)+'</button>';
 const levelOf=id=>levels[Math.floor(id/8)];
 const number=marks=>[...marks].filter(x=>x==='1').length;
 function stop(){
  window.Voice?.stop();
  clearInterval(timer);
 }
 function head(tab){
  return '<div class="wl-tabs">'+[['cases','Cases'],['listen','Listening'],['cv','Résumé'],['project','My project']].map(([id,name])=>link(id,name,id===tab?'chosen':'')).join('')+'</div><div class="wl-status" role="status"></div>';
 }
 function list(l){
  const id=levels.indexOf(l)*8;
  const done=cases.slice(id,id+8).filter(c=>progress[c.id]?.done).length;
  const easy=l[0]==='A';
  host.innerHTML=head('cases')+`<section class="wl-welcome"><div><small>TECHENGLISH / ${l} · ${done} / 8</small>
    <h1>Case lab</h1><p>${easy?'Read a short message. Listen, write and speak. Byte will help you.':'Work through eight tasks per case. Read the brief, respond to a teammate and rehearse your answer aloud.'}</p>
    <div class="wl-actions">${levels.map(v=>link('level/'+v,v,v===l?'chosen':'')).join('')}</div></div>${art('wave')}</section>
    <p class="wl-muted">${signed()&&!window.guestMode?'Your progress is saved to your account.':'Guest progress stays in this browser. Sign in to save separate progress to your account.'}</p>
    <div class="wl-grid">${[id,id+4].map(n=>`<section class="wl-box"><small>MODULE ${1+n/4}</small><h2>${modules[n/4]}</h2>
     ${cases.slice(n,n+4).map(c=>{
      const s=progress[c.id];
      return `<a class="wl-row" href="#lab/case/${c.id}"><b>${esc(c.title)}</b><span>${s?.marks?.length?s.marks.length+'/8':s?.done?'✓ '+s.best+'/6':'→'}</span></a>`
     }).join('')}</section>`).join('')}</div>`;
 }
 function render(){
  stop();
  const {c,marks}=active,i=marks.length,t=task(c,i);
  active.t=t;active.order=[];active.graded=false;
  const mood=t.voice?'listen':t.model?'type':t.talk?'wave':i===0?'wave':'think';
  let controls;
  if(t.options){
   // Uniform choice positions, including the first slot.
   const choices=t.options.slice();
   for(let j=choices.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]]}
   active.choices=choices;
   controls='<div class="wl-choices">'+choices.map((o,j)=>'<button data-choice="'+j+'" class="wl-btn">'+esc(o)+'</button>').join('')+'</div>';
  }else if(t.pieces){
   active.bank=shuffle(t.pieces);
   controls='<div id="wl-order" aria-live="polite"></div><div class="wl-actions">'+active.bank.map((o,j)=>'<button class="wl-btn" data-piece="'+j+'">'+esc(o)+'</button>').join('')+'</div>'+action('reset','Reset order')+action('check','Check','chosen');
  }else if(t.talk){
   controls='<p>Say your answer aloud. Check each point before you finish. Your microphone stays off.</p>'+action('clock','Start timer')+' <output id="wl-time">0 s</output>'+
   ['I answered the question.','I used a detail from the case.','I spoke in clear sentences.'].map(s=>'<label class="wl-tick"><input type="checkbox"> '+s+'</label>').join('')+action('check','I practised aloud','chosen');
  }else{
   controls=(t.voice?action('play','Play')+action('slow','Play slowly')+window.Voice.button('wl-btn')+action('text','Show transcript')+'<p id="wl-script" role="status"></p>':'')+
    '<textarea data-nav id="wl-field" rows="'+(t.model?5:2)+'" lang="en" maxlength="2000" aria-label="Your answer" placeholder="Write in English…"></textarea>'+action('check',t.model?'Compare':'Check','chosen');
  }
  host.innerHTML=head('cases')+`<div class="wl-top case-bar">${link('level/'+levelOf(c.id),'Back to cases')}${window.Voice.quick()}</div><small data-nav>${levelOf(c.id)} / ${i+1} OF 8 · ${steps[i]}</small>
   <progress aria-label="Tasks finished" max="8" value="${i}"></progress>
   <div class="wl-grid wl-run"><section class="wl-box"><small>BRIEF / ${modules[Math.floor(c.id/4)]}</small>
   <h2 lang="en">${esc(c.title)}</h2><p lang="en">${esc(c.brief)}</p><div class="wl-coach">${art(mood)}<p>${coach(i,c)}</p></div></section>
   <section class="wl-box"><h2 tabindex="-1" id="wl-question" lang="en">${esc(t.ask)}</h2><div class="wl-control">${controls}</div><div id="wl-feedback" data-nav aria-live="polite"></div></section></div>`;
  host.querySelector('#wl-question').focus({preventScroll:true});
  if(i)host.querySelector('.wl-run').scrollIntoView({block:'start'});
 }
 function coach(i,c){
  return (c.id<16?['Find the answer in the message.','Which word fits?','Read it with the word in the gap.','Tap the first part, then the next.','You can play it again.','What would you say?','Short sentences are fine.','Speak slowly. Take a breath.']:
   ['Separate the facts from assumptions.','Look for the closest definition.','Read the whole sentence before you decide.','Check the position of the subject and verb.','Listen for small words and verb endings.','Notice what each reply promises.','Write for the person who will read this.','Try it once, then say it more clearly.'])[i];
 }
 function feedback(text){host.querySelector('#wl-feedback').textContent=text}
 function play(rate=1){
  window.Voice.play('s'+active.c.id,active.t.key,{rate,error:transcript});
 }
 function transcript(){
  stop();host.querySelector('#wl-script').textContent='Reading mode · '+active.t.key;
 }
 function check(choice){
  const a=active;if(a.graded)return;
  const {t,c,marks}=a;
  const value=t.options?a.choices[choice]:t.pieces?a.order.map(i=>a.bank[i]).join(' '):host.querySelector('textarea')?.value.trim();
  if(t.talk){
   if(host.querySelectorAll('.wl-tick input:checked').length<3)return feedback('Check all three points after speaking.');
  }else if(!value||t.model&&!/[a-z]/i.test(value))return feedback('Enter your answer in English first.');
  if(t.pieces&&a.order.length!==t.pieces.length)return feedback('Use all the parts.');
  stop();a.graded=true;
  const manual=t.model||t.talk;
  const right=!manual&&(t.options?value===t.key:norm(value)===norm(t.key));
  a.marks+=manual?'s':right?'1':'0';
  const chain=a.marks.match(/1+$/)?.[0].length||0;
  const pose=manual?'review':!right?'care':chain>=3?'combo':'happy';
  const title=manual?'Self-review':right?(chain>=3?chain+' in a row!':'Correct!'):'Let’s review this one.';
  const hint=t.model?'Compare your answer with one possible version. Check the facts, the tense and the tone.':t.talk?'One last challenge. Say the same thing in fewer words.':t.hint||[c.brief,c.definition,'', 'Read the whole line aloud.','Compare the words and their endings.'][marks.length];
  const box=host.querySelector('#wl-feedback');
  let content='<strong>'+title+'</strong>';
  if(!t.talk)content+='<p lang="en" data-no-i18n>'+esc(t.model||t.key)+'</p>';
  content+='<p lang="en" data-no-i18n class="wl-muted">'+esc(hint)+'</p>';
  if(t.model)content+='<small data-nav>'+value.split(/\s+/).length+' words · You can revise your answer before continuing.</small>';
  host.querySelectorAll('.wl-control button,.wl-control input,.wl-control textarea').forEach(b=>{
   if(t.model&&b.tagName==='TEXTAREA')return;
   b.disabled=true;
   if(b.dataset.choice!==undefined){
    if(a.choices[+b.dataset.choice]===t.key)b.classList.add('correct');
    else if(+b.dataset.choice===choice)b.classList.add('miss');
   }
  });
  const coachBox=host.querySelector('.wl-coach');
  coachBox.innerHTML=art(pose)+'<p>'+esc(title)+'</p>';
  if(!manual)window.Voice.react(right?'correct':'retry',coachBox);
  if(matchMedia('(max-width:850px)').matches)box.before(coachBox);
  box.innerHTML='<div class="wl-review">'+content+'</div>'+action('next',a.marks.length===8?'Finish':'Next','chosen');
  box.querySelector('button').focus();
 }
 function next(){
  if(!active?.graded)return;
  stop();const {c,marks}=active,s=progress[c.id]||{};
  if(marks.length<8){progress[c.id]={...s,marks};save();render();return}
  const score=number(marks);
  progress[c.id]={marks:'',done:true,best:Math.max(s.best||0,score)};
  save();
  if(!window.Course)window.StudyChip?.complete();
  const xp=window.Course?.recordCase(c.id,score)||0;
  const review=steps.filter((_,i)=>marks[i]==='0');
  host.innerHTML=head('cases')+'<section class="wl-box"><h2>'+esc(c.title)+'</h2>'+
   window.byteFinale({mood:score===6?'case':score>=4?'pass':'care',rank:rank(),xp,english:true})+
   '<p data-nav>'+score+' / 6 checked answers correct · Writing and speaking are self-reviewed.</p>'+
   (review.length?'<p><span data-nav>Practise again ·</span> '+review.join(', ')+'</p>':'')+
   '<div class="wl-actions">'+action('again','Try again')+link('level/'+levelOf(c.id),'Back to cases')+
   (c.id%4===3?link('project','My project','chosen'):link('case/'+(c.id+1),'Next','chosen'))+'</div></section>';
  host.scrollIntoView({block:'start'});
 }
 function click(e){
  const b=e.target.closest('button');if(!active||!b||b.disabled)return;
  if(b.dataset.choice!==undefined)return check(+b.dataset.choice);
  const a=active;
  if(b.dataset.piece!==undefined){a.order.push(+b.dataset.piece);b.disabled=true;host.querySelector('#wl-order').textContent=a.order.map(i=>a.bank[i]).join(' ');return}
  switch(b.dataset.work){
   case 'play':return play();
   case 'slow':return play(.75);
   case 'text':return transcript();
   case 'reset':return render();
   case 'clock':{
    const start=Date.now();clearInterval(timer);timer=setInterval(()=>{host.querySelector('#wl-time').textContent=Math.floor((Date.now()-start)/1000)+' s'},500);break;
   }
   case 'check':return check();
   case 'next':return next();
   case 'again':active={c:a.c,marks:''};return render();
  }
 }
 function unmount(){
  stop();active=null;if(host)host.removeEventListener('click',click);
 }
 function mount(root){
  unmount();host=root;host.addEventListener('click',click);progress=load();
  const [,route,arg]=location.hash.split('/');
  const l=window.Course?.stats().level||level();
  if(route==='listen'){
   host.innerHTML=head('listen')+'<div class="ear"></div>';
   window.Listening.mount(host.lastElementChild,l,modules,esc);return;
  }
  if(['project','cv'].includes(route)){
   host.innerHTML=head(route)+'<div class="wl-studio"></div>';
   window.Portfolio.mount(host.lastElementChild,route,l);return;
  }
  if(route==='case'&&/^\d+$/.test(arg)&&cases[+arg]){
   const c=cases[+arg],saved=progress[c.id]?.marks;
   active={c,marks:/^[01]{0,6}$|^[01]{6}s$/.test(saved)?saved:''};render();
  }else{
   const current=route==='level'&&levels.includes(arg)?arg:l;
   if(!signed())setLevel(current);
   list(current);
  }
 }
 window.WorkLab={mount,unmount,task,steps,completed:id=>!!load()[id]?.done};
 const root=document.querySelector('#worklab');
 if(root){mount(root);addEventListener('hashchange',()=>{mount(root);scrollTo(0,0)})}
})();
