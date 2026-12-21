import {request} from '/request.js';
const form=document.querySelector('#feedback'),status=document.querySelector('#result'),send=form.querySelector('button');
const text=form.elements.message,topic=form.elements.topic;
const say=(en,ru)=>{status.textContent=en;status.dataset.ru=ru;window.TENav.sync(status)};
form.onsubmit=async event=>{
 event.preventDefault();
 const message=text.value.trim();
 if(message.length<5)return say('Write at least five characters.','Напиши хотя бы пять символов.');
 if(form.elements.channel.value==='public'){
  const url=new URL('https://github.com/romanovad396/TechEnglish_Dev/issues/new');
  url.searchParams.set('title','[Feedback] '+topic.value);
  url.searchParams.set('body',message);
  window.open(url.href,'_blank','noopener,noreferrer');
  return say('Review the draft on GitHub. Only you can publish it.','Проверь черновик в GitHub. Опубликовать его можешь только ты.');
 }
 send.disabled=true;text.readOnly=true;topic.disabled=true;form.elements.channel.disabled=true;
 say('Sending…','Отправляем…');
 try{
  const result=await request({action:'feedback',message,topic:topic.value});
  if(result.ok!==true)throw Error();
  form.reset();say('Thank you. Your private message was saved.','Спасибо! Личное сообщение сохранено.');
 }catch(e){
  if(e.status===401)say('Sign in using My account, then try again.','Войди через кабинет и повтори отправку.');
  else if(e.status===429)say('Please wait a minute before sending again.','Подожди минуту перед повторной отправкой.');
  else say('Delivery not confirmed. Keep a copy and try later.','Доставка не подтверждена. Сохрани копию и попробуй позже.');
 }finally{send.disabled=false;text.readOnly=false;topic.disabled=false;form.elements.channel.disabled=false;}
};

function label(){
 const draft=form.elements.channel.value==='public';
 send.textContent=draft?'Open GitHub draft':'Send privately';
 send.dataset.ru=draft?'Открыть черновик GitHub':'Отправить лично';
 window.TENav.sync(send);
}
form.elements.channel.onchange=()=>{status.textContent='';label()};
let ready=false;
function availability(){
 const draft=form.elements.channel.value==='public';
 send.disabled=!draft&&!ready;
 if(send.disabled)say('Private delivery is unavailable. Your message stays here.','Личные сообщения пока недоступны. Текст остался на странице.');
}
form.elements.channel.addEventListener('change',availability);
label();
request({action:'feedbackReady'}).then(r=>{ready=r.ready===true}).catch(()=>{}).finally(availability);
