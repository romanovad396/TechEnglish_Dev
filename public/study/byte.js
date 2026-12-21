(() => {
'use strict';
const E=window.ByteEngine, key='techenglish-byte-v1';
let state;
try{state=E.normalize(JSON.parse(window.studyStore.getItem(key)||'{}'));}catch{state=E.normalize();}
let dialog=null,run=null,returnAction=null,bugLevel=null;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stats=()=>window.Course.stats();
const journey=()=>window.Course.journey();
const model=()=>E.summary(state,stats(),journey(),new Date());
const rankName=['','Starter','Developer','Architect'];
const version=r=>'Byte '+r+'.0';
function robot(rank,mood='ready'){
 return window.ByteArt(rank,mood==='thinking'?'think':mood);
}
function messageHTML(message){
 return '<div class="byte-note"><span class="byte-note-label">Byte</span><span data-nav data-ru="'+esc(message.ru)+'" lang="en">'+esc(message.en)+'</span></div>';
}
function encouragement(kind,step=0,chain=0){
 const combo=kind==='correct'&&chain>=3&&chain%3===0;
 const message=combo?{en:chain+' in a row! Try explaining the rule aloud.',ru:chain+' подряд! Попробуй объяснить правило вслух.'}:E.encouragement(kind,new Date(),step);
 if(stats().level[0]==='A'&&!combo){
  const simple={retry:['Let’s look at the example.','Try it one word at a time.','Read it slowly. You can do it!'],correct:['Well done!','Yes! Say it out loud.','Great work!','You got it!'],review:['Read both answers.','What is different?']};
  if(simple[kind]){
   const local={retry:['Давай посмотрим на пример.','Попробуй по одному слову.','Прочитай медленно. У тебя получится!'],correct:['Отлично!','Да! Произнеси это вслух.','Хорошая работа!','У тебя получилось!'],review:['Прочитай оба ответа.','В чём разница?']};
   const i=step%simple[kind].length;message.en=simple[kind][i];message.ru=local[kind][i];
  }
 }
 const pose=combo?'combo':kind==='correct'?'happy':kind==='retry'?'care':kind==='review'?'review':'wave';
 return '<div class="bt-note">'+robot(model().rank,pose)+messageHTML(message)+'</div>';
}
function speech(){
 const m=E.motivation(state,stats(),journey(),new Date());
 if(stats().level[0]==='A'){
  m.en={fresh:'Hi! Let’s try one short task.',ready:'Ready for five questions?',returning:'Welcome back! Your work is here.',today:'Good work today. Take a break if you like.',complete:'You did it! All six levels are done.'}[m.kind]||m.en;
  m.ru={fresh:'Привет! Давай решим одно короткое задание.',ready:'Готов к пяти вопросам?',returning:'С возвращением! Твой прогресс на месте.',today:'Хорошая работа сегодня. Можешь отдохнуть.',complete:'У тебя получилось! Все шесть уровней пройдены.'}[m.kind]||m.ru;
 }
 return messageHTML(m);
}
function teaser(){
 const m=model();
 return '<section class="card byte-teaser" aria-labelledby="byte-teaser-title">'+robot(m.rank,state.dates.includes(E.day(new Date()))?'happy':'wave')+'<div><span class="byte-kicker">YOUR LEARNING SIDEKICK</span><h2 id="byte-teaser-title">'+version(m.rank)+'</h2>'+speech()+'<div class="byte-actions"><button class="limebtn" data-page="universe">Developer Universe</button>'+(window.Voice?.toggle()||'')+'<button class="softbtn" data-act="warmup">5 questions</button></div></div></section>';
}
function action(name,label,extra=''){return '<button type="button" class="softbtn" data-byte="'+name+'" '+extra+'>'+esc(label)+'</button>';}
function page(){
 const m=model(),s=stats(),j=journey(),level=E.levels.includes(bugLevel)?bugLevel:E.levels.includes(s.level)?s.level:'A1';
 const dates=m.calendar.map(d=>'<span class="byte-day '+(d.active?'byte-active':'')+'" title="'+d.key+' · '+(d.active?'active':'no activity')+'" aria-label="'+d.key+' '+(d.active?'active':'no activity')+'">'+(d.active?'✓':'·')+'</span>').join('');
 const skills=m.skills.map(x=>'<li><b>'+esc(x.name)+'</b><progress max="'+x.total+'" value="'+x.done+'" aria-label="'+esc(x.name)+'"></progress><small>'+x.done+'/'+x.total+' tasks</small></li>').join('');
 const bosses=E.levels.map(l=>'<div class="byte-boss-row"><span><b>'+l+'</b> · '+(state.bosses.includes(l)?'Passed':'6 tasks')+'</span>'+action('boss-'+l,state.bosses.includes(l)?'Try again':'Start')+'</div>').join('');
 const badges=m.badges.map(b=>'<li class="'+(b.earned?'byte-earned':'')+'"><span aria-hidden="true">'+(b.earned?'◆':'◇')+'</span><b>'+esc(b.name)+'</b><small>'+esc(b.criteria)+'</small><small>'+(b.earned?'Earned':'In progress')+'</small></li>').join('');
 const releases=j.stages.map(t=>'<li><b>'+esc(t.level)+'</b><span>'+t.completed+'/'+t.total+' lessons · '+(state.bosses.includes(t.level)?'Boss ✓':'Boss pending')+'</span><strong>'+(m.releases.includes(t.level)?'Released':'In progress')+'</strong></li>').join('');
 return '<div class="byte-universe"><div class="byte-hero card">'+robot(m.rank,'ready')+'<div><span class="byte-kicker"><span data-nav>DEVELOPER UNIVERSE</span> / <span data-nav>'+esc(rankName[m.rank])+'</span></span><h1><span data-nav>Hi, I’m</span> '+version(m.rank)+'!</h1>'+speech()+'<div class="byte-actions"><button class="limebtn" data-act="nextJourneyLesson">Next lesson</button><button class="softbtn" data-act="mentor">Talk to Tech Mentor</button>'+(window.Voice?.toggle()||'')+'<button class="softbtn" data-act="warmup">Start warm-up</button></div><small>Unlock Developer with 4 lessons, 3 unique fixes or 1 Boss. Reach Architect with 24 lessons or 3 releases.</small></div></div>'+
 '<div class="byte-grid"><section class="card byte-panel"><span class="byte-kicker">DAILY MISSION / '+level+'</span><h2>Bug Hunt</h2><p>Correct a grammar bug. Earn 30 XP for each new fix.</p><label class="byte-level">Level <select id="byte-bug-level">'+E.levels.map(l=>'<option '+(l===level?'selected':'')+'>'+l+'</option>').join('')+'</select></label><p><b>'+state.fixes.length+'/12</b> unique fixes</p>'+action('bug','Fix the bug')+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">COMMIT STREAK</span><h2>'+m.streak+' days in a row</h2><div class="byte-calendar" aria-label="Activity over 28 days">'+dates+'</div><p>Your calendar shows completed learning activities. It is independent of GitHub.</p></section>'+
 '<section class="card byte-panel"><span class="byte-kicker">BOSS BATTLE</span><h2>Level challenges</h2><p>Get 5 out of 6 right to pass. Earn 60 XP on your first pass per level. Retry any time.</p>'+bosses+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">SKILL TREE</span><h2>Your skills</h2><p>Each branch counts solved game tasks.</p><ul class="byte-skills">'+skills+'</ul></section>'+
 '<section class="card byte-panel"><span class="byte-kicker">RELEASE DAY</span><h2>'+m.releases.length+'/6 portfolio releases</h2><p>Complete every lesson in a level and pass its Boss Battle to earn a release.</p><ul class="byte-releases">'+releases+'</ul>'+action('export','Download release log',m.releases.length?'':'disabled')+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">ACHIEVEMENTS</span><h2>Your badges</h2><ul class="byte-badges">'+badges+'</ul><p>You keep your XP and Byte upgrades when you make a mistake.</p></section></div></div>';
}
function open(mode,level,trigger){
 if(dialog)return;
 const date=new Date(),pool=mode==='bug'?[E.daily(level,date)]:E.boss(level);
 if(!pool.length)return;
 returnAction=trigger?.dataset.byte||null;
 run={mode,level,date,pool,index:0,answers:[],checked:false,order:[],result:null};
 dialog=document.createElement('dialog');dialog.className='byte-dialog';dialog.setAttribute('aria-labelledby','byte-dialog-title');
 document.body.append(dialog);
 dialog.addEventListener('click',click);
 dialog.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='byte-text'){e.preventDefault();checkText();}});
 dialog.addEventListener('close',()=>{
  dialog.remove();dialog=null;run=null;
  window.dispatchEvent(new CustomEvent('coursechange'));
  if(returnAction)document.querySelector('[data-byte="'+returnAction+'"]')?.focus();
  returnAction=null;
 });
 dialog.showModal();showQuestion();
}
function shuffleOptions(q){
 const order=q.options.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 return order;
}
function shell(title,body,mood='ready'){
 dialog.innerHTML='<header class="byte-dialog-head">'+robot(model().rank,mood)+'<div><span class="byte-kicker"><span data-nav>'+(run.mode==='bug'?'BUG HUNT':'BOSS BATTLE')+'</span> / '+esc(run.level)+'</span><h2 id="byte-dialog-title" tabindex="-1">'+esc(title)+'</h2></div><button type="button" class="byte-close" data-byte="close" aria-label="Close mission">×</button></header>'+(window.Voice?.quick()||'')+body;
 if(run.result)dialog.querySelector('.byte-dialog-head .byte-robot').style.display='none';
 if(run.result)dialog.querySelector('.byte-dialog-head').style.gridTemplateColumns='minmax(0,1fr) 36px';
 dialog.querySelector('h2').focus();
}
function showQuestion(){
 const q=run.pool[run.index];run.checked=false;run.order=shuffleOptions(q);run.typed=run.mode==='boss'&&q.skill==='Backend';
 const input=run.typed?'<label class="byte-input-label" for="byte-text">Type the missing word or phrase</label><input id="byte-text" lang="en" autocomplete="off" maxlength="160"><button type="button" class="softbtn" data-byte="check-text">Check</button>':run.order.map(i=>'<button type="button" data-byte="answer-'+i+'" lang="en">'+esc(q.options[i])+'</button>').join('');
 shell('Mission '+(run.index+1)+' / '+run.pool.length,'<progress class="byte-mission-progress" max="'+run.pool.length+'" value="'+run.index+'" aria-label="Mission progress"></progress><p class="byte-kicker" data-no-i18n lang="en">'+esc(q.skill)+'</p><p class="byte-prompt" lang="en">'+esc(q.prompt)+'</p><div class="byte-options" role="group" aria-label="Answer choices">'+input+'</div><div class="byte-feedback" role="status" aria-live="polite"></div><div class="byte-actions">'+(run.mode==='bug'?'<button type="button" class="softbtn" data-byte="hint">Hint</button>':'')+'<button type="button" class="limebtn" data-byte="next" hidden>Next</button></div>');
}
function checkText(){
 if(!run?.typed||run.checked)return;
 const field=dialog.querySelector('#byte-text'),value=field.value.trim();if(!value){field.focus();return;}
 const norm=x=>String(x).normalize('NFKC').toLowerCase().trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
 const q=run.pool[run.index];answer(norm(value)===norm(q.options[q.answer])?q.answer:-1);
}
function answer(i){
 if(run.checked||(!run.order.includes(i)&&!(run.typed&&i===-1)))return;
 const q=run.pool[run.index],ok=i===q.answer;
 run.checked=true;run.answers[run.index]=i;
 dialog.querySelectorAll('[data-byte^="answer-"]').forEach(b=>{b.disabled=true;if(Number(b.dataset.byte.slice(7))===q.answer)b.classList.add('byte-correct');else if(Number(b.dataset.byte.slice(7))===i)b.classList.add('byte-wrong');});
 if(run.typed){dialog.querySelector('#byte-text').readOnly=true;dialog.querySelector('[data-byte="check-text"]').disabled=true;}
 dialog.querySelector('.byte-feedback').innerHTML=encouragement(ok?'correct':'retry',run.index)+'<p><span lang="en">'+esc(q.note)+'</span> <span data-nav>Answer ·</span> <span lang="en">'+esc(q.options[q.answer])+'</span></p>';
 dialog.querySelector('.byte-robot').outerHTML=robot(model().rank,ok?'happy':'thinking');
 const next=dialog.querySelector('[data-byte="next"]');next.hidden=false;next.textContent=run.index===run.pool.length-1?'View results':'Next';next.focus();
}
function finish(){
 const before=stats().xp;
 const result=E.record(state,{mode:run.mode,level:run.level,answers:run.answers,date:run.date});
 state=result.state;run.result=result;
 if(!result.passed)window.StudyChip?.complete();
 if(result.passed){window.studyStore.setItem(key,JSON.stringify(state));window.Course.recordGameActivity(run.mode==='bug'?'bug-'+run.pool[0].id:'boss-'+run.level);}
 const msg=result.passed?(run.mode==='bug'?'Bug fixed! Fix saved.':'Boss defeated! Challenge complete.'):'Your XP is safe. Review the example and try again.';
 shell(result.passed?'Mission complete!':'Mission review','<p class="byte-result"><b>'+result.score+'/'+result.total+'</b> correct answers</p><p>'+esc(msg)+'</p>'+finale(result.passed?(result.score===result.total?'win':'pass'):'care',stats().xp-before)+'<div class="byte-actions">'+action('retry','Try again')+'<button type="button" class="limebtn" data-byte="close">Back</button></div>',result.passed?'happy':'thinking');
}
function click(e){
 const b=e.target.closest('[data-byte]');if(!b||!dialog||!dialog.contains(b))return;
 const a=b.dataset.byte;
 if(a==='close')return dialog.close();
 if(a==='hint'){if(run.mode==='bug'&&!run.checked)dialog.querySelector('.byte-feedback').textContent='Byte: '+run.pool[run.index].note;return;}
 if(a==='check-text')return checkText();
 if(a.startsWith('answer-')&&!run.typed)return answer(Number(a.slice(7)));
 if(a==='next'&&run.checked){if(run.index+1===run.pool.length)return finish();run.index++;return showQuestion();}
 if(a==='retry'&&run.result){run.index=0;run.answers=[];run.result=null;return showQuestion();}
}
function exportLog(){
 const m=model();if(!m.releases.length)return;
 const text='TechEnglish — learning portfolio\n'+m.releases.map(l=>l+' — lessons complete, Boss Battle passed').join('\n')+'\nThese releases record practice and do not certify proficiency.\n';
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='techenglish-release-log.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-byte]');if(!b||!b.closest('#main')||dialog)return;
 const a=b.dataset.byte;
 if(a==='bug'){bugLevel=document.querySelector('#byte-bug-level')?.value||stats().level;open('bug',bugLevel,b);}
 else if(a.startsWith('boss-'))open('boss',a.slice(5),b);
 else if(a==='export')exportLog();
});
function finale(mood,xp=0){return window.byteFinale?.({mood,xp,rank:model().rank,english:true})||encouragement(mood==='care'?'partial':'finished');}
window.ByteGame=Object.freeze({finale,teaser,page,encouragement,avatar:(mood='ready')=>robot(model().rank,mood),rank:()=>model().rank});
})();
