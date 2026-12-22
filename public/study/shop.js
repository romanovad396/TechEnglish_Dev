(() => {
'use strict';
// Purchases are cosmetic only. Course XP remains the lifetime score.
const palettes=[
 ['Aurora','#baffec','#158e89','#95fff2'],['Solar','#ffeb9c','#de5934','#ffe185'],
 ['Iris','#eccbff','#8147db','#fcbaff'],['Arctic','#d8f7ff','#2870d0','#76f0ff'],
 ['Cherry','#ffd2e7','#c72565','#ffacc6'],['Lime','#e4ffb8','#469233','#ceff83'],
 ['Copper','#ffdcb2','#99502d','#ffdc8b'],['Graphite','#adbdd0','#29324b','#f2f6ff'],
 ['Lagoon','#a0fffe','#0065a4','#b0ffbf'],['Plasma','#ffb3fe','#6932c6','#ff81df'],
 ['Ruby','#ff9a92','#b91739','#fff6bf'],['Gold','#fff8c9','#c78309','#fff99e']
];
const creatures=[
 ['Fox','<path d="M10 12 27 21H37L54 12 50 40 32 55 14 40Z"/><path fill="white" d="M14 37 32 46 50 37 32 55Z"/>'],
 ['Frog','<path d="M11 33Q5 10 25 17L32 22 39 17Q59 10 53 33Q60 53 32 53T11 33"/>'],
 ['Owl','<path d="M12 14 28 21H36L52 14V35Q52 54 32 54T12 35Z"/><g fill="white"><circle cx="23" cy="33" r="9"/><circle cx="41" cy="33" r="9"/></g>'],
 ['Ghost','<path d="M13 52V32a19 19 0 1 1 38 0V52L41 46 32 53 23 46Z"/>'],
 ['Penguin','<ellipse cx="32" cy="33" rx="19" ry="23"/><path fill="white" d="M16 40Q16 18 32 28Q48 18 48 40Q32 64 16 40"/>'],
 ['Bear','<circle cx="17" cy="20" r="10"/><circle cx="47" cy="20" r="10"/><circle cx="32" cy="34" r="20"/>'],
 ['Slime','<path d="M32 10Q37 21 48 26Q69 55 32 53T16 26Z"/><path stroke="white" d="M17 30l5-4"/>'],
 ['Droid','<path d="M32 20V9"/><circle cx="32" cy="9" r="4"/><rect x="9" y="20" width="46" height="31" rx="9"/><rect x="15" y="25" width="34" height="16" rx="6" fill="white"/>'],
 ['Bunny','<path d="M19 26Q5 0 23 9L32 23 41 9Q59 0 45 26C76 64 -12 64 19 26Z"/>'],
 ['Octo','<path d="M13 37a19 19 0 1 1 38 0l5 10q-4 10-13 0-11 14-22 0-9 10-13 0Z"/>'],
 ['Panda','<circle cx="18" cy="18" r="9"/><circle cx="46" cy="18" r="9"/><ellipse cx="32" cy="34" rx="21" ry="19" fill="white"/><circle cx="22" cy="34" r="7"/><circle cx="42" cy="34" r="7"/>'],
 ['Dragon','<path d="M14 30 10 9 25 20 32 9 39 20 54 9 50 30Q59 52 32 53T14 30Z"/><path fill="white" d="M21 43l4 7 3-7m8 0 3 7 4-7"/>']
];
const gear=[
 ['Crown','<path d="M55 6 72 18 84 2 96 18 113 6 108 31H60Z"/><path fill="white" d="M79 22l5-6 5 6-5 5Z"/>'],
 ['Kitty','<path d="M34 37 37 4 65 27M103 27 131 4 134 37"/><path fill="white" d="M42 28V17l10 9m64 0 10-9v11"/>'],
 ['Halo','<ellipse cx="84" cy="14" rx="43" ry="9" fill="none" stroke="currentColor" stroke-width="6"/>'],
 ['Pilot','<path d="M32 46Q42 -7 115 14L135 36Z"/><path d="M72 35Q139 15 152 36L98 42Z"/>'],
 ['Nova','<path d="m84 0 6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2Z"/>'],
 ['Audio','<path d="M18 62V49Q20 5 84 8T150 49V62" fill="none" stroke="currentColor" stroke-width="7"/><rect x="10" y="49" width="20" height="40" rx="9"/><rect x="138" y="49" width="20" height="40" rx="9"/>']
];
const items=[];
for(const [i,[name,shape]] of creatures.entries())for(const [j,[color,tint,bg]] of palettes.slice(0,4).entries()){
 const art='<g fill="'+tint+'">'+shape+'</g><path d="M23 31v4m18-4v4m-12 5q3 3 6 0"/><path stroke="#ef7193" d="M17 39h3m24 0h3"/>';
 const id='pet-'+i+'-'+j;
 items.push({id,type:'avatar',name:name+' · '+color,price:40+25*i+10*j,face:[id,name+' '+color,bg,art]});
}
palettes.forEach(([name,...paint],i)=>items.push({type:'paint',name,id:'paint-'+i,paint,price:80+i*40}));
gear.forEach(([name,shape],i)=>[0,1,2,11].forEach((j,k)=>{
 const [color,,,ink]=palettes[j];
 items.push({type:'gear',id:'gear-'+i+'-'+k,name:name+' · '+color,price:100+i*50+k*20,
 gear:'<g color="'+ink+'" fill="'+ink+'" stroke="#292446" stroke-width="2" stroke-linejoin="round">'+shape+'</g>'});
}));
const find=id=>items.find(x=>x.id===id);
const key='te-shop-v1';
function read(){
 let raw;try{raw=JSON.parse(window.studyStore.getItem(key)||'{}')}catch{return {owned:[],paint:null,gear:null,days:[],broken:true}}
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {owned:[],paint:null,gear:null,days:[],broken:true};
 const owned=[...new Set((Array.isArray(raw.owned)?raw.owned:[]).filter(id=>find(id)))];
 const selected=type=>owned.includes(raw[type])&&find(raw[type]).type===type?raw[type]:null;
 return {owned,paint:selected('paint'),gear:selected('gear'),days:[...new Set((Array.isArray(raw.days)?raw.days:[]).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)))]};
}
const write=s=>window.studyStore.setItem(key,JSON.stringify(s));
const balance=s=>Math.max(0,window.Course.stats().xp+25*s.days.length-s.owned.reduce((v,id)=>v+find(id).price,0));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function bonus(correct,total){
 if(!total||correct<total*.6)return false;
 const s=read(),day=today();
 if(s.broken||s.days.some(d=>d>=day))return false;
 s.days.push(day);write(s);return true;
}
function apply(id,buy=false){
 const item=find(id),s=read();
 if(s.broken||!item)return false;
 if(!s.owned.includes(id)){
  if(!buy||balance(s)<item.price)return false;
  s.owned.push(id);
 }
 if(item.type!=='avatar')s[item.type]=id;
 write(s);return true;
}
function outfit(s=read()){return {paint:find(s.paint)?.paint,gear:find(s.gear)?.gear}}
window.XPShop={items,read,balance,apply,bonus,outfit};
let category='avatar',mine=false,selected='',notice='',pending='';
const t=(ru,en)=>window.TENav.language()==='ru'?ru:en;
function mount(host,profile){
 const s=read(),money=balance(s);
 if(s.broken){host.textContent=t("Не удалось загрузить покупки","Could not load purchases");return}
 const names={avatar:t('Аватары','Avatars'),paint:t('Корпуса','Shells'),gear:t('Аксессуары','Accessories')};
 const list=items.filter(x=>x.type===category&&(!mine||s.owned.includes(x.id)));
 const item=list.find(x=>x.id===selected)||list[0];
 const active=category==='avatar'?profile.current():s[category];
 const owns=item&&s.owned.includes(item.id);
 const art=x=>x.face?profile.portrait(x.face):window.ByteArt(1,'happy',{...outfit(s),[x.type]:x[x.type]});
 const button=(id,label,extra='')=>'<button type="button" data-xp="'+id+'" '+extra+'>'+label+'</button>';
 const day=s.days.includes(today());
 const message=day?t('Сегодня +25 XP уже в кошельке','Today’s +25 XP collected'):t('Заверши урок на 60% или выше, чтобы получить +25 XP. Повтор тоже считается.','Finish a lesson with at least 60% for +25 XP. Replays count too.');
 let action='';
 if(item){
  if(owns)action=item.id===active?t('✓ Выбрано','✓ Equipped'):button('equip',t('Применить','Equip'),'class="run"');
  else if(money<item.price)action=t('Не хватает ','Earn ')+(item.price-money)+t(' XP',' more XP');
  else if(pending===item.id)action='<b>'+money+' → '+(money-item.price)+' XP</b>'+button('confirm',t('Купить и применить','Buy and equip'),'class="run"')+button('cancel',t('Отмена','Cancel'));
  else action=button('buy',t('Купить за ','Buy for ')+item.price+' XP','class="run"');
 }
 host.innerHTML='<div class="xpTitle"><h1>'+t('Магазин XP','XP Shop')+'</h1><strong>✦ '+money+' XP</strong></div>'+
 '<p>'+t('Покупки сохраняют твой уровень и общий опыт.','Purchases keep your level and lifetime XP intact.')+' · '+s.owned.length+' / '+items.length+'</p>'+
 '<div class="daily">'+message+'<button data-act="browse">'+t('К урокам →','Lessons →')+'</button></div>'+
 '<div class="xpTabs">'+Object.keys(names).map(k=>button(k,names[k]+' '+items.filter(x=>x.type===k).length,'aria-pressed="'+(category===k)+'"')).join('')+button('mine',t('Уже куплено','Owned'),'aria-pressed="'+mine+'"')+'</div>'+
 '<div class="xpLayout"><section class="xpPreview"><div class="xpArt">'+(item?art(item):window.ByteArt(1,'wave'))+'</div><div><h2>'+(item?item.name:t('Пока пусто','Nothing here yet'))+'</h2>'+
 '<div class="xpActions">'+(item?action:button('mine',t('Все предметы','All items')))+(active&&category!=='avatar'?button('reset',t('Снять','Remove')):'')+'</div>'+
 '<small role="status">'+notice+'</small></div></section>'+
 '<div class="xpList">'+list.map(x=>button(x.id,'<span>'+art(x)+'</span><b>'+x.name+'</b><em>'+(active===x.id?t('Выбрано','Equipped'):s.owned.includes(x.id)?'✓':x.price+' XP')+'</em>','aria-pressed="'+(item===x)+'"')).join('')+'</div></div>';
 host.onclick=e=>{
  const k=e.target.closest('[data-xp]')?.dataset.xp;
  if(!k)return;
  const confirmed=item&&pending===item.id&&k==='confirm';
  pending='';notice='';
  const top=host.querySelector('.xpList').scrollTop;
  if(Object.hasOwn(names,k)){category=k;selected=''}
  else if(k==='mine'){mine=!mine;selected=''}
  else if(find(k))selected=k;
  else if(k==='buy')pending=item.id;
  else if(k==='reset'){const state=read();state[category]=null;write(state)}
  else if(confirmed||k==='equip'){
   if(apply(item.id,confirmed)){
    if(item.face)profile.equip(item.face);
    notice=confirmed?t('✓ Куплено и применено','✓ Purchased and equipped'):t('✓ Образ обновлён','✓ Look updated');
   }
  }
  document.querySelector('#wallet').textContent='✦ '+balance(read())+' XP';
  mount(host,profile);
  if(!Object.hasOwn(names,k)&&k!=='mine')host.querySelector('.xpList').scrollTop=top;
  const focus=k==='buy'?'confirm':k==='cancel'?'buy':k;
  (host.querySelector('[data-xp="'+focus+'"]')||host.querySelector('.xpList [aria-pressed=true]'))?.focus({preventScroll:true});
 };
}
window.XPShop.mount=mount;
})();
