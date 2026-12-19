import {request} from './request.js';
const form=document.querySelector('form'),status=form.querySelector('[role=status]');
const target=location.hash.match(/^#lesson\/(?:[0-9]|[1-3][0-9]|4[0-7])$/)?.[0]||'';
const home='/study/'+target;
const submit=form.querySelector('[type="submit"]'),switcher=form.querySelector('#switch');
switcher.onclick=()=>{
 const register=submit.value==='login';
 submit.value=register?'register':'login';
 submit.textContent=register?'Create account':'Sign in';
 switcher.textContent=register?'Sign in':'Create account';
 form.querySelector('#registration').hidden=!register;
 form.elements.firstName.required=register;
 form.elements.password.autocomplete=register?'new-password':'current-password';
 status.textContent='';window.TENav.sync(form);
 (register?form.elements.firstName:form.elements.email).focus();
};
const github=document.querySelector('#github');
const busy=value=>form.querySelectorAll('button').forEach(b=>b.disabled=value);
async function init(){
 const params=new URLSearchParams(location.search);
 const code=params.get('code');
 const error=params.has('error')||new URLSearchParams(location.hash.slice(1)).has('error');
 if(code||error||location.hash.includes('access_token='))history.replaceState(null,'','/account/');
 if(error)status.textContent='Sign-in did not finish. Please try again.';
 if(code) {
   busy(true);
   status.textContent='Finishing GitHub sign-in…';
   try{
     const reply=await request({action:'githubCallback',code});
     if(reply.signedIn)return location.replace(home);
   }catch(e){status.textContent=e.message;}
   finally{busy(false);}
 }
 try{await request({action:'session'});return location.replace(home);}
 catch(e){if(e.status!==401){status.textContent=e.message;return;}}
 try{document.querySelector('#oauth').hidden=!(await request({action:'githubStatus'})).enabled;}
 catch{/* Email login remains available. */}
}
github.onclick=async()=>{
 busy(true);
 try{location.assign((await request({action:'github'})).url);}
 catch(e){status.textContent=e.message;busy(false);}
};
init();
form.onsubmit=async event=>{
 event.preventDefault();
 const action=event.submitter?.value||'login';
 const {email,password,firstName,lastName}=Object.fromEntries(new FormData(form));
 if(action==='register'&&!firstName.trim()){status.textContent='Enter your first name.';form.elements.firstName.focus();return;}
 if(action==='register'&&password.length<8){status.textContent='Use a password with at least 8 characters.';return;}
 form.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  const reply=await request({action,email,password,...(action==='register'?{firstName,lastName}:{})});
  if(reply.signedIn)location.replace(home);
  else {switcher.onclick();status.textContent='Check your inbox. After confirming your email, sign in with this password.';}
 }catch(error){status.textContent=error.message;}
 finally{form.querySelectorAll('button').forEach(b=>b.disabled=false);}
};
