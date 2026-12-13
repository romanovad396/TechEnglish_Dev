import {request} from './request.js';
const form=document.querySelector('form'),status=form.querySelector('[role=status]');
const github=document.querySelector('#github');
const busy=value=>form.querySelectorAll('button').forEach(b=>b.disabled=value);
async function init(){
 const params=new URLSearchParams(location.search);
 const code=params.get('code');
 const error=params.has('error')||new URLSearchParams(location.hash.slice(1)).has('error');
 if(code||error||location.hash.includes('access_token='))history.replaceState(null,'','/account/');
 if(error)status.textContent='Вход не завершён. Попробуйте ещё раз.';
 if(code) {
   busy(true);
   status.textContent='Завершаем вход через GitHub…';
   try{
     const reply=await request({action:'githubCallback',code});
     if(reply.signedIn)return location.replace('/study/');
   }catch(e){status.textContent=e.message;}
   finally{busy(false);}
 }
 try{await request({action:'session'});return location.replace('/study/');}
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
 const {email,password}=Object.fromEntries(new FormData(form));
 if(action==='register'&&password.length<8){status.textContent='Используйте пароль длиной от 8 символов.';return;}
 form.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  const reply=await request({action,email,password});
  if(reply.signedIn)location.replace('/study/');
  else status.textContent='Проверьте почту. После подтверждения адреса войдите с этим паролем.';
 }catch(error){status.textContent=error.message;}
 finally{form.querySelectorAll('button').forEach(b=>b.disabled=false);}
};
