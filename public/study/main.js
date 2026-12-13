const paths={dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',path:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15 M15 6v15',terminal:'M3 5h18v15H3z M7 10l3 3-3 3 M13 16h4',book:'M12 6C9 3 5 4 2 5v14c3-1 7-2 10 1 3-3 7-2 10-1V5c-3-1-7-2-10 1z M12 6v14',folder:'M3 6h7l2 3h9v11H3z',spark:'M12 3l2.2 6.7L21 12l-6.8 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z',settings:'M10 3h4l1 3 3-1 2 3-2 3 2 2-1 4-4 1-1 3h-4l-1-3-3-1-2-3 2-3-1-3 3-2 2 1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',chev:'M9 5l7 7-7 7',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',menu:'M3 5h18 M3 12h18 M3 19h18',time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 2',play:'M7 4l13 8-13 8z',calendar:'M3 6h18v15H3z M7 3v5 M17 3v5 M3 11h18',bot:'M5 7h14v2h2v9h-2v2H5v-2H3V9h2z M12 7V3h3 M8 12v2 M16 12v2 M9 17h6',chat:'M3 4h18v13H9l-5 4v-4H3z',layers:'M12 3l10 5-10 5L2 8z M3 12l9 5 9-5 M3 16l9 5 9-5'};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const $=s=>document.querySelector(s), labels={overview:'Обзор',practice:'Практика',materials:'Материалы',universe:'Developer Universe'};
const modes=[['code','Code in English','Читай код и пиши комментарии на английском.','Код и лексика'],['interview','Interview Room','Тренируй ответы на вопросы техсобеседования.','Диалоги'],['docs','Docs Reading','Разбирай документацию и пополняй словарь.','Чтение']];
const practiceCards=()=>'<div class="prgrid">'+modes.map(([key,t,d,tag])=>'<button class="card prcard" data-mode="'+key+'"><img class="thumb" alt="" src="art/'+key+'.png"><span class="prcopy"><h3>'+t+'</h3><p>'+d+'</p><span class="codehint">'+tag+'</span></span></button>').join('')+'</div>';
function getStats(){return window.Course?.stats()||{xp:0,completed:0,words:0,streak:0,dates:[],goal:10}}
const journeyNames={A1:['Workspace','Первое рабочее пространство'],A2:['Sprint','Планирование спринта'],B1:['API & Docs','Статусы задач и документация'],B2:['Team Review','Ревью и релизы'],C1:['Architecture','Архитектурные решения'],C2:['Global Launch','Профессиональная коммуникация']};
const journeyEscape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function journeyCard(){
 const j=window.Course?.journey?.();
 if(!j)return '';
 const releases=j.stages.filter(s=>s.total>0&&s.completed===s.total).length;
 const rows=j.stages.map(s=>{
  const [name,description]=journeyNames[s.level]||[s.level,''];
  const shipped=s.total>0&&s.completed===s.total;
  return '<li class="journey-stage"><span class="journey-node" aria-hidden="true">'+(shipped?'✓':'·')+'</span><div class="journey-info"><strong lang="en">'+journeyEscape(name)+'</strong><small>'+journeyEscape(description)+'</small><progress max="'+Math.max(1,s.total)+'" value="'+s.completed+'" aria-label="Уроки '+journeyEscape(s.level)+'"></progress></div><span class="journey-count">'+journeyEscape(s.level)+'<br>'+s.completed+'/'+s.total+(shipped?'<br>Релиз':'')+'</span></li>';
 }).join('');
 const next=j.next?'<p class="journey-next">Следующая миссия: <b>'+journeyEscape(j.next.title)+'</b> · '+journeyEscape(j.next.level)+'</p><button type="button" class="limebtn" data-act="nextJourneyLesson">Продолжить миссию</button>':'<p class="journey-next">Все текущие релизы открыты! Можно повторять уроки.</p><button type="button" class="softbtn" data-act="browse">К урокам</button>';
 return '<section class="card activity journey" aria-labelledby="journey-title"><div class="over">DEVELOPER UNIVERSE</div><h2 id="journey-title">Мой виртуальный проект</h2><p>Завершай уроки, чтобы открывать игровые релизы. Это не оценка уровня CEFR.</p><p class="journey-total"><b>'+releases+' / '+j.stages.length+'</b> релизов открыто</p><ol class="journey-track">'+rows+'</ol>'+next+'</section>';
}
function overview(){
const s=getStats(), date=new Date(), ds=new Intl.DateTimeFormat('ru',{weekday:'short',day:'numeric',month:'short'}).format(date);
const weekdays=Array.from({length:7},(_,i)=>{let d=new Date(date);d.setDate(d.getDate()-6+i);return d});
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const usage=studyTime(); const mins=d=>Math.ceil((usage[key(d)]||0)/60); const active=d=>mins(d)>0||s.dates.includes(key(d));const maxMinutes=Math.max(Number(s.goal),...weekdays.map(mins));
return '<div class="welcome"><div><h1>Учебная панель</h1><p>Английский для разработки — от кода до коммуникации.</p></div><span class="date">'+icon('calendar')+ds+'</span></div><div class="columns"><div class="leftcol"><section class="hero"><img src="art/hero.png" alt=""><div class="over">'+icon('terminal')+' УРОК ДНЯ</div><h2>Present Perfect<br>в разработке</h2><div class="meta"><span class="pill">B1</span><span>Грамматика</span> · '+icon('time')+' 10 мин</div><button class="limebtn" data-act="lesson">'+icon('play')+'Начать урок</button></section>'+journeyCard()+'<section><div class="sectiontitle"><h2>Практика</h2><button class="plain" data-page="practice">Все режимы</button></div>'+practiceCards()+'</section><section><div class="sectiontitle"><h2>Мой курс</h2><button class="plain" data-act="browse">Все уровни</button></div><div class="card"><div class="levelrow"><span class="lv">A1</span><div><b>Рабочее место разработчика</b><small>Базовая грамматика и IT-лексика</small></div><button class="plain" data-level="A1">Открыть</button></div><div class="levelrow"><span class="lv">A2</span><div><b>Рабочие будни</b><small>Прошедшее время и задачи команды</small></div><button class="plain" data-level="A2">Открыть</button></div></div></section></div><div class="rightcol">'+(window.ByteGame?.teaser()||'')+'<section class="card mentor"><div class="mentortop"><span class="bot">'+icon('bot')+'</span><h2>Tech Mentor</h2><span class="ai-tag">AI</span></div><p>Твой помощник по английскому. Объяснит правило и поможет разобрать ошибку.</p><button class="softbtn" data-act="mentor">'+icon('chat')+'Открыть чат</button></section><section class="card activity"><h2>Твоя активность</h2><p>Практика за последние 7 дней</p><div class="bars" role="img" aria-label="Дни занятий за неделю">'+weekdays.map(d=>'<i title="'+key(d)+' · '+mins(d)+' мин" style="height:'+(active(d)?Math.max(8,Math.min(100,100*mins(d)/maxMinutes))+'%':'3px')+';opacity:'+(active(d)?1:.35)+'"></i>').join('')+'</div><div class="days">'+weekdays.map(d=>'<span>'+d.toLocaleDateString('ru',{weekday:'short'})+'</span>').join('')+'</div><div class="statsline"><div><b class="streak">ϟ '+s.xp+' XP</b><small>Опыт</small></div><div><b>'+s.streak+'</b><small>Дней подряд</small></div></div><div class="goal-line">Цель на день <b>'+mins(date)+' / '+s.goal+' мин</b></div></section><section class="card activity"><div class="over" style="color:var(--purple)">'+icon('layers')+' A1 — C2</div><h2 style="margin-top:10px">Узнай свой уровень</h2><p>Короткая диагностика поможет выбрать точку старта.</p><button class="plain" style="padding:0;color:var(--purple)" data-act="placement">Пройти тест</button></section></div></div>'}
function materials(){return '<h1>Материалы</h1><div class="card material"><div><h3>Грамматика и IT-лексика</h3><p>Правила курса с примерами из разработки и переводом.</p></div><a class="softbtn" href="/reference/">Читать справочник</a></div>'}
function practiceHub(){return '<h1>Практика</h1><p class="listintro">Выбери рабочую ситуацию для тренировки.</p>'+practiceCards()+'<div class="training-grid"><section class="card activity"><h2>Ежедневная разминка</h2><p>Пять вопросов на грамматику и IT-лексику.</p><button class="limebtn" data-act="warmup">Начать разминку</button></section><section class="card activity"><h2>Повторение слов</h2><p>Закрепи слова из личного словаря по расписанию.</p><button class="limebtn" data-act="review">Повторить слова</button></section></div>'}
function render(){let page=location.hash.slice(1);if(!labels[page])page='overview';$('#crumb').textContent=labels[page];$('main').innerHTML=page==='overview'?overview():page==='practice'?practiceHub():page==='universe'?(window.ByteGame?.page()||materials()):materials();document.querySelectorAll('nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page))}
function studyTime(){try{return JSON.parse(window.studyStore.getItem('te-study-time')||'{}')||{}}catch{return {}}}
let lastInteraction=Date.now(), lastTick=Date.now();
['keydown','pointerdown','scroll'].forEach(type=>document.addEventListener(type,()=>lastInteraction=Date.now(),{passive:true,capture:true}));
setInterval(()=>{
 const now=Date.now(), seconds=Math.min(10,Math.floor((now-lastTick)/1000));lastTick=now;
 if(!seconds||document.hidden||now-lastInteraction>90000||!document.querySelector('.ce-dialog[open],.px-overlay,.tm-dialog[open],.byte-dialog[open]'))return;
 const d=new Date(), key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const times=studyTime();times[key]=(times[key]||0)+seconds;window.studyStore.setItem('te-study-time',JSON.stringify(times));
 if(!location.hash||location.hash==='#overview')render();
},10000);
// Profile art stays local. Only the selected ID is synced.
const faces=[
 ['byte','Byte','#bedeff','<path d="M32 20V10"/><circle cx="32" cy="10" r="4" fill="#bcfa85"/><rect x="8" y="29" width="48" height="11" rx="4" fill="#9581fe"/><rect x="12" y="17" width="40" height="35" rx="12" fill="white"/><rect x="17" y="22" width="30" height="24" rx="8" fill="#182037"/><path stroke="#bdff88" d="M25 29v5m14-5v5m-10 4q3 3 6 0"/>'],
 ['cat','Лунный кот','#d2b4ff','<path fill="#28233e" d="M12 35 14 11l13 10h10l13-10 2 24q0 17-20 17T12 35Z"/><path stroke="#dfff9d" d="M23 32v4m18-4v4"/><path stroke="#ffb6da" d="m30 39 2 2 2-2M18 21l3 3m25-3-3 3"/>'],
 ['orbit','Сатурн','#2c2956','<g transform="rotate(-25 32 32)"><circle cx="32" cy="32" r="18" fill="#ffae86"/><path stroke="#ffe1a9" stroke-width="6" d="M20 25h24M23 43h18"/><path stroke="#cdc1ff" d="M12 28Q-5 36 32 36T52 28"/></g>'],
 ['terminal','Терминал','#c2f493','<rect x="10" y="14" width="44" height="36" rx="8" fill="#1e2936"/><path stroke="#99e3bf" d="M16 21h1m5 0h1m5 0h1"/><path stroke="#d7ff91" d="m20 29 7 6-7 6m13 0h10"/>'],
 ['rocket','Ракета','#9ee6ee','<g transform="rotate(42 32 32)"><path fill="#b57cff" d="m24 26-9 12v9l17-6 17 6v-9l-9-12"/><path fill="white" d="M23 41Q17 20 32 7q15 13 9 34Z"/><circle cx="32" cy="25" r="5" fill="#77c8ff"/><path fill="#ffad58" d="M27 46h10l-5 11Z"/></g>'],
 ['alien','Гость из космоса','#413263','<path fill="#c1fb89" d="M12 28a20 19 0 0 1 40 0Q52 44 32 55 12 44 12 28Z"/><path fill="#161d37" d="M19 27q9 0 9 10-9 0-9-10Zm26 0q-9 0-9 10 9 0 9-10Z"/><path d="M30 44h4"/>'],
 ['star','Звёздочка','#ffbad2','<path fill="#ffea89" d="m32 8 8 15 17 3-12 12 3 17-16-8-16 8 3-17L7 26l17-3Z"/><path d="M26 30v4m12-4v4m-9 4q3 3 6 0"/>'],
 ['astro','Космонавт','#8684ee','<path fill="#d5dafa" d="M12 64q0-19 20-19t20 19"/><rect x="9" y="24" width="46" height="16" rx="4" fill="#ffa973"/><circle cx="32" cy="30" r="20" fill="#fff"/><rect fill="#292943" x="17" y="20" width="30" height="22" rx="10"/><path stroke="#94ecff" d="m24 29 4-4m1 8 6-6"/><path stroke="#fa8b6d" d="M29 57h6"/>']
];
function portrait([,,bg,art]){
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="'+bg+'"/><path d="M9 8v6m-3-3h6m41 40v6m-3-3h6" stroke="#fff" stroke-width="2" opacity=".75"/><g fill="none" stroke="#191933" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>';
}
let face=faces.find(([id])=>id===window.studyStore.getItem('te-avatar'))||faces[0];
$('.avatar').innerHTML=portrait(face);
$('#profile-email').textContent=$('#email').textContent;
$('.face-grid').innerHTML=faces.map(item=>'<label title="'+item[1]+'"><input type="radio" name="face" aria-label="'+item[1]+'" value="'+item[0]+'">'+portrait(item)+'</label>').join('');
const settings=()=>{$('#prefs form').elements.face.value=face[0];const s=getStats(),achievements=[];if(s.completed)achievements.push('Первый урок');if(s.streak>=10)achievements.push('10 дней подряд');if(s.words>=10)achievements.push('10 слов в словаре');$('#learning-stats').innerHTML='<div class="profile-stats"><div><b>'+s.completed+'/48</b><small>Уроков</small></div><div><b>'+s.words+'</b><small>Слов</small></div><div><b>'+s.xp+'</b><small>XP</small></div></div>'+(achievements.length?'<p>'+achievements.join(' · ')+'</p>':'');$('#purpose').value=getStats().focus||'Все направления';$('#norm').value=getStats().goal||10;$('#prefs').showModal();$('#prefs').scrollTop=0};
$('#saveprefs').onclick=()=>{
 const choice=faces.find(([id])=>id===$('#prefs form').elements.face.value);
 if(choice&&choice!==face){
  face=choice;
  $('.avatar').innerHTML=portrait(face);
  window.studyStore.setItem('te-avatar',face[0]);
 }
 Course.setGoal(Number($('#norm').value),$('#purpose').value)};
document.body.classList.toggle('light',window.studyStore.getItem('te-theme')==='light');
document.addEventListener('click',e=>{if(e.target.closest('#hamb')){document.body.classList.toggle('menu');return}if(document.body.classList.contains('menu'))document.body.classList.remove('menu');const b=e.target.closest('[data-page],[data-mode],[data-level],[data-act]');if(!b||!b.closest('#side,.shell'))return;if(b.dataset.page){location.hash=b.dataset.page;return}if(b.dataset.mode)return Practice.open(b.dataset.mode);if(b.dataset.level)return Course.open(b.dataset.level);const act=b.dataset.act;if(act==='mentor')openMentor('');else if(act==='lesson')Course.open('B1');else if(act==='settings')settings();else if(act==='theme'){document.body.classList.toggle('light');window.studyStore.setItem('te-theme',document.body.classList.contains('light')?'light':'dark')}else if(act&&window.Course?.[act])Course[act]()});
window.addEventListener('hashchange',render);window.addEventListener('coursechange',render);render()
function networkStatus(){const status=$('.header-right .mono');status.textContent=navigator.onLine?'workspace online':'workspace offline';$('.live').style.background=navigator.onLine?'':'#e2b56b'}
window.addEventListener('online',networkStatus);window.addEventListener('offline',networkStatus);networkStatus();
