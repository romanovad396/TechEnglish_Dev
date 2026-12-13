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
 const smile=mood==='thinking'?'M52 69h16':mood==='happy'?'M50 65Q60 79 70 65':'M53 68Q60 75 67 68';
 return '<svg class="byte-robot byte-rank-'+rank+' byte-'+mood+'" viewBox="0 0 120 128" aria-hidden="true" focusable="false"><ellipse cx="60" cy="114" rx="34" ry="6" fill="currentColor" opacity=".16"/><g class="byte-float"><path d="M60 26V15" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="12" r="5" fill="#d5f9a5"/><rect x="23" y="30" width="74" height="59" rx="22" fill="currentColor"/><rect x="30" y="37" width="60" height="43" rx="16" fill="#141c2b"/><rect class="byte-eye" x="41" y="48" width="9" height="15" rx="4.5" fill="#d5f9a5"/><rect class="byte-eye" x="70" y="48" width="9" height="15" rx="4.5" fill="#d5f9a5"/><path d="'+smile+'" stroke="#d5f9a5" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="15" y="49" width="10" height="23" rx="5" fill="currentColor"/><rect x="95" y="49" width="10" height="23" rx="5" fill="currentColor"/><rect x="42" y="92" width="36" height="13" rx="6" fill="currentColor"/><path d="M50 98h20" stroke="#182033" stroke-width="3" stroke-linecap="round"/>'+(rank>1?'<path d="M16 84l-9 11 18-3M104 84l9 11-18-3" fill="currentColor"/>':'')+(rank>2?'<circle cx="60" cy="59" r="48" stroke="currentColor" stroke-dasharray="4 8" fill="none" opacity=".65"/>':'')+'</g></svg>';
}
function messageHTML(message){
 return '<div class="byte-note"><span class="byte-note-label">Byte</span><span lang="en">'+esc(message.en)+'</span><span lang="ru" class="byte-translation">'+esc(message.ru)+'</span></div>';
}
function encouragement(kind,step=0){return messageHTML(E.encouragement(kind,new Date(),step));}
function speech(){return messageHTML(E.motivation(state,stats(),journey(),new Date()));}
function teaser(){
 const m=model();
 return '<section class="card byte-teaser" aria-labelledby="byte-teaser-title">'+robot(m.rank,state.dates.includes(E.day(new Date()))?'happy':'ready')+'<div><span class="byte-kicker">YOUR LEARNING SIDEKICK</span><h2 id="byte-teaser-title">'+version(m.rank)+'</h2>'+speech()+'<div class="byte-actions"><button class="limebtn" data-page="universe">Открыть Developer Universe</button><button class="softbtn" data-act="warmup">5 вопросов</button></div></div></section>';
}
function action(name,label,extra=''){return '<button type="button" class="softbtn" data-byte="'+name+'" '+extra+'>'+esc(label)+'</button>';}
function page(){
 const m=model(),s=stats(),j=journey(),level=E.levels.includes(bugLevel)?bugLevel:E.levels.includes(s.level)?s.level:'A1';
 const dates=m.calendar.map(d=>'<span class="byte-day '+(d.active?'byte-active':'')+'" title="'+d.key+' · '+(d.active?'занятие':'нет занятия')+'" aria-label="'+d.key+' '+(d.active?'занятие':'нет занятия')+'">'+(d.active?'✓':'·')+'</span>').join('');
 const skills=m.skills.map(x=>'<li><b>'+esc(x.name)+'</b><progress max="'+x.total+'" value="'+x.done+'" aria-label="'+esc(x.name)+'"></progress><small>'+x.done+'/'+x.total+' заданий</small></li>').join('');
 const bosses=E.levels.map(l=>'<div class="byte-boss-row"><span><b>'+l+'</b> · '+(state.bosses.includes(l)?'Пройден':'6 заданий')+'</span>'+action('boss-'+l,state.bosses.includes(l)?'Повторить':'Начать')+'</div>').join('');
 const badges=m.badges.map(b=>'<li class="'+(b.earned?'byte-earned':'')+'"><span aria-hidden="true">'+(b.earned?'◆':'◇')+'</span><b>'+esc(b.name)+'</b><small>'+esc(b.criteria)+'</small><small>'+(b.earned?'Получено':'Ещё не получено')+'</small></li>').join('');
 const releases=j.stages.map(t=>'<li><b>'+esc(t.level)+'</b><span>'+t.completed+'/'+t.total+' уроков · '+(state.bosses.includes(t.level)?'Boss ✓':'Boss ещё не пройден')+'</span><strong>'+(m.releases.includes(t.level)?'Выпущен':'В разработке')+'</strong></li>').join('');
 return '<div class="byte-universe"><div class="byte-hero card">'+robot(m.rank,'ready')+'<div><span class="byte-kicker">DEVELOPER UNIVERSE / '+esc(rankName[m.rank])+'</span><h1>Привет, я '+version(m.rank)+'!</h1>'+speech()+'<div class="byte-actions"><button class="limebtn" data-act="nextJourneyLesson">Следующий урок</button><button class="softbtn" data-act="mentor">Поговорить с Tech Mentor</button><button class="softbtn" data-act="warmup">Короткая разминка</button></div><small>Улучшения Byte: 4 урока, 3 разных бага или 1 Boss для Developer; 24 урока или 3 релиза для Architect.</small></div></div>'+
 '<div class="byte-grid"><section class="card byte-panel"><span class="byte-kicker">DAILY MISSION / '+level+'</span><h2>Bug Hunt</h2><p>Исправь грамматический баг. За каждый новый баг +30 XP.</p><label class="byte-level">Уровень <select id="byte-bug-level">'+E.levels.map(l=>'<option '+(l===level?'selected':'')+'>'+l+'</option>').join('')+'</select></label><p><b>'+state.fixes.length+'/12</b> уникальных багов закрыто</p>'+action('bug','Fix the bug')+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">COMMIT STREAK</span><h2>'+m.streak+' дней подряд</h2><div class="byte-calendar" aria-label="Активность за последние 28 дней">'+dates+'</div><p>Учебный коммит — день с завершённым уроком, повторением или успешной игровой миссией. Это не коммиты GitHub.</p></section>'+
 '<section class="card byte-panel"><span class="byte-kicker">BOSS BATTLE</span><h2>Испытания по уровням</h2><p>6 вопросов · нужно 5 правильных. Первый успех +60 XP. Повторять можно без ограничений.</p>'+bosses+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">SKILL TREE</span><h2>Дерево практики</h2><p>Ветки показывают решённые игровые задачи, а не профессиональную квалификацию.</p><ul class="byte-skills">'+skills+'</ul></section>'+
 '<section class="card byte-panel"><span class="byte-kicker">RELEASE DAY</span><h2>'+m.releases.length+'/6 релизов в портфолио</h2><p>Заверши все уроки уровня и пройди его Boss Battle, чтобы выпустить учебный релиз.</p><ul class="byte-releases">'+releases+'</ul>'+action('export','Скачать журнал релизов',m.releases.length?'':'disabled')+'</section>'+
 '<section class="card byte-panel"><span class="byte-kicker">ACHIEVEMENTS</span><h2>Коллекция достижений</h2><ul class="byte-badges">'+badges+'</ul><p>Ошибки не отнимают XP, жизни или улучшения Byte.</p></section></div></div>';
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
 dialog.innerHTML='<header class="byte-dialog-head">'+robot(model().rank,mood)+'<div><span class="byte-kicker">'+(run.mode==='bug'?'BUG HUNT':'BOSS BATTLE')+' / '+esc(run.level)+'</span><h2 id="byte-dialog-title" tabindex="-1">'+esc(title)+'</h2></div><button type="button" class="byte-close" data-byte="close" aria-label="Закрыть миссию">×</button></header>'+body;
 if(run.result)dialog.querySelector('.byte-dialog-head .byte-robot').style.display='none';
 if(run.result)dialog.querySelector('.byte-dialog-head').style.gridTemplateColumns='minmax(0,1fr) 36px';
 dialog.querySelector('h2').focus();
}
function showQuestion(){
 const q=run.pool[run.index];run.checked=false;run.order=shuffleOptions(q);run.typed=run.mode==='boss'&&q.skill==='Backend';
 const input=run.typed?'<label class="byte-input-label" for="byte-text">Введи пропущенное слово или фразу</label><input id="byte-text" lang="en" autocomplete="off" maxlength="160"><button type="button" class="softbtn" data-byte="check-text">Проверить</button>':run.order.map(i=>'<button type="button" data-byte="answer-'+i+'" lang="en">'+esc(q.options[i])+'</button>').join('');
 shell('Миссия '+(run.index+1)+' / '+run.pool.length,'<progress class="byte-mission-progress" max="'+run.pool.length+'" value="'+run.index+'" aria-label="Прогресс миссии"></progress><p class="byte-kicker">'+esc(q.skill)+'</p><p class="byte-prompt" lang="en">'+esc(q.prompt)+'</p><div class="byte-options" role="group" aria-label="Варианты ответа">'+input+'</div><div class="byte-feedback" role="status" aria-live="polite"></div><div class="byte-actions">'+(run.mode==='bug'?'<button type="button" class="softbtn" data-byte="hint">Подсказка Byte</button>':'')+'<button type="button" class="limebtn" data-byte="next" hidden>Далее</button></div>');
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
 dialog.querySelector('.byte-feedback').innerHTML=encouragement(ok?'correct':'retry',run.index)+'<p>'+esc(q.note)+' Ответ: <span lang="en">'+esc(q.options[q.answer])+'</span></p>';
 dialog.querySelector('.byte-robot').outerHTML=robot(model().rank,ok?'happy':'thinking');
 const next=dialog.querySelector('[data-byte="next"]');next.hidden=false;next.textContent=run.index===run.pool.length-1?'Результат':'Следующее задание';next.focus();
}
function finish(){
 const before=stats().xp;
 const result=E.record(state,{mode:run.mode,level:run.level,answers:run.answers,date:run.date});
 state=result.state;run.result=result;
 if(result.passed){window.studyStore.setItem(key,JSON.stringify(state));window.Course.recordGameActivity(run.mode==='bug'?'bug-'+run.pool[0].id:'boss-'+run.level);}
 const msg=result.passed?(run.mode==='bug'?'Bug fixed! Исправление сохранено.':'Boss defeated! Испытание пройдено.'):'Это тренировка, а не штраф. Попробуй ещё раз после разбора.';
 shell(result.passed?'Mission complete!':'Mission review','<p class="byte-result"><b>'+result.score+'/'+result.total+'</b> правильных ответов</p><p>'+esc(msg)+'</p>'+finale(result.passed?(result.score===result.total?'win':'pass'):'care',stats().xp-before)+'<div class="byte-actions">'+action('retry','Повторить')+'<button type="button" class="limebtn" data-byte="close">К проекту</button></div>',result.passed?'happy':'thinking');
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
 const text='TechEnglish — учебное портфолио\n'+m.releases.map(l=>l+' — уроки завершены, Boss Battle пройден').join('\n')+'\nЭто учебные игровые релизы, не сертификат CEFR.\n';
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='techenglish-release-log.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-byte]');if(!b||!b.closest('#main')||dialog)return;
 const a=b.dataset.byte;
 if(a==='bug'){bugLevel=document.querySelector('#byte-bug-level')?.value||stats().level;open('bug',bugLevel,b);}
 else if(a.startsWith('boss-'))open('boss',a.slice(5),b);
 else if(a==='export')exportLog();
});
function finale(mood,xp=0){return window.byteFinale?.({mood,xp,rank:model().rank})||encouragement(mood==='care'?'partial':'finished');}
window.ByteGame=Object.freeze({finale,teaser,page,encouragement,avatar:()=>robot(model().rank)});
})();
