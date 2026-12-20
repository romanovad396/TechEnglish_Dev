// Local calendar days are independent of UTC offsets and daylight saving changes.
(() => {
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 function offset(date,n){
  return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n,12);
 }
 const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&day(new Date(s+'T12:00:00'))===s;
 function summary(date,dates,times,goal=10){
  const today=day(date);
  const days=new Set(dates.filter(k=>valid(k)&&k<=today));
  let streak=0,previous,best=0,run=0;
  for(const k of [...days].sort()){
   run=k===previous?run+1:1;
   previous=day(offset(new Date(k+'T12:00:00'),1));
   best=Math.max(best,run);
  }
  const skip=days.has(today)?0:1;
  while(days.has(day(offset(date,-streak-skip))))streak++;
  const seconds=k=>Number.isFinite(times[k])?Math.min(90000,Math.max(times[k],0)):0;
  const total=Object.keys(times).reduce((s,k)=>s+(valid(k)&&k<=today?seconds(k):0),0);
  const week=Array.from({length:7},(_,i)=>{
   const dateInWeek=offset(date,i-6),key=day(dateInWeek);
   return {key,date:dateInWeek,active:days.has(key),time:seconds(key)};
  });
  return {streak,best,count:days.size,done:days.has(today),today:seconds(today),total,week,goal,dates:[...days]};
 }
 function addTime(times,start,end){
  while(start<end){
   const date=new Date(start),key=day(date);
   const midnight=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1).getTime();
   const until=Math.min(end,midnight);
   const old=Number.isFinite(times[key])?times[key]:0;
   times[key]=Math.round((old+(until-start)/1000)*1000)/1000;
   start=until;
  }
 }
 // The public lab and demos share the browser's guest workspace.
 const cache={};
 const guest=()=>{
  try{return JSON.parse(localStorage.getItem('te-free-v1')||'{}')||{}}catch{return cache}
 };
 function read(key,fallback){
  try{return JSON.parse((window.studyStore||{getItem:k=>guest()[k]}).getItem(key)||'null')??fallback}catch{return fallback}
 }
 function write(key,data){
  const raw=JSON.stringify(data);
  if(window.studyStore)return window.studyStore.setItem(key,raw);
  cache[key]=raw;
  try{localStorage.setItem('te-free-v1',JSON.stringify({...guest(),[key]:raw}))}catch{}
 }
 const keyTime='te-study-time',keyExtra='te-chip-days';
 function days(source){
  const course=source||read('techenglish-course-v1',{}).dates;
  return [course,read('techenglish-byte-v1',{}).dates,read(keyExtra,[])].flatMap(a=>Array.isArray(a)?a:[]);
 }
 let pending={},dirty=false,lastWrite=0;
 function usage(){
  const t=read(keyTime,{});
  for(const [date,sec] of Object.entries(pending))t[date]=(Number(t[date])||0)+sec;
  return t;
 }
 function stats(){
  const course=read('techenglish-course-v1',{});
  return summary(new Date(),days(course.dates),usage(),[5,10,20].includes(course.goal)?course.goal:10);
 }
 const tasks='.ce-dialog[open] .ce-prompt,.px-overlay .px-meter,.byte-dialog[open] .byte-mission-progress,.ear-card .ear-response,.wl-run,.wl-studio,body[data-sky="demo"] article[data-answer]:not([data-done])';
 let active=false,last=Date.now(),interaction=last;
 function flush(now){
  if(!dirty)return;
  write(keyTime,usage());pending={};dirty=false;lastWrite=now;
 }
 function tick(force=false){
  const now=Date.now(),until=Math.min(now,interaction+90000);
  if(active&&until>last&&now-last<15000){
   addTime(pending,last,until);dirty=true;
  }
  last=now;
  active=!document.hidden&&!document.querySelector('#chip-info[open],#voice-picker[open],#prefs[open]')&&!!document.querySelector(tasks);
  if(force||!active||now-lastWrite>=15000)flush(now);
 }
 const tr=(a,b)=>document.documentElement.dataset.nav==='ru'?b:a;
 const mins=s=>s>0&&s<60?'&lt;1':String(Math.floor(s/60));
 const duration=s=>mins(s)+tr(' min',' мин');
 const countDays=n=>n+' '+tr(n===1?'day':'days',n%10===1&&n%100!==11?'день':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дня':'дней');
 const chip=`<svg class="sc-die" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M16 3v7m8-7v7m8-7v7m8-7v7M16 46v7m8-7v7m8-7v7m8-7v7M3 16h7m-7 8h7m-7 8h7m-7 8h7m36-24h7m-7 8h7m-7 8h7m-7 8h7"/>
  <rect x="9" y="9" width="38" height="38" rx="8" fill="currentColor" fill-opacity=".14"/>
  <path d="m19 21 7 7-7 7m10 0h8"/></svg>`;
 function card(s){
  const ratio=Math.min(1,s.today/(60*s.goal));
  const status=s.done?tr('Today is logged','День засчитан'):tr('Finish a session today','Заверши занятие сегодня');
  return `<div class="sc-top">${chip}<div><strong>${countDays(s.streak)}</strong><span>${tr('in a row','подряд')}</span></div></div>
   <div class="sc-power"><b>${tr('Today','Сегодня')}</b><span>${mins(s.today)} / ${s.goal} ${tr('min','мин')}</span></div>
   <div class="sc-cells" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--fill:${Math.max(0,Math.min(100,100*(12*ratio-i)))}%"></i>`).join('')}</div>
   <div class="sc-week">${s.week.map(d=>`<span title="${d.key} · ${duration(d.time)}"><b class="${d.active?'sc-on':''}">${d.active?'✓':d.date.getDate()}</b>${d.date.toLocaleDateString(tr('en','ru'),{weekday:'short'})}</span>`).join('')}</div>
   <p class="sc-state">${s.done?'✓ ':''}${status}</p>
   <div class="sc-totals"><div><strong>${s.count}</strong>${tr('Study days','Дней занятий')}</div><div><strong>${duration(s.total)}</strong>${tr('Total time','Всего времени')}</div></div>`;
 }
 function paint(){
  const nodes=document.querySelectorAll('[data-chip],[data-chip-panel]');
  if(!nodes.length)return;
  const s=stats();
  const label=tr('Practice streak','Серия занятий');
  for(const el of nodes){
   const mini=el.hasAttribute('data-chip');
   const html=mini?chip+'<b>'+countDays(s.streak)+'</b><span>'+duration(s.today)+'</span>':card(s);
   if(el._chip===html)continue;
   el._chip=html;el.innerHTML=html;
   el.classList.toggle('sc-charged',s.done);
   if(mini){
    el.title=label+' · '+countDays(s.streak)+' · '+tr('Today','Сегодня')+' '+duration(s.today).replace('&lt;', '<');
    el.setAttribute('aria-label',el.title);
   }
  }
 }
 function complete(){
  tick(true);
  const today=day(new Date());
  if(!days().includes(today)){
   write(keyExtra,[...new Set([...read(keyExtra,[]),today])]);
   document.querySelectorAll('[data-chip]').forEach(b=>b.classList.add('sc-pulse'));
   setTimeout(()=>document.querySelectorAll('.sc-pulse').forEach(b=>b.classList.remove('sc-pulse')),1200);
  }
  paint();
 }
 function details(){
  const d=document.createElement('dialog');d.id='chip-info';d.className='sc-surface';d.setAttribute('aria-labelledby','sc-title');
  d.innerHTML=`<div class="sc-head"><h2 id="sc-title">${tr('Practice streak','Серия занятий')}</h2><button type="button" aria-label="${tr('Close','Закрыть')}">×</button></div><div data-chip-panel></div>
   <p>${tr('Best streak','Лучшая серия')} · ${countDays(stats().best)}</p><p>${tr('Finish a lesson or practice session to add one day. The chip fills as you work toward your daily time goal.','Заверши урок или тренировку, чтобы засчитать день. Шкала чипа заполняется по мере выполнения цели в минутах.')}</p>
   ${!window.studyStore||window.guestMode?'<p>'+tr('Guest activity is saved in this browser.','Гостевой прогресс хранится в этом браузере.')+'</p>':''}`;
  document.body.append(d);d.querySelector('button').onclick=()=>d.close();
  d.onclose=()=>d.remove();d.showModal();paint();
 }
 function init(){
  const header=document.querySelector('.header-right')||document.querySelector('body > header nav');
  if(!header)return;
  header.insertAdjacentHTML('beforeend','<button type="button" data-chip aria-haspopup="dialog"></button>');
  header.querySelector('[data-chip]').onclick=details;
  const wake=()=>{tick();interaction=last};
  for(const evt of ['keydown','pointerdown','scroll','input'])document.addEventListener(evt,wake,{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{tick(true);if(!document.hidden)interaction=last;paint()},true);
  window.addEventListener('pagehide',()=>{tick(true);active=false});
  window.addEventListener('pageshow',()=>{last=Date.now();wake();paint()});
  new MutationObserver(changes=>{
   if(changes.every(c=>c.target.closest?.('[data-chip],[data-chip-panel]')))return;
   tick();
   if(changes.some(c=>c.target.id==='main'||c.target.matches?.('.shell')))paint();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-nav']});
  setInterval(()=>{if(!document.hidden){tick();paint()}},1000);
  paint();
 }
 window.StudyChip={summary,addTime,days,stats,complete,paint};
 if(typeof document!=='undefined'&&document.body)init();
})();
