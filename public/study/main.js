const paths={headset:'M3 16v-4a9 9 0 0 1 18 0v4M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z',dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',path:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15 M15 6v15',terminal:'M3 5h18v15H3z M7 10l3 3-3 3 M13 16h4',book:'M12 6C9 3 5 4 2 5v14c3-1 7-2 10 1 3-3 7-2 10-1V5c-3-1-7-2-10 1z M12 6v14',folder:'M3 6h7l2 3h9v11H3z',spark:'M12 3l2.2 6.7L21 12l-6.8 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z',settings:'M10 3h4l1 3 3-1 2 3-2 3 2 2-1 4-4 1-1 3h-4l-1-3-3-1-2-3 2-3-1-3 3-2 2 1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',chev:'M9 5l7 7-7 7',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',menu:'M3 5h18 M3 12h18 M3 19h18',time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 2',play:'M7 4l13 8-13 8z',calendar:'M3 6h18v15H3z M7 3v5 M17 3v5 M3 11h18',bot:'M5 7h14v2h2v9h-2v2H5v-2H3V9h2z M12 7V3h3 M8 12v2 M16 12v2 M9 17h6',chat:'M3 4h18v13H9l-5 4v-4H3z',layers:'M12 3l10 5-10 5L2 8z M3 12l9 5 9-5 M3 16l9 5 9-5'};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const $=s=>document.querySelector(s), labels={shop:'XP Shop',team:'Team chat',sound:'Pronunciation',lab:'Case lab',overview:'Overview',practice:'Practice',materials:'Library',universe:'Developer Universe'};
const modes=[['code','Code in English','Read code and describe what it does.','Code and vocabulary'],['interview','Interview Room','Rehearse a technical interview.','Conversation'],['docs','Docs Reading','Read documentation and learn new words.','Reading']];
const practiceCards=()=>'<div class="prgrid">'+modes.map(([key,t,d,tag])=>'<button class="card prcard" data-mode="'+key+'"><img class="thumb" alt="" loading="lazy" decoding="async" src="art/'+key+'.png"><span class="prcopy"><h3>'+t+'</h3><p>'+d+'</p><span class="codehint">'+tag+'</span></span></button>').join('')+'</div>';
function getStats(){return window.Course?.stats()||{xp:0,completed:0,words:0,streak:0,dates:[],goal:10}}
const journeyNames={A1:['Workspace','Your first workspace'],A2:['Sprint','Sprint planning'],B1:['API & Docs','Status updates and documentation'],B2:['Team Review','Reviews and releases'],C1:['Architecture','Architecture decisions'],C2:['Global Launch','Public communication']};
const journeyEscape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function journeyCard(){
 const j=window.Course?.journey?.();
 if(!j)return '';
 const releases=j.stages.filter(s=>s.total>0&&s.completed===s.total).length;
 const rows=j.stages.map(s=>{
  const [name,description]=journeyNames[s.level]||[s.level,''];
  const shipped=s.total>0&&s.completed===s.total;
  return '<li class="journey-stage"><span class="journey-node" aria-hidden="true">'+(shipped?'✓':'·')+'</span><div class="journey-info"><strong lang="en">'+journeyEscape(name)+'</strong><small>'+journeyEscape(description)+'</small><progress data-nav max="'+Math.max(1,s.total)+'" value="'+s.completed+'" aria-label="Lessons '+journeyEscape(s.level)+'"></progress></div><span class="journey-count">'+journeyEscape(s.level)+'<br>'+s.completed+'/'+s.total+(shipped?'<br>Released':'')+'</span></li>';
 }).join('');
 const next=j.next?'<p class="journey-next">Up next · <b>'+journeyEscape(j.next.title)+'</b> · '+journeyEscape(j.next.level)+'</p><button type="button" class="limebtn" data-act="nextJourneyLesson">Next lesson</button>':'<p class="journey-next">All lessons complete. You can review them at any time.</p><button type="button" class="softbtn" data-act="browse">Back to lessons</button>';
 return '<section class="card activity journey" aria-labelledby="journey-title"><div class="over">DEVELOPER UNIVERSE</div><h2 id="journey-title">My learning path</h2><p>Finish eight lessons to complete a stage. For a release, pass the Boss Battle too.</p><p class="journey-total"><b>'+releases+' / '+j.stages.length+'</b> stages complete</p><ol class="journey-track">'+rows+'</ol>'+next+'</section>';
}
let profile={first:'',last:''};
try{
 const stored=JSON.parse(window.studyStore.getItem('te-profile'));
 if(typeof stored?.first==='string'&&typeof stored?.last==='string')profile=stored;
}catch{}
function portfolioLinks(){
 return '<section class="card activity career-tools"><div class="over">CASE LAB / 48 CASES</div><h2>English at work</h2><p>Try a case. Write a résumé. Build a flashcard app.</p><div class="byte-actions"><a class="limebtn" data-nav href="#lab">Cases</a><a class="softbtn" data-nav href="#lab/listen">Listening</a><a class="softbtn" data-nav href="#lab/cv">Résumé</a><a class="softbtn" data-nav href="#lab/project">My project</a></div></section>';
}
function overview(){
 const next=Course.journey().next;
 const hello=profile.first?'<span data-nav>Hi,</span> <span data-no-i18n>'+journeyEscape(profile.first)+'!</span>':'My workspace';
 const intro={A1:'Start with short messages about your tools and your team.',A2:'Talk about your day and plan your next sprint.',B1:'Explain progress and read project documentation.',B2:'Review a pull request and explain a release decision.',C1:'Negotiate constraints and defend an architecture proposal.',C2:'Qualify technical claims for a public audience.'};
const s=getStats(), date=new Date(), ds=new Intl.DateTimeFormat(window.TENav.language(),{weekday:'short',day:'numeric',month:'short'}).format(date);
return '<div class="welcome"><div><h1>'+hello+'</h1><p>'+intro[s.level]+'</p></div><span class="date">'+icon('calendar')+'<span data-today>'+ds+'</span></span></div><div class="columns"><div class="leftcol"><div id="quick-tour" hidden></div><section class="hero"><img src="art/hero.webp" alt="" width="976" height="656" fetchpriority="high" decoding="async"><div class="over">'+icon('terminal')+' UP NEXT</div><h2 '+(next?'lang="en" data-no-i18n':'data-nav')+'>'+journeyEscape(next?.title||'Review your course')+'</h2><div class="meta"><span class="pill">'+(next?.level||s.level)+'</span><span data-nav data-ru="Грамматика">Grammar</span> · '+icon('time')+' <span data-nav>10 min</span></div><button class="limebtn" data-act="lesson">'+icon('play')+'Start lesson</button></section><section id="byte-plan" class="card"></section>'+journeyCard()+'<section><div class="sectiontitle"><h2>Practice</h2><button class="plain" data-page="practice">All modes</button></div>'+practiceCards()+'</section><section><div class="sectiontitle"><h2>My course</h2><button class="plain" data-act="browse">All levels</button></div><div class="card">'+Course.titles().map(l=>'<div class="levelrow"><span class="lv">'+l.level+'</span><div><b>'+l.title+'</b><small>'+l.topic.split(' · ')[1]+'</small></div><button class="plain" data-nav data-level="'+l.level+'">Open</button></div>').join('')+'</div></section></div><div class="rightcol"><section class="sc-surface"><div class="sc-head"><h2 data-nav>Practice streak</h2><span>'+s.xp+' XP</span></div><div data-chip-panel></div></section>'+(window.ByteGame?.teaser()||'')+'<section class="card mentor"><div class="mentortop"><span class="bot">'+icon('bot')+'</span><h2>Tech Mentor</h2><span class="ai-tag">AI</span></div><p>Ask Byte for a rule, an example or help with a mistake.</p><button class="softbtn" data-act="mentor">'+icon('chat')+'Open chat</button></section><section class="card activity"><div class="over" style="color:var(--purple)">'+icon('layers')+' A1 — C2</div><h2 style="margin-top:10px">Find your level</h2><p>A short test suggests where to start.</p><button class="plain" style="padding:0;color:var(--purple)" data-act="placement">Check my level</button></section></div></div>'}
function materials(){return '<h1>Library</h1><a class="softbtn" href="#sound" data-ru="Тренировать произношение">Practise pronunciation</a><div id="sources"></div><div class="card material"><div><h3>Grammar and IT vocabulary</h3><p>English rules with examples from software development.</p></div><a class="softbtn" data-nav href="/reference/">Read the guide</a></div>'}
function skillLinks(){
 return '<div class="trainer-links">'+[['lab/listen','Listening','Аудирование'],['sound','Pronunciation','Произношение'],['team','Team chat','Рабочий чат'],['lab','Case lab','Практикум'],['universe','Developer Universe','Мир разработчика']].map(([page,en,ru])=>'<button class="softbtn" data-page="'+page+'" data-ru="'+ru+'">'+en+'</button>').join('')+'</div>';
}
function practiceHub(){return '<h1>Practice</h1><p class="listintro">Choose a situation to practise.</p>'+skillLinks()+portfolioLinks()+practiceCards()+'<div class="training-grid"><section class="card activity"><h2>Daily warm-up</h2><p>Five grammar and vocabulary questions.</p><button class="limebtn" data-act="warmup">Start warm-up</button></section><section class="card activity"><h2>Word review</h2><p>Review words from your own list.</p><button class="limebtn" data-act="review">Review words</button></section></div>'}
function updateWallet(){
 $('#wallet').textContent='✦ '+XPShop.balance(XPShop.read())+' XP';
}
function mountShop(){
 updateWallet();
 const host=$('#xpStore');
 if(host)XPShop.mount(host,{portrait,current:()=>face[0],equip(item){
  if(!faces.some(f=>f[0]===item[0])){faces.push(item);refreshFaces()}
  face=item;
  $('.avatar').innerHTML=portrait(face);
  window.studyStore.setItem('te-avatar',face[0]);
 }});
}
function render(event){
 updateWallet();
 const [route,id]=location.hash.slice(1).split('/');
 const page=Object.hasOwn(labels,route)?route:'overview';
 if(event?.type==='coursechange'&&page==='materials'&&$('#sources'))return;
 if(event?.type==='coursechange'&&page==='lab'&&$('#worklab')){
  if($('#worklab .wl-grid')&&!$('#worklab .wl-run, #worklab .wl-studio'))window.WorkLab.mount($('#worklab'));
  return;
 }
 if((page==='sound'||page==='team')&&event?.type==='coursechange')return;
 window.SoundLab?.unmount();
 window.WorkLab.unmount();
 const listening=page==='lab'&&id==='listen';
 if(page==='shop')$('#crumb').dataset.ru='Магазин XP';else delete $('#crumb').dataset.ru;
 $('#crumb').textContent=listening?'Listening':labels[page];
 $('main').innerHTML=page==='shop'?'<div id="xpStore" data-no-i18n></div>':page==='team'?'<div id="team"></div>':page==='sound'?'<div id="soundlab"></div>':page==='overview'?overview():page==='practice'?practiceHub():page==='universe'?(window.ByteGame?.page()||materials()):page==='lab'?'<div id="worklab" class="wl"></div>':materials();
 if(page==='shop')mountShop();
 if(page==='team')window.TeamLab.mount($('#team'));
 if(page==='overview'){
  window.TeamLab.plan($('#byte-plan'));
  window.TeamLab.guide($('#quick-tour'));
 }
 const activeMode=document.querySelector('#modes button[data-page="'+(listening?'lab/listen':page)+'"]');
 if(activeMode)$('#modes').open=true;
 $('#modes').classList.toggle('current',!!activeMode);
 if(page==='sound')window.SoundLab.mount($('#soundlab'));
 if(page==='materials')window.SourceLibrary?.mount($('#sources'));
 if(page==='lab')window.WorkLab.mount($('#worklab'));
 document.querySelectorAll('nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===(listening?'lab/listen':page)));
 if(route==='lesson'&&/^(?:[0-9]|[1-3][0-9]|4[0-7])$/.test(id)){
  history.replaceState(null,'','#overview');Course.open(window.TENav.levels[Math.floor(+id/8)],+id%8);
 }
 if(event?.type==='hashchange')scrollTo(0,0);
}
// Profile art stays local. Only the selected ID is synced.
const faces=[
 ['byte','Byte','#bedeff','<path d="M32 20V10"/><circle cx="32" cy="10" r="4" fill="#bcfa85"/><rect x="8" y="29" width="48" height="11" rx="4" fill="#9581fe"/><rect x="12" y="17" width="40" height="35" rx="12" fill="white"/><rect x="17" y="22" width="30" height="24" rx="8" fill="#182037"/><path stroke="#bdff88" d="M25 29v5m14-5v5m-10 4q3 3 6 0"/>'],
 ['cat','Moon cat','#d2b4ff','<path fill="#28233e" d="M12 35 14 11l13 10h10l13-10 2 24q0 17-20 17T12 35Z"/><path stroke="#dfff9d" d="M23 32v4m18-4v4"/><path stroke="#ffb6da" d="m30 39 2 2 2-2M18 21l3 3m25-3-3 3"/>'],
 ['orbit','Saturn','#2c2956','<g transform="rotate(-25 32 32)"><circle cx="32" cy="32" r="18" fill="#ffae86"/><path stroke="#ffe1a9" stroke-width="6" d="M20 25h24M23 43h18"/><path stroke="#cdc1ff" d="M12 28Q-5 36 32 36T52 28"/></g>'],
 ['terminal','Terminal','#c2f493','<rect x="10" y="14" width="44" height="36" rx="8" fill="#1e2936"/><path stroke="#99e3bf" d="M16 21h1m5 0h1m5 0h1"/><path stroke="#d7ff91" d="m20 29 7 6-7 6m13 0h10"/>'],
 ['rocket','Rocket','#9ee6ee','<g transform="rotate(42 32 32)"><path fill="#b57cff" d="m24 26-9 12v9l17-6 17 6v-9l-9-12"/><path fill="white" d="M23 41Q17 20 32 7q15 13 9 34Z"/><circle cx="32" cy="25" r="5" fill="#77c8ff"/><path fill="#ffad58" d="M27 46h10l-5 11Z"/></g>'],
 ['alien','Alien','#413263','<path fill="#c1fb89" d="M12 28a20 19 0 0 1 40 0Q52 44 32 55 12 44 12 28Z"/><path fill="#161d37" d="M19 27q9 0 9 10-9 0-9-10Zm26 0q-9 0-9 10 9 0 9-10Z"/><path d="M30 44h4"/>'],
 ['star','Star','#ffbad2','<path fill="#ffea89" d="m32 8 8 15 17 3-12 12 3 17-16-8-16 8 3-17L7 26l17-3Z"/><path d="M26 30v4m12-4v4m-9 4q3 3 6 0"/>'],
 ['astro','Astronaut','#8684ee','<path fill="#d5dafa" d="M12 64q0-19 20-19t20 19"/><rect x="9" y="24" width="46" height="16" rx="4" fill="#ffa973"/><circle cx="32" cy="30" r="20" fill="#fff"/><rect fill="#292943" x="17" y="20" width="30" height="22" rx="10"/><path stroke="#94ecff" d="m24 29 4-4m1 8 6-6"/><path stroke="#fa8b6d" d="M29 57h6"/>']
];
function portrait([,,bg,art]){
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="'+bg+'"/><path d="M9 8v6m-3-3h6m41 40v6m-3-3h6" stroke="#fff" stroke-width="2" opacity=".75"/><g fill="none" stroke="#191933" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>';
}
const unlockedFaces=new Set(XPShop.read().owned);
for(const item of XPShop.items)if(item.face&&unlockedFaces.has(item.id))faces.push(item.face);
let face=faces.find(([id])=>id===window.studyStore.getItem('te-avatar'))||faces[0];
$('.avatar').innerHTML=portrait(face);
$('#profile-email').textContent=window.guestMode?'Guest':$('#email').textContent;
if(window.guestMode)$('#profile-email').dataset.nav='';
function refreshFaces(){$('.face-grid').innerHTML=faces.map(item=>'<label data-nav title="'+item[1]+'"><input data-nav type="radio" name="face" aria-label="'+item[1]+'" value="'+item[0]+'">'+portrait(item)+'</label>').join('');}
refreshFaces();
function displayName(){
 const email=$('#email'),name=[profile.first,profile.last].filter(Boolean).join(' ');
 if(window.guestMode&&!name){email.dataset.nav='';email.textContent='Guest';}
 else{delete email.dataset.nav;email.textContent=name||$('#profile-email').textContent;}
 window.TENav.sync(email);
}
displayName();
$('#closeprefs').onclick=()=>$('#prefs').close();
const settings=()=>{
 const fields=$('#prefs form').elements;
 fields.firstName.value=profile.first;fields.lastName.value=profile.last;
 $('#user-level').value=getStats().level;
 $('#prefs form').elements.face.value=face[0];const s=getStats(),achievements=[];if(s.completed)achievements.push('First lesson');if(s.streak>=10)achievements.push('10-day streak');if(s.words>=10)achievements.push('10 saved words');$('#learning-stats').innerHTML='<div class="profile-stats"><div><b>'+s.completed+'/48</b><small>Lessons</small></div><div><b>'+s.words+'</b><small>Words</small></div><div><b>'+s.xp+'</b><small>XP</small></div></div>'+(achievements.length?'<p>'+achievements.map(value=>'<span data-nav>'+value+'</span>').join(' · ')+'</p>':'');$('#purpose').value=getStats().focus||'All skills';$('#norm').value=getStats().goal||10;$('#prefs').showModal();$('#prefs').scrollTop=0};
$('#prefs form').onsubmit=e=>{
 e.preventDefault();
 const {firstName,lastName}=e.target.elements;
 if(!firstName.value.trim()){firstName.value='';firstName.reportValidity();return}
 profile={first:firstName.value.trim(),last:lastName.value.trim()};
 window.studyStore.setItem('te-profile',JSON.stringify(profile));displayName();

 const choice=faces.find(([id])=>id===$('#prefs form').elements.face.value);
 if(choice&&choice!==face){
  face=choice;
  $('.avatar').innerHTML=portrait(face);
  window.studyStore.setItem('te-avatar',face[0]);
 }
 Course.setGoal(Number($('#norm').value),$('#purpose').value,$('#user-level').value);$('#prefs').close()};
document.body.classList.toggle('light',window.studyStore.getItem('te-theme')==='light');
document.addEventListener('click',e=>{if(e.target.closest('#modes summary'))return;if(e.target.closest('#hamb')){document.body.classList.toggle('menu');return}if(document.body.classList.contains('menu'))document.body.classList.remove('menu');const b=e.target.closest('[data-page],[data-mode],[data-level],[data-act]');if(!b||!b.closest('#side,.shell'))return;if(b.dataset.page){if(location.hash==='#'+b.dataset.page)scrollTo(0,0);else location.hash=b.dataset.page;return}if(b.dataset.mode)return Practice.open(b.dataset.mode);if(b.dataset.level)return Course.browse(b.dataset.level);const act=b.dataset.act;if(act==='mentor')openMentor('');else if(act==='lesson')Course.nextJourneyLesson();else if(act==='settings')settings();else if(act==='theme'){document.body.classList.toggle('light');window.studyStore.setItem('te-theme',document.body.classList.contains('light')?'light':'dark')}else if(act&&window.Course?.[act])Course[act]()});
$('#help-tour').onclick=()=>{
 document.body.classList.remove('menu');
 window.TeamLab.guide(null,true);
};
window.addEventListener('hashchange',render);window.addEventListener('coursechange',render);render();
function networkStatus(){const status=$('.header-right .mono');status.textContent=navigator.onLine?'workspace online':'workspace offline';$('.live').style.background=navigator.onLine?'':'#e2b56b'}
window.addEventListener('online',networkStatus);window.addEventListener('offline',networkStatus);networkStatus();

window.addEventListener('te-language-change',()=>{
 if($('#xpStore'))mountShop();
 const plan=$('#byte-plan');
 if(plan){plan.replaceChildren();window.TeamLab.plan(plan);window.TeamLab.guide($('#quick-tour'))}
 const el=document.querySelector('[data-today]');if(el)el.textContent=new Intl.DateTimeFormat(window.TENav.language(),{weekday:'short',day:'numeric',month:'short'}).format(new Date());});
