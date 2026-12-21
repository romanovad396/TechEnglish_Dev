(()=>{
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
 const button=document.querySelector('#install-app');
 if(!button)return;
 const help=document.querySelector('#install-help');
 let prompt;
 function installed(){
   button.hidden=true;help.hidden=true;document.querySelector('#installed').hidden=false;
 }
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)installed();
 window.addEventListener('appinstalled',installed);
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;button.hidden=false;});
 button.onclick=async()=>{
   if(!prompt)return;
   const event=prompt;prompt=null;button.hidden=true;
   try{await event.prompt();await event.userChoice;}catch{help.open=true;}
 };
})();
