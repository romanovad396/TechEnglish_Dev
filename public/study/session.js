import {request} from '/request.js';
window.accountRequest=request;
const message=document.querySelector('#sync');
document.querySelector('#side').hidden=true;
document.querySelector('.shell').hidden=true;
async function start(){
 const account=await request({action:'session'});
 document.querySelector('#side').hidden=false;
 document.querySelector('.shell').hidden=false;
 document.querySelector('#email').textContent=account.email;
 let revision=account.version,dirty=false,pending=null,blocked=false,delay;
 const data=account.data;
 async function flush(){
  if(pending)return pending;
  pending=(async()=>{
   while(dirty&&!blocked){
    dirty=false;
    try{
     const saved=await request({action:'save',version:revision,data});
     revision=saved.version;message.textContent='';
    }catch(error){dirty=true;blocked=error.status===409;
     message.textContent=error.message;break;}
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
 document.querySelector('#logout').onclick=async()=>{
  await flush();
  if(dirty&&!window.confirm('Your last changes are not saved. Sign out anyway?'))return;
  try{await request({action:'logout'});dirty=false;location.replace('/account/');}catch(error){message.textContent=error.message;}
 };
 window.TENav.sync();
 for(const name of ['course','mentor','practice','byte-engine','byte','main']){
  await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='/study/'+name+'.js';el.onload=resolve;el.onerror=reject;document.body.append(el);});
 }
}
start().catch(error=>{if(error.status===401)location.replace('/account/'+(/^#lesson\/\d+$/.test(location.hash)?location.hash:''));else message.textContent=error.message||'Unable to open the workspace.';});
