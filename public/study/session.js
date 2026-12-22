import {request} from '/request.js';
const message=document.querySelector('#sync'),side=document.querySelector('#side'),shell=document.querySelector('.shell');
side.hidden=shell.hidden=true;
const lesson=/^#lesson\/\d+$/.test(location.hash)?location.hash:'';
const guestKey='te-free-v1';
const authChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('te-account'):null;
const logout=document.querySelector('#logout');
function guest(){
 window.guestMode=true;window.sourceOwner='guest';
 document.querySelector('#email').textContent='Guest';document.querySelector('#email').dataset.nav='';
 const caption=document.querySelector('.profile-copy small');
 caption.textContent='This browser only';
 caption.dataset.ru='В этом браузере';
 const entry=document.createElement('span');
 entry.className='entry-links';
 for(const [mode,en,ru] of [['login','Sign in','Войти'],['register','Create account','Регистрация']]){
   const link=document.createElement('a');
   link.href='/account/?mode='+mode+lesson;
   link.textContent=en;link.dataset.nav='';link.dataset.ru=ru;
   entry.append(link);
 }
 shell.querySelector('header').insertBefore(entry,shell.querySelector('.header-right'));
 logout.remove();
 side.querySelector('.person').style.gridTemplateColumns='minmax(0,1fr)';
 const clear=document.createElement('button');
 clear.className='guest-clear';clear.type='button';clear.textContent='Clear guest progress';clear.dataset.nav='';clear.dataset.ru='Очистить прогресс гостя';
 clear.onclick=()=>{
  if(!confirm(window.TENav.t('Delete all guest progress in this browser?')))return;
  try{cleared=true;localStorage.removeItem(guestKey);localStorage.removeItem('te-guide-v1:guest');localStorage.removeItem('te-team-v1:guest');localStorage.removeItem('te-byte-review-v1:guest');localStorage.removeItem('te-sources-v1:guest');location.reload();}catch{message.textContent='Browser storage unavailable.';}
 };
 document.querySelector('#guest-tools').append(clear);
 let cleared=false;
 const data=Object.create(null);
 try{Object.assign(data,JSON.parse(localStorage.getItem(guestKey)||'{}'));}
 catch{message.textContent='Temporary guest session. Progress may be lost when you leave.';}
 window.studyStore={getItem:key=>data[key]??null,setItem(key,value){
  if(cleared)return;
  data[key]=String(value);
  try{localStorage.setItem(guestKey,JSON.stringify(data));}
  catch{message.textContent='Progress cannot be saved in this browser.';}
 }};
}
function management(call,onDeleted){
 const ru=window.TENav.language()==='ru';
 const t=(en,russian)=>ru?russian:en;
 const dialog=document.createElement('dialog');
 dialog.className='te-manage';dialog.setAttribute('aria-labelledby','manage-heading');
 dialog.setAttribute('data-no-i18n','');document.body.append(dialog);
 const add=(parent,tag,text,cls='')=>{
  const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
 };
 const button=(parent,text,fn,cls='softbtn')=>{
  const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
 };
 const head=add(dialog,'div','','modalhead');
 const title=add(head,'h2',t('Account','Аккаунт'));title.id='manage-heading';
 const close=button(head,t('Close','Закрыть'),()=>dialog.close(),'plain');
 dialog.onclose=()=>dialog.remove();
 dialog.oncancel=e=>{if(close.disabled)e.preventDefault()};
 const body=add(dialog,'div','');body.setAttribute('aria-live','polite');
 function reset(){body.replaceChildren()}
 async function report(){
  reset();title.textContent=t('Admin overview','Панель администратора');
  add(body,'p',t('Loading…','Загрузка…'));
  try{
   const data=await call({action:'adminSummary'});reset();
   const grid=add(body,'div','','admin-stats');
   for(const [label,key] of [[t('Accounts','Аккаунты'),'users'],[t('New in 7 days','Новых за неделю'),'newWeek'],[t('Saved progress','Сохранили прогресс'),'progress'],[t('Feedback','Отзывов'),'feedbackCount']]){
    const tile=add(grid,'div','');add(tile,'strong',data[key]);add(tile,'small',label);
   }
   add(body,'h3',t('Latest feedback · up to 50','Последние отзывы · до 50'));
   const filter=add(body,'select','');filter.setAttribute('aria-label',t('Topic','Тема'));
   for(const [value,label] of [['',t('All topics','Все темы')],['Bug',t('Bug','Ошибка')],['Idea',t('Idea','Идея')],['Content',t('Content','Материалы')],['Other',t('Other','Другое')]])filter.add(new Option(label,value));
   const list=add(body,'div','');
   function draw(){
    list.replaceChildren();
    for(const f of data.feedback.filter(f=>!filter.value||f.topic===filter.value)){
     const item=add(list,'article','');
     add(item,'small',f.topic+' · '+new Date(f.created_at).toLocaleDateString(ru?'ru':'en'));
     add(item,'p',f.message);
    }
    if(!list.childElementCount)add(list,'p',t('No feedback yet.','Пока нет отзывов.'));
   }
   filter.onchange=draw;draw();button(body,t('Refresh','Обновить'),report);
  }catch{reset();add(body,'p',t('Report unavailable.','Не удалось открыть отчёт.'))}
 }
 function deletion(){
  reset();title.textContent=t('Delete account','Удаление аккаунта');
  add(body,'p',t('This permanently deletes your account, progress and private feedback. Local word cards and materials on this browser will be cleared. Other devices and GitHub posts are unaffected.','Аккаунт, прогресс и личные отзывы будут удалены навсегда. Локальные карточки и материалы очистятся в этом браузере. Данные на других устройствах и публикации на GitHub останутся.'));
  const label=add(body,'label',t('Type DELETE to confirm','Введи DELETE для подтверждения'));
  const input=add(label,'input','');input.autocomplete='off';input.spellcheck=false;
  const status=add(body,'p','');
  const submit=button(body,t('Delete permanently','Удалить навсегда'),async()=>{
   if(input.value!=='DELETE'||submit.disabled)return;
   submit.disabled=input.disabled=close.disabled=true;
   status.textContent=t('Deleting…','Удаление…');
   try{
    const result=await call({action:'deleteSelf',confirmation:input.value});
    if(result.deleted!==true)throw new Error();
    onDeleted();
   }catch(error){
    close.disabled=false;
    status.textContent=error.status===403?t('Sign in again first.','Сначала войди заново.'):t('Deletion not confirmed. Reload and check your account.','Удаление не подтверждено. Обнови страницу и проверь аккаунт.');
   }
  },'danger');
  submit.disabled=true;input.oninput=()=>{submit.disabled=input.value!=='DELETE'};input.focus();
 }
 async function load(){
  reset();add(body,'p',t('Checking permissions…','Проверка доступа…'));
  try{
   const access=await call({action:'accountAccess'});reset();
   if(access.admin){
    button(body,t('Admin dashboard','Панель администратора'),report);
    add(body,'p',t('Remove the admin role before deleting this account.','Чтобы удалить этот аккаунт, сначала сними права администратора.'));
   }else if(access.recent){
    button(body,t('Delete my account…','Удалить мой аккаунт…'),deletion,'danger');
   }else add(body,'p',t('To delete your account, sign out, sign in again and return here within five minutes.','Для удаления выйди из аккаунта, войди снова и вернись сюда в течение пяти минут.'));
  }catch{
   reset();add(body,'p',t('Account management is temporarily unavailable.','Управление аккаунтом временно недоступно.'));
   button(body,t('Retry','Повторить'),load);
  }
 }
 dialog.showModal();load();
}
function signedIn(account){
 window.sourceOwner=account.accountId;
 const call=(body,signal)=>request({...body,accountId:account.accountId},signal);
 window.accountRequest=call;
 const manage=document.createElement('button');
 manage.type='button';manage.className='softbtn';manage.textContent='Manage account';manage.dataset.ru='Управление аккаунтом';
 document.querySelector('#guest-tools').append(manage);
 manage.onclick=()=>management(call,()=>{
  blocked=true;dirty=false;clearTimeout(delay);
  for(const prefix of ['te-guide-v1:','te-team-v1:','te-byte-review-v1:','te-sources-v1:']){
   try{localStorage.removeItem(prefix+account.accountId)}catch{}
  }
  authChannel?.postMessage('logout');document.body.replaceChildren();location.replace('/');
 });
 document.querySelector('#email').textContent=account.email;
 let revision=account.version,dirty=false,pending=null,blocked=false,delay;
 const data=Object.assign(Object.create(null),account.data);
 async function flush(){
  if(pending)return pending;
  pending=(async()=>{
   while(dirty&&!blocked){
    dirty=false;
    try{
     const saved=await call({action:'save',version:revision,data});
     revision=saved.version;message.textContent='';
    }catch(error){
     dirty=true;blocked=error.status===409;
     message.textContent=error.message+' ';
     const retry=document.createElement('button');
     retry.textContent=blocked?'Reload':error.status===401?'Sign in':'Retry';
     retry.onclick=()=>blocked?location.reload():error.status===401?window.open('/account/','_blank','noopener'):flush();
     message.append(retry);break;
    }
   }
  })();
  try{await pending;}finally{pending=null;}
 }
 window.studyStore={getItem:key=>data[key]??null,setItem(key,value){
  data[key]=String(value);dirty=true;clearTimeout(delay);delay=setTimeout(flush,400);
 }};
 addEventListener('online',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
 addEventListener('beforeunload',e=>{if(dirty||pending){e.preventDefault();e.returnValue='';}});
 if(authChannel)authChannel.onmessage=e=>{
  if(e.data==='logout'){dirty=false;blocked=true;clearTimeout(delay);document.body.replaceChildren();location.replace('/account/');}
  else if(e.data==='login'&&dirty)flush();
 };
 logout.onclick=async()=>{
  await flush();
  if(dirty&&!window.confirm(window.TENav.t('Your last changes are not saved. Sign out anyway?')))return;
  try{
   await request({action:'logout'});dirty=false;blocked=true;
   authChannel?.postMessage('logout');location.replace('/account/');
  }catch(error){message.textContent=error.message;}
 };
}
async function start(){
 let account;
 if(!new URLSearchParams(location.search).has('guest')){
  try{account=await request({action:'session'});}
  catch(error){
   if(error.status!==401){
    message.textContent='Cannot load your account. ';
    const retry=document.createElement('a'),free=document.createElement('a');
    retry.href=location.href;retry.textContent='Retry';free.href='/study/?guest=1'+lesson;free.textContent='Study as a guest';
    message.append(retry,' · ',free);return;
   }
  }
 }
 if(account)signedIn(account);else guest();
 side.hidden=shell.hidden=false;
 window.TENav.sync();
 const scripts=['shop','course','mentor','practice','byte-engine','byte','main'];
 // Fetch in parallel while retaining the existing dependency order.
 for(const name of scripts){
  const link=document.createElement('link');link.rel='preload';link.as='script';link.href='/study/'+name+'.js';document.head.append(link);
 }
 for(const name of scripts){
  await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='/study/'+name+'.js';el.onload=resolve;el.onerror=reject;document.body.append(el);});
 }
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
start().catch(()=>{message.textContent='Unable to open the workspace. Please reload.';});
