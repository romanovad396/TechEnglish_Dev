import {request} from './request.js';
const form=document.querySelector('form'),status=form.querySelector('[role=status]');
request({action:'session'}).then(()=>location.replace('/study/')).catch(()=>{});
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
