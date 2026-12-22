// Shared, original Byte character. Every instance has its own SVG paint servers.
(() => {
 let serial=0;
 const poses=['ready','wave','think','care','listen','happy','combo','win','type','review'];
 function robot(rank=1,mood='ready',look=window.XPShop?.outfit()||{}){
  if(!poses.includes(mood))mood='ready';
  if(![1,2,3].includes(rank))rank=1;
  const uid='byte'+(++serial), paint=name=>'url(#'+uid+name+')';
  const [rim,shade,glow]=look.paint||[
   ['#bceaff','#7965db','#baff94'],['#e7ccff','#8654da','#9ff8ff'],['#baffef','#318793','#fff69f']
  ][rank-1];
  const joy=['happy','combo','win'].includes(mood),care=mood==='care',think=['review','think'].includes(mood);
  const star='<path d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"/>';
  const eye=x=>joy?'<path d="M'+(x-8)+' 68q8-17 16 0" stroke="'+glow+'" stroke-width="6" fill="none" stroke-linecap="round"/>':
   '<g class="bt-eye"><rect x="'+(x-6)+'" y="54" width="12" height="21" rx="6" fill="'+glow+'"/><circle cx="'+(x-2)+'" cy="59" r="2.5" fill="white"/></g>';
  const arm=(side,x)=>`<g class="bt-${side}"><rect x="${x}" y="96" width="20" height="29" rx="10" fill="${paint('case')}" stroke="#302758" stroke-width="2"/><path d="M${x+5} 104q1-4 5-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg class="byte-robot byte-rank-${rank} bt-${mood}" viewBox="0 0 168 158" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="${uid}case" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".32" stop-color="${rim}"/><stop offset=".8" stop-color="${shade}"/><stop offset="1" stop-color="#453778"/></linearGradient>
    <radialGradient id="${uid}glass" cx=".45" cy=".1" r=".95"><stop stop-color="#354771"/><stop offset=".6" stop-color="#151b3c"/><stop offset="1" stop-color="#080c23"/></radialGradient>
    <radialGradient id="${uid}halo"><stop stop-color="${rim}" stop-opacity=".35"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient>
   </defs>
   <ellipse cx="84" cy="80" rx="84" ry="78" fill="${paint('halo')}"/>
   <ellipse class="bt-shadow" cx="84" cy="144" rx="34" ry="5" opacity=".38" fill="${shade}"/>
   <g class="bt-hover"><g class="bt-body">
    <g class="bt-jet"><path d="M69 119q3 12 15 19 12-7 15-19" fill="#78edff"/><path d="M76 120l8 12 8-12" fill="#fff"/></g>
    <path d="M50 91q3 32 21 34h26q18-2 21-34Z" fill="${paint('case')}" stroke="#35284f" stroke-width="2"/>
    <rect x="68" y="104" width="32" height="15" rx="7" fill="#1d2144"/>
    <path d="m76 108 4 3-4 3m8 0h7" fill="none" stroke="${glow}" stroke-width="2.5" stroke-linecap="round"/>
    <g class="bt-head">
     <path d="M84 32V15" stroke="${rim}" stroke-width="5"/><circle cx="84" cy="14" r="8" fill="#423c76"/>
     <circle class="bt-light" cx="84" cy="14" r="6" fill="${glow}"/><circle cx="82" cy="12" r="2" fill="white"/>
     <rect x="17" y="51" width="134" height="33" rx="11" fill="${paint('case')}" stroke="#39315e" stroke-width="2"/>
     <rect x="28" y="25" width="112" height="77" rx="33" fill="${paint('case')}" stroke="#322955" stroke-width="2"/>
     <rect x="37" y="35" width="94" height="59" rx="25" fill="${paint('glass')}" stroke="#606caa" stroke-width="2"/>
     <path d="M46 53q4-13 25-13h22" stroke="white" stroke-opacity=".23" fill="none" stroke-width="3" stroke-linecap="round"/>
     <g class="bt-gaze">${eye(63)}${eye(105)}
     ${care?'<path d="M52 54l13-6m38 0 13 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>':''}
     <path class="bt-mouth" d="${joy?'M75 75Q84 92 93 75Z':think?'M80 78h8':care?'M78 79q6-5 12 0':'M77 76q7 8 14 0'}" stroke="${glow}" fill="${joy?glow:'none'}" stroke-width="3" stroke-linecap="round"/>
     <path d="M49 76h6m58 0h6" stroke="#ff9fb7" stroke-width="4" stroke-linecap="round"/></g>
     ${look.gear||''}
    </g>
    ${arm('left',24)}${arm('right',124)}
    ${mood==='type'?'<path d="M49 112h70l-5 24H54z" fill="#525693" stroke="#a5c4fa" stroke-width="2"/><path d="M80 123h8" stroke="white" stroke-width="4"/>':''}
   </g></g>
   ${joy||rank===3?'<g class="bt-stars" fill="#ffdf77"><g transform="translate(24 35)">'+star+'</g><g transform="translate(142 21) scale(.85)">'+star+'</g><g transform="translate(151 95) scale(.65)">'+star+'</g></g>':''}
   ${care?'<path class="bt-heart" d="M139 36l-10-10c-7-10 6-15 10-7 5-8 18-3 10 7z" fill="#ff8ab0"/>':''}
   ${mood==='listen'?'<g class="bt-sound" fill="none" stroke="#89d9ff" stroke-width="3" stroke-linecap="round"><path d="M156 54q7 12 0 24M161 47q11 19 0 38"/></g>':''}
   ${think?'<g class="bt-thought" fill="'+rim+'"><circle cx="130" cy="26" r="3"/><circle cx="140" cy="19" r="4"/><circle cx="153" cy="13" r="5"/></g>':''}
  </svg>`;
 }
 window.ByteArt=robot;
 window.byteFinale=function({mood='done',xp=0,rank=1,english=false}={}){
  const care=mood==='care'||mood==='start';
  const messages={
   win:['Every answer landed!','Все ответы верны. Отличная работа!'],
   pass:['Nice work! Pick one correction to practise.','Хорошая работа! Попробуй ещё раз один сложный пример.'],
   care:['Let’s try the tricky part together.','Я рядом. Посмотри на пример и попробуй объяснить ответ своими словами.'],
   done:['One step further!','Ещё один шаг вперёд. Спасибо за тренировку!'],
   start:['One step at a time.','Начнём с короткого урока на твоём уровне.'],
   test:['Ready for takeoff!','Теперь есть точка старта. Переходим к урокам!'],
   demo:['You did it!','Все задания решены. Так держать!'],
   case:['Case closed!','Рабочая ситуация разобрана!']
  };
  const [en,ru]=messages[mood]||messages.done;
  const sparks=Array.from({length:care?3:10},(_,i)=>{
   const a=(i+1)*2.4;
   return '<i style="--x:'+Math.round(54*Math.sin(a))+'px;--y:'+Math.round(43*Math.cos(a))+'px;--lag:'+(i*34)+'ms"></i>';
  }).join('');
  return `<div class="bf ${care?'bf-care':'bf-joy'}" role="status"><div class="bf-scene" aria-hidden="true">
   ${robot(rank,care?'care':'win')}<span class="bf-burst">${sparks}</span><span class="bf-token">${care?'♥':'✦'}</span></div>
   <div class="bf-copy"><div class="bf-meta">BYTE ${Number.isSafeInteger(xp)&&xp>0?'<strong>+'+xp+' XP</strong>':''}</div>
   <b lang="en" data-nav data-ru="${ru}">${en}</b></div></div>`;
 };
})();
