// Present the result only. The course owns scoring and persistence.
window.byteFinale = function ({mood='done',xp=0,rank=1}={}) {
 const care=mood==='care'||mood==='start';
 const messages={
   win:['Flawless!','Все ответы верны. Вот это точность!'],
   pass:['Nice work!','Есть прогресс! Разберём оставшиеся ошибки по одной.'],
   care:['I’m with you.','Я рядом. Давай разберём один сложный ответ и попробуем ещё раз.'],
   done:['One step further!','Ещё один шаг вперёд. Спасибо за тренировку!'],
   start:['One step at a time.','Сложные вопросы помогли выбрать уровень. Я рядом, начнём с простого.'],
   test:['Ready for takeoff!','Теперь есть точка старта. Начнём с первого урока?'],
   demo:['You did it!','Все четыре задания решены. Так держать!']
 };
 const [en,ru]=messages[mood]||messages.done;
 const gift=Number.isSafeInteger(xp)&&xp>0;
 const color=['','#b4caff','#bca4ff','#86eab6'][rank]||'#b4caff';
 const sparks=Array.from({length:care?3:8},(_,i)=>{
   const a=(i+1)*2.4;
   return '<i style="--x:'+Math.round(54*Math.sin(a))+'px;--y:'+Math.round(43*Math.cos(a))+'px;--lag:'+(i*34)+'ms"></i>';
 }).join('');
 return `<div class="bf ${care?'bf-care':'bf-joy'}" role="status">
 <div class="bf-scene" aria-hidden="true">
 <svg class="bf-bot" viewBox="0 0 140 138" fill="none" style="color:${color}">
 <ellipse class="bf-shadow" cx="69" cy="124" rx="32" ry="5" fill="currentColor" opacity=".25"/>
 <g class="bf-lift">
 <rect x="51" y="97" width="37" height="14" rx="7" fill="currentColor"/>
 <path d="M59 104h21" stroke="#17233b" stroke-width="3" stroke-linecap="round"/>
 <g class="bf-head">
 <path d="M69 36V19" stroke="currentColor" stroke-width="4"/>
 <circle cx="69" cy="18" r="6" fill="#c2fb87" class="bf-led"/>
 <rect x="19" y="53" width="100" height="24" rx="7" fill="currentColor"/>
 <rect x="28" y="33" width="82" height="61" rx="23" fill="currentColor"/>
 <path d="M36 48q4-10 17-10h29" stroke="white" stroke-opacity=".64" stroke-width="3" stroke-linecap="round"/>
 <rect x="36" y="41" width="66" height="45" rx="17" fill="#141c2b"/>
 <g stroke="#d5f9a5" stroke-linecap="round" stroke-width="5">
 ${care?'<path d="M55 57v7m28-7v7"/><path class="bf-brows" d="m49 52 9-4m22 0 9 4" stroke-width="2.5"/>':'<path d="M48 62q7-15 14 0m14 0q7-15 14 0"/>'}
 <path class="bf-smile" d="M61 71q8 9 16 0" stroke-width="3"/>
 </g>
 <path d="M45 70h7m34 0h7" stroke="#ff9caf" stroke-width="3" stroke-linecap="round"/>
 </g>
 <g fill="currentColor" stroke="#344363" stroke-width="2">
 <rect class="bf-left" x="20" y="87" width="17" height="23" rx="8.5"/>
 <rect class="bf-right" x="103" y="87" width="17" height="23" rx="8.5"/>
 </g></g></svg>
 <span class="bf-burst">${sparks}</span>
 <span class="bf-token">${care?'♥':'✦'}</span>
 </div>
 <div class="bf-copy"><div class="bf-meta">BYTE ${gift?'<strong>+'+xp+' XP</strong>':''}</div>
 <b lang="en">${en}</b><span lang="ru">${ru}</span></div></div>`;
};
