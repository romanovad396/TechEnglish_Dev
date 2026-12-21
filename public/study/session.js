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
 const link=document.createElement('a');
 link.href='/account/'+lesson;link.textContent='Sign in';link.dataset.nav='';
 link.style.cssText='color:var(--fg);font-weight:600;text-decoration:underline;text-underline-offset:3px';
 logout.replaceWith(link);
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
function signedIn(account){
 window.sourceOwner=account.accountId;
 const call=(body,signal)=>request({...body,accountId:account.accountId},signal);
 window.accountRequest=call;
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
 const scripts=['course','mentor','practice','byte-engine','byte','main'];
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
