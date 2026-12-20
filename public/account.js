import {request} from './request.js';
const $=selector=>document.querySelector(selector);
const form=$('form'),status=$('[role=status]'),submit=$('[type=submit]'),switcher=$('#switch');
const {password,email,firstName,lastName}=form.elements;
const lesson=location.hash.match(/^#lesson\/(?:[0-9]|[1-3][0-9]|4[0-7])$/)?.[0]||'';
const home='/study/'+lesson;
$('#guest').href='/study/?guest=1'+lesson;
let code='',mode='login',working=false,github=false,emailReady=false,allowSignup=false;
function busy(value){
 working=value;
 for(const b of form.querySelectorAll('button'))b.disabled=value;
 form.setAttribute('aria-busy',String(value));
}
function show(next){
 mode=next;
 const register=mode==='register',recover=mode==='recover',reset=mode==='reset';
 submit.textContent={login:'Sign in',register:'Create account',recover:'Send reset link',reset:'Save password'}[mode];
 switcher.textContent=mode==='login'?'Create account':'Sign in';
 $('#registration').hidden=!register;
 firstName.disabled=lastName.disabled=!register;
 firstName.required=register;
 $('#passwordRow').hidden=password.disabled=recover;
 $('#emailRow').hidden=email.disabled=reset;
 $('#forgot').hidden=mode!=='login'||!emailReady;
 switcher.hidden=mode==='login'&&(!emailReady||!allowSignup);
 $('#mailNotice').hidden=mode!=='login'||emailReady||!github||!allowSignup;
 $('#oauth').hidden=!github||recover||reset;
 $('#hint').hidden=!(register||reset);
 password.autocomplete=mode==='login'?'current-password':'new-password';
 password.value='';password.type='password';
 $('#reveal').textContent='Show';
 status.textContent='';
 window.TENav.sync(form);
}
function enter(){
 if(typeof BroadcastChannel==='function'){
  const channel=new BroadcastChannel('te-account');channel.postMessage('login');channel.close();
 }
 location.replace(home);
}
switcher.onclick=()=>{show(mode==='login'?'register':'login');(mode==='register'?firstName:email).focus();};
$('#forgot').onclick=()=>{show('recover');email.focus();};
$('#reveal').onclick=()=>{
 const reveal=password.type==='password';
 password.type=reveal?'text':'password';$('#reveal').textContent=reveal?'Hide':'Show';
 window.TENav.sync(form);
};
$('#github').onclick=async()=>{
 busy(true);
 try{
  const reply=await request({action:'github'});
  try{sessionStorage.setItem('te-return',lesson);}catch{}
  location.assign(reply.url);
 }catch(e){status.textContent=e.message;busy(false);}
};
form.onsubmit=async e=>{
 e.preventDefault();
 if(working)return;
 const action=mode;
 if(action==='register'&&!firstName.value.trim()){status.textContent='Enter your first name.';firstName.focus();return;}
 if(['register','reset'].includes(action)&&(Array.from(password.value).length<15||!password.value.trim())){
  status.textContent='Choose a longer passphrase with at least 15 characters.';password.focus();return;
 }
 const payload={action};
 if(!email.disabled)payload.email=email.value.trim();
 if(!password.disabled)payload.password=password.value;
 if(action==='register')Object.assign(payload,{firstName:firstName.value.trim(),lastName:lastName.value.trim()});
 if(action==='reset')payload.code=code;
 busy(true);status.textContent='Please wait…';
 try{
  const reply=await request(payload);
  if(reply.signedIn)return enter();
  show('login');
  status.textContent=action==='recover'?'If an account exists, open the reset link in this browser within an hour.':
   action==='reset'?'Password saved. Sign in with your new password.':'Check your inbox to confirm your email, then sign in.';
 }catch(error){status.textContent=error.message;}
 finally{busy(false);}
};
async function init(){
 const params=new URLSearchParams(location.search);
 code=params.get('code');
 const error=params.has('error')||new URLSearchParams(location.hash.slice(1)).has('error');
 if(code||error||location.hash.includes('access_token='))history.replaceState(null,'','/account/');
 busy(true);
 try{
  if(code&&!error){
   if((await request({action:'callbackType'})).reset){show('reset');password.focus();return;}
   status.textContent='Finishing GitHub sign-in…';
   const reply=await request({action:'githubCallback',code});
   if(reply.signedIn){
    let target='';
    try{target=sessionStorage.getItem('te-return')||'';sessionStorage.removeItem('te-return');}catch{}
    if(/^#lesson\/\d+$/.test(target))return location.replace('/study/'+target);
    return enter();
   }
  }
  if(error)status.textContent='Sign-in did not finish. Please try again.';
  await request({action:'session'});return location.replace(home);
 }catch(e){if(e.status!==401)status.textContent=e.message;}
 finally{busy(false);}
}
show('login');
init();
request({action:'githubStatus'}).then(result=>{
 github=result.enabled;
 emailReady=result.emailReady;allowSignup=result.allowSignup;
 if(mode==='login'){
  $('#forgot').hidden=!emailReady;
  switcher.hidden=!emailReady||!allowSignup;
  $('#mailNotice').hidden=emailReady||!github||!allowSignup;
 }
 $('#oauth').hidden=!github||!['login','register'].includes(mode);
}).catch(()=>{});
