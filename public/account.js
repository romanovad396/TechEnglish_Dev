import {request} from './request.js';
const $=selector=>document.querySelector(selector);
const form=$('form'),status=$('[role=status]'),submit=$('[type=submit]'),switcher=$('#switch');
const {password,email,firstName,lastName}=form.elements;
const lesson=location.hash.match(/^#lesson\/(?:[0-9]|[1-3][0-9]|4[0-7])$/)?.[0]||'';
const home='/study/'+lesson;
$('#guest').href='/study/?guest=1'+lesson;
let code='',mode='login',working=false,github=false,emailReady=false,allowSignup=false;
const messages={
 "Check your inbox and spam folder. Open the confirmation link, then sign in. If nothing arrives, check the address before resending.":"Проверь входящие и «Спам». Перейди по ссылке из письма, затем войди. Если письма нет, проверь адрес перед повторной отправкой.",
 "Mail requests are limited. Check your inbox and spam folder. If the limit persists, try later.":"Почтовый сервис ограничил отправку. Проверь входящие и «Спам». Если после паузы письмо не отправится, попробуй позже.",
 "Enter your first name.": "Введи имя.",
 "Choose a longer passphrase with at least 15 characters.": "Выбери пароль длиной не менее 15 символов.",
 "Please wait…": "Подожди…",
 "If an account exists, open the reset link in this browser within an hour.": "Если аккаунт существует, открой ссылку для сброса пароля в этом браузере в течение часа.",
 "Password saved. Sign in with your new password.": "Пароль сохранён. Войди с новым паролем.",
 "Check your inbox to confirm your email, then sign in.": "Проверь входящие и папку «Спам», подтверди почту и затем войди. Если письмо не пришло, запроси его повторно.",
 "If confirmation is pending, check your inbox and spam folder.": "Если почта ещё не подтверждена, проверь входящие и папку «Спам».",
 "Finishing GitHub sign-in…": "Завершаем вход через GitHub…",
 "Sign-in did not finish. Please try again.": "Не удалось завершить вход. Попробуй ещё раз.",
 "Confirmation link opened. Please sign in.": "Ссылка подтверждения открыта. Попробуй войти в аккаунт.",
 "Confirmation email could not be sent. Please try again later.": "Сервис не смог отправить письмо подтверждения. Попробуй зарегистрироваться позже.",
 "Check your email and password.": "Проверь email и пароль. Если ещё нет аккаунта, зарегистрируйся.",
 "Check your sign-in details and confirm your email address.": "Проверь данные для входа и подтверди адрес электронной почты.",
 "Confirm your email address before signing in.": "Подтверди адрес электронной почты перед входом. Если письма нет, запроси его повторно.",
 "Enter a valid email address.": "Введи корректный адрес электронной почты.",
 "Use a password with 15 to 128 characters.": "Используй пароль длиной от 15 до 128 символов.",
 "Enter a first name. Use up to 50 characters per name.": "Введи имя. Максимум 50 символов для имени и фамилии.",
 "Choose a stronger password.": "Выбери более надёжный пароль.",
 "Email registration is temporarily unavailable.": "Регистрация по почте временно недоступна.",
 "Unable to create an account. Check your details and try again.": "Не удалось создать аккаунт. Проверь данные и попробуй ещё раз.",
 "Unable to send confirmation email. Try again later.": "Не удалось отправить письмо подтверждения. Попробуй позже.",
 "Too many requests. Try again later.": "Слишком много запросов. Попробуй позже.",
 "Account service is unavailable.": "Сервис авторизации временно недоступен.",
 "Service temporarily unavailable.": "Сервис временно недоступен. Попробуй позже.",
 "Connection interrupted. Please try again.": "Соединение прервано. Попробуй ещё раз.",
 "Email service unavailable. Try again later.": "Почтовый сервис временно недоступен. Попробуй позже.",
 "Email delivery to this address is unavailable. Contact the site administrator.": "Не удалось отправить письмо на этот адрес. Обратись к администратору сайта.",
 "GitHub sign-in failed. Try again in this browser.": "Не удалось войти через GitHub. Попробуй ещё раз в этом браузере.",
 "Request a new reset link and open it in this browser.": "Запроси новую ссылку для сброса пароля и открой её в этом браузере.",
 "Password unchanged. Request another link and choose a different password.": "Пароль не изменён. Запроси новую ссылку и выбери другой пароль.",
 "Progress storage is unavailable.": "Хранилище прогресса временно недоступно.",
 "Unable to renew session. Try again shortly.": "Не удалось обновить сессию. Попробуй чуть позже.",
 "Account service unavailable. Try again shortly.": "Сервис авторизации временно недоступен. Попробуй позже.",
 "Please sign in again.": "Войди ещё раз.",
 "Please sign in to TechEnglish.": "Войди в TechEnglish."
};
function setStatus(message=''){
 status.dataset.ru=(Object.hasOwn(messages,message)?messages[message]:'')||'Сервис временно недоступен. Попробуй позже.';
 status.textContent=Object.hasOwn(messages,message)||!message?message:'Service temporarily unavailable.';
 window.TENav?.sync(status);
}
const direct=new URLSearchParams(location.search).get('mode');
const notice=$('#waitMail')||form.appendChild(document.createElement('p'));
const waits=new Map();
function waitKey(){return email.value.trim().toLowerCase()}
function waitForMail(seconds){
 const until=Date.now()+seconds*1000;
 waits.set(waitKey(),until);
 try{sessionStorage.setItem('te-mail-wait',JSON.stringify([waitKey(),until]))}catch{}
}
function remaining(){
 const key=waitKey();
 let until=waits.get(key)||0;
 try{
  const [saved,stamp]=JSON.parse(sessionStorage.getItem('te-mail-wait')||'[]');
  if(saved===key&&Number.isFinite(stamp)&&stamp<=Date.now()+86400000)until=Math.max(until,stamp);
  if(stamp<=Date.now())sessionStorage.removeItem('te-mail-wait');
 }catch{}
 return Math.max(0,Math.ceil((until-Date.now())/1000));
}
function updateWait(){
 const n=mode==='resend'||mode==='register'?remaining():0;
 submit.disabled=working||n>0;
 notice.hidden=!n;
 if(n){
  const text=window.TENav?.language?.()==='ru'?'Следующая попытка через '+n+' сек.':'Try again in '+n+' s.';
  if(notice.textContent!==text)notice.textContent=text;
 }
}
email.addEventListener('input',()=>{updateWait();if(mode==='resend')setStatus()});
setInterval(()=>{if(!notice.hidden)updateWait()},1000);
function busy(value){
 working=value;
 for(const b of form.querySelectorAll('button'))b.disabled=value;
 form.setAttribute('aria-busy',String(value));updateWait();
}
function show(next){
 mode=next;
 const register=mode==='register',recover=mode==='recover',resend=mode==='resend',reset=mode==='reset';
 submit.textContent={login:'Sign in',register:'Create account',recover:'Send reset link',resend:'Resend confirmation',reset:'Save password'}[mode];
 switcher.textContent=mode==='login'?'Create account':'Sign in';
 $('#registration').hidden=!register;
 const help=$('#mailHelp');if(help)help.hidden=!resend;
 firstName.disabled=lastName.disabled=!register;
 firstName.required=register;
 $('#passwordRow').hidden=password.disabled=recover||resend;
 $('#emailRow').hidden=email.disabled=reset;
 $('#forgot').hidden=mode!=='login'||!emailReady;
 $('#resend').hidden=mode!=='login'||!emailReady;
 switcher.hidden=mode==='login'&&(!emailReady||!allowSignup);
 $('#mailNotice').hidden=mode!=='login'||emailReady||!github||!allowSignup;
 $('#oauth').hidden=!github||recover||resend||reset;
 $('#hint').hidden=!(register||reset);
 password.autocomplete=mode==='login'?'current-password':'new-password';
 password.value='';password.type='password';
 $('#reveal').textContent='Show';
 setStatus();
 const heading=$('#formTitle')||form.appendChild(document.createElement('h2'));
 if(resend)heading.dataset.ru='Подтверждение почты';else delete heading.dataset.ru;
 heading.textContent=resend?'Confirm email':submit.textContent;
 window.TENav?.sync(form);updateWait();
}
function enter(){
 try{sessionStorage.removeItem('te-mail-wait')}catch{}
 try{if(typeof BroadcastChannel==='function'){
  const channel=new BroadcastChannel('te-account');channel.postMessage('login');channel.close();
 }}catch{}
 location.replace(home);
}
switcher.onclick=()=>{show(mode==='login'?'register':'login');(mode==='register'?firstName:email).focus();};
$('#forgot').onclick=()=>{show('recover');email.focus();};
$('#resend').onclick=()=>{show('resend');email.focus();};
$('#reveal').onclick=()=>{
 const reveal=password.type==='password';
 password.type=reveal?'text':'password';$('#reveal').textContent=reveal?'Hide':'Show';
 window.TENav?.sync(form);
};
$('#github').onclick=async()=>{
 busy(true);
 try{
  const reply=await request({action:'github'});
  try{sessionStorage.setItem('te-return',lesson);}catch{}
  location.assign(reply.url);
 }catch(e){setStatus(e.message);busy(false);}
};
form.onsubmit=async e=>{
 e.preventDefault();
 if(working)return;
 const action=mode;
 if((action==='resend'||action==='register')&&remaining()){updateWait();return;}
 if(action==='register'&&!firstName.value.trim()){setStatus('Enter your first name.');firstName.focus();return;}
 if(['register','reset'].includes(action)&&(Array.from(password.value).length<15||!password.value.trim())){
  setStatus('Choose a longer passphrase with at least 15 characters.');password.focus();return;
 }
 const payload={action};
 if(!email.disabled)payload.email=email.value.trim();
 if(!password.disabled)payload.password=password.value;
 if(action==='register')Object.assign(payload,{firstName:firstName.value.trim(),lastName:lastName.value.trim()});
 if(action==='reset')payload.code=code;
 busy(true);email.readOnly=true;setStatus('Please wait…');
 try{
  const reply=await request(payload);
  if(reply.signedIn)return enter();
  if(action==='register'||action==='resend'){
   waitForMail(60);show('resend');
   setStatus('Check your inbox and spam folder. Open the confirmation link, then sign in. If nothing arrives, check the address before resending.');
   form.scrollIntoView?.({block:'nearest'});return;
  }
  show('login');
  setStatus(action==='recover'?'If an account exists, open the reset link in this browser within an hour.':
   'Password saved. Sign in with your new password.');
 }catch(error){
  if(error.status===429&&(action==='register'||action==='resend')){
   waitForMail(error.retryAfter||60);
   setStatus('Mail requests are limited. Check your inbox and spam folder. If the limit persists, try later.');
  }else if(error.code==='email_not_confirmed'){
   show('resend');setStatus(error.message);
  }else setStatus(error.message);
 }finally{email.readOnly=false;busy(false);}
};
async function init(){
 const params=new URLSearchParams(location.search);
 code=params.get('code');
 const fragment=new URLSearchParams(location.hash.slice(1));
 const error=params.has('error')||fragment.has('error');
 const confirmed=window.teSignupLink===true||fragment.get('type')==='signup'&&fragment.has('access_token');
 if(code||error||location.hash.includes('access_token='))history.replaceState(null,'','/account/');
 busy(true);
 try{
  if(code&&!error){
   if((await request({action:'callbackType'})).reset){show('reset');password.focus();return;}
   setStatus('Finishing GitHub sign-in…');
   const reply=await request({action:'githubCallback',code});
   if(reply.signedIn){
    let target='';
    try{target=sessionStorage.getItem('te-return')||'';sessionStorage.removeItem('te-return');}catch{}
    if(/^#lesson\/\d+$/.test(target))return location.replace('/study/'+target);
    return enter();
   }
  }
  if(error)setStatus('Sign-in did not finish. Please try again.');
  else if(confirmed && !code){
   // Presentation only. A signup redirect never grants access to the workspace.
   show('login');
   const panel=$('#confirmed');
   $('#welcomeLogin').onclick=()=>{
    panel.hidden=true;
    email.focus();
   };
   panel.hidden=false;
   $('#welcomeTitle').focus();
   if(window.ByteArt)$('#welcomeByte').innerHTML=window.ByteArt(1,'win');
   return;
  }
  await request({action:'session'});return location.replace(home);
 }catch(e){if(e.status!==401)setStatus(e.message);}
 finally{busy(false);}
}
const wantsRegistration=direct==='register'&&!location.hash.includes('access_token')&&!/[?&](code|error)=/.test(location.search);
show(wantsRegistration?'register':'login');
init();
request({action:'githubStatus'}).then(result=>{
 github=result.enabled;
 emailReady=result.emailReady;allowSignup=result.allowSignup;
 if(mode==='register'&&!working&&(!emailReady||!allowSignup)){
  show('login');setStatus('Email registration is temporarily unavailable.');
 }
 if(mode==='login'){
  $('#forgot').hidden=!emailReady;
  $('#resend').hidden=!emailReady;
  switcher.hidden=!emailReady||!allowSignup;
  $('#mailNotice').hidden=emailReady||!github||!allowSignup;
 }
 $('#oauth').hidden=!github||!['login','register'].includes(mode);
}).catch(()=>{if(mode==='login'){switcher.hidden=false;$('#resend').hidden=false;$('#forgot').hidden=false}});
